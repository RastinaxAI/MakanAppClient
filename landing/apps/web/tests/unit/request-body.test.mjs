import { test } from "node:test";
import assert from "node:assert/strict";
import { readRequestBody, RequestBodyError } from "../../src/lib/request-body.ts";

const encoder = new TextEncoder();
function upload(stream) {
  return new Request("http://fixture.invalid/upload", {
    method: "POST",
    body: stream,
    duplex: "half",
  });
}

test("normal uploads preserve all chunks exactly", async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode("first"));
      controller.enqueue(encoder.encode("second"));
      controller.close();
    },
  });
  const body = await readRequestBody(upload(stream), 11);
  assert.equal(new TextDecoder().decode(body), "firstsecond");
});

test("oversized uploads stop reading and cancel the sender", async () => {
  let cancelled = false;
  const stream = new ReadableStream({
    pull(controller) {
      controller.enqueue(new Uint8Array(8));
    },
    cancel() {
      cancelled = true;
    },
  });
  await assert.rejects(readRequestBody(upload(stream), 10), (error) => {
    assert.ok(error instanceof RequestBodyError);
    assert.equal(error.status, 413);
    return true;
  });
  assert.equal(cancelled, true);
});

test("incomplete uploads expire while another request completes", async () => {
  let cancelled = false;
  const slow = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode("{"));
    },
    cancel() {
      cancelled = true;
      return new Promise(() => {});
    },
  });
  const stopped = assert.rejects(readRequestBody(upload(slow), 100, 30), (error) => {
    assert.equal(error.status, 408);
    assert.equal(error.code, "REQUEST_TIMEOUT");
    return true;
  });
  const healthy = await readRequestBody(new Request("http://fixture.invalid/health"), 100);
  assert.equal(healthy.byteLength, 0);
  await stopped;
  assert.equal(cancelled, true);
});

test("a disconnected sender releases the reader and preserves the error", async () => {
  const failure = new Error("fixture disconnected");
  const stream = new ReadableStream({
    start(controller) {
      controller.error(failure);
    },
  });
  await assert.rejects(readRequestBody(upload(stream), 100), (error) => error === failure);
});
