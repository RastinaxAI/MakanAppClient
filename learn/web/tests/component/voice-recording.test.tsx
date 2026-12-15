// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { v6Ui } from '@/content/fa';
import { VoiceRecording } from '@/features/personal/messaging/voice-recording';

class FixtureStream {
  stop = vi.fn();

  getTracks() {
    return [{ stop: this.stop }];
  }
}

class FixtureRecorder {
  static isTypeSupported = (type: string) => type === 'audio/webm;codecs=opus';
  state: RecordingState = 'inactive';
  mimeType = 'audio/webm;codecs=opus';
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: (() => void) | null = null;

  start() {
    this.state = 'recording';
  }

  stop() {
    this.state = 'inactive';
    this.ondataavailable?.({ data: new Blob(['fixture audio'], { type: this.mimeType }) });
    this.onstop?.();
  }
}

const draft = 'پیش‌نویس آزمایشی';

function openRecording(getUserMedia: () => Promise<FixtureStream>) {
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia }, userAgent: navigator.userAgent });
  vi.stubGlobal('MediaRecorder', FixtureRecorder);
  vi.stubGlobal('MediaStream', FixtureStream);
  const ready = vi.fn<(file: File) => void>();
  function Conversation() {
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    return (
      <>
        <textarea aria-label="پیش‌نویس" defaultValue={draft} />
        <button ref={trigger} onClick={() => setOpen(true)}>
          {v6Ui.voiceRecord}
        </button>
        {open && (
          <VoiceRecording
            returnFocus={trigger}
            onClose={() => setOpen(false)}
            onReady={(file) => {
              ready(file);
              setOpen(false);
            }}
          />
        )}
      </>
    );
  }
  render(<Conversation />);
  const field = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'پیش‌نویس' });
  const trigger = screen.getByRole('button', { name: v6Ui.voiceRecord });
  trigger.focus();
  fireEvent.click(trigger);
  const start = screen.getByRole<HTMLButtonElement>('button', {
    name: v6Ui.voiceStart,
  });
  fireEvent.click(start);
  return { field, trigger, start, ready };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('recording at the conversation composer boundary', () => {
  it('explains denied microphone permission and keeps the existing draft editable after closing', async () => {
    const getUserMedia = vi.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError'));
    const { field, trigger, start, ready } = openRecording(getUserMedia);
    expect((await screen.findByRole('alert')).textContent).toBe(v6Ui.voiceDenied);
    expect(start.disabled).toBe(false);
    expect(getUserMedia).toHaveBeenCalledExactlyOnceWith({ audio: true });
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    expect(field.value).toBe(draft);
    expect(ready).not.toHaveBeenCalled();
  });

  it('releases a microphone granted after the user already closed the recording', async () => {
    const stream = new FixtureStream();
    let grant!: (stream: FixtureStream) => void;
    const { field, trigger, start, ready } = openRecording(
      () => new Promise<FixtureStream>((resolve) => (grant = resolve)),
    );
    expect(start.disabled).toBe(true);
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    await act(async () => grant(stream));
    expect(stream.stop).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(field.value).toBe(draft);
    expect(ready).not.toHaveBeenCalled();
  });

  it('hands a completed clip to the composer only after confirmation and revokes its preview', async () => {
    const stream = new FixtureStream();
    const preview = 'blob:recording-fixture';
    const createObjectURL = vi.fn(() => preview);
    const revokeObjectURL = vi.fn();
    vi.stubGlobal(
      'URL',
      class extends URL {
        static createObjectURL = createObjectURL;
        static revokeObjectURL = revokeObjectURL;
      },
    );
    const { field, ready } = openRecording(async () => stream);
    fireEvent.click(await screen.findByRole('button', { name: v6Ui.voiceStop }));
    const useClip = await screen.findByRole('button', { name: v6Ui.voiceUse });
    expect(stream.stop).toHaveBeenCalledTimes(1);
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(ready).not.toHaveBeenCalled();
    fireEvent.click(useClip);
    const file = ready.mock.calls[0]?.[0];
    expect(ready).toHaveBeenCalledTimes(1);
    expect(file).toBeInstanceOf(File);
    expect(file?.name).toMatch(/\.webm$/);
    expect(file?.size).toBeGreaterThan(0);
    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith(preview);
    expect(field.value).toBe(draft);
  });
});
