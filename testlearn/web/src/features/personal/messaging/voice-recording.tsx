'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { useInterfaceCopy } from '@/content/i18n';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Mic, Pause, X } from './messenger-icons';
import { LiveVoiceWaveform, VoicePlayer } from './voice-message';
import s from './media.module.css';
import * as defaultInterfaceCopy from '@/content/fa';

const interfaceCopyForVoiceRecording = {
  messengerPdf: defaultInterfaceCopy.messengerPdf,
  v6Ui: defaultInterfaceCopy.v6Ui,
};

export function VoiceRecording({
  onClose,
  onReady,
  returnFocus,
}: {
  onClose: () => void;
  onReady: (file: globalThis.File) => void;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForVoiceRecording);

  const [phase, setPhase] = useState<'idle' | 'requesting' | 'recording' | 'stopping'>('idle');
  const [error, setError] = useState(''),
    [file, setFile] = useState<globalThis.File>();
  const [preview, setPreview] = useState(''),
    [elapsed, setElapsed] = useState(0);
  const [canceling, setCanceling] = useState(false);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const media = useRef<MediaRecorder | null>(null),
    stream = useRef<MediaStream | null>(null);
  const generation = useRef(0),
    started = useRef(0);
  const finishing = useRef(false);
  function release() {
    generation.current++;
    const recorder = media.current;
    if (recorder) {
      recorder.onstop = null;
      recorder.ondataavailable = null;
      if (recorder.state !== 'inactive') recorder.stop();
    }
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    media.current = null;
  }
  useEffect(() => () => release(), []);
  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => {
    if (phase !== 'recording') return;
    const timer = setInterval(
      () => setElapsed(Math.floor((Date.now() - started.current) / 1000)),
      250,
    );
    return () => clearInterval(timer);
  }, [phase]);
  async function start() {
    if (phase !== 'idle' || file) return;
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError(uiText.v6Ui.voiceUnavailable);
      return;
    }
    const attempt = ++generation.current;
    setPhase('requesting');
    try {
      const input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (attempt !== generation.current) {
        input.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = input;
      const mimeType = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].find(
        (type) => MediaRecorder.isTypeSupported(type),
      );
      const recorder = new MediaRecorder(input, mimeType ? { mimeType } : undefined);
      media.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onstop = () => {
        input.getTracks().forEach((track) => track.stop());
        if (attempt !== generation.current) return;
        const blob = new Blob(chunks, { type: recorder.mimeType });
        if (blob.size) {
          const extension = blob.type.includes('mp4')
            ? 'm4a'
            : blob.type.includes('ogg')
              ? 'ogg'
              : 'webm';
          setFile(
            new globalThis.File([blob], 'voice-' + Date.now() + '.' + extension, {
              type: blob.type,
            }),
          );
        } else setError(uiText.v6Ui.voiceEmpty);
        media.current = null;
        stream.current = null;
        setPhase('idle');
      };
      recorder.onerror = () => {
        release();
        setPhase('idle');
        setError(uiText.v6Ui.voiceUnavailable);
      };
      recorder.start();
      started.current = Date.now();
      setElapsed(0);
      setPhase('recording');
    } catch (cause) {
      if (attempt !== generation.current) return;
      release();
      setPhase('idle');
      setError(
        cause instanceof DOMException && cause.name === 'NotAllowedError'
          ? uiText.v6Ui.voiceDenied
          : uiText.v6Ui.voiceUnavailable,
      );
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          release();
          onClose();
        }
      }}
    >
      <DialogContent
        className={phase === 'recording' || file ? s.recorderDock : undefined}
        title={uiText.v6Ui.voiceTitle}
        description={uiText.v6Ui.voicePermission}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (!finishing.current) returnFocus.current?.focus();
        }}
      >
        <div className={s.sendSheet}>
          {phase === 'recording' && (
            <div className={s.recorderBar} data-canceling={canceling || undefined}>
              <button
                type="button"
                className={s.recordDelete}
                aria-label={uiText.v6Ui.voiceDelete}
                onClick={() => {
                  release();
                  onClose();
                }}
              >
                <X size={16} />
              </button>
              <div
                className={s.recordTrack}
                onPointerDown={(event) => {
                  gesture.current = { x: event.clientX, y: event.clientY };
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => {
                  if (!gesture.current) return;
                  const distance = Math.abs(event.clientX - gesture.current.x);
                  setCanceling(distance > 40);
                  if (distance > 90) {
                    gesture.current = null;
                    release();
                    onClose();
                  }
                }}
                onPointerUp={() => {
                  gesture.current = null;
                  setCanceling(false);
                }}
                onPointerCancel={() => {
                  gesture.current = null;
                  setCanceling(false);
                }}
              >
                <small>{uiText.messengerPdf.cancelRecording}</small>
                <div>
                  <time dir="ltr">
                    {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
                  </time>
                  <LiveVoiceWaveform stream={stream.current} />
                </div>
              </div>
              <button
                type="button"
                className={s.recordStop}
                aria-label={uiText.v6Ui.voiceStop}
                onClick={() => {
                  setPhase('stopping');
                  media.current?.stop();
                }}
              >
                <Pause size={16} />
              </button>
              <span className="sr-only" role="status">
                {uiText.v6Ui.voiceRecording}
              </span>
            </div>
          )}
          {preview && <VoicePlayer url={preview} label={uiText.v6Ui.voiceTitle} />}
          {!!error && (
            <p role="alert" className={s.transferError}>
              {error}
            </p>
          )}
          <div className={s.sheetActions}>
            {file ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setFile(undefined);
                    setElapsed(0);
                  }}
                >
                  {uiText.v6Ui.voiceDelete}
                </Button>
                <Button
                  onClick={() => {
                    finishing.current = true;
                    onReady(file);
                  }}
                >
                  {uiText.v6Ui.voiceUse}
                </Button>
              </>
            ) : phase === 'recording' ? null : phase === 'stopping' ? (
              <Button
                disabled
                onClick={() => {
                  setPhase('stopping');
                  media.current?.stop();
                }}
              >
                {uiText.v6Ui.voiceStop}
              </Button>
            ) : (
              <Button disabled={phase !== 'idle'} onClick={() => void start()}>
                <Mic size={18} />
                {uiText.v6Ui.voiceStart}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
