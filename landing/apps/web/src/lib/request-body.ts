export class RequestBodyError extends Error {
  readonly status: 408 | 413;
  readonly code: "REQUEST_TIMEOUT" | "PAYLOAD_TOO_LARGE";

  constructor(status: 408 | 413) {
    super(status === 408 ? "Request body deadline exceeded" : "Request body too large");
    this.status = status;
    this.code = status === 408 ? "REQUEST_TIMEOUT" : "PAYLOAD_TOO_LARGE";
  }
}

/** One deadline covers the entire upload, including clients that keep dripping bytes. */
export async function readRequestBody(
  request: Request,
  maximum: number,
  timeoutMs = 60_000,
): Promise<ArrayBuffer> {
  if (!request.body) return new ArrayBuffer(0);
  const reader = request.body.getReader();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new RequestBodyError(408));
      void reader.cancel().catch(() => {});
    }, timeoutMs);
  });

  async function collect(): Promise<ArrayBuffer> {
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > maximum) throw new RequestBodyError(413);
      chunks.push(chunk.value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return bytes.buffer;
  }

  try {
    return await Promise.race([collect(), deadline]);
  } catch (error) {
    // Cancellation must not itself hold the response open for a stalled sender.
    void reader.cancel().catch(() => {});
    throw error;
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}
