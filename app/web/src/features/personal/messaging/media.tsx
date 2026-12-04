'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { Input as NativeInput, Textarea as NativeTextarea } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';
import { Button } from '@/components/ui/button';
import { PageLead } from '@/components/ui/page-lead';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { clientValidator } from '@/lib/api/client-contract';
import { ApiError } from '@/lib/api/errors';
import type { TransferProgress } from '@/lib/api/file-transfer';
import type { TransferOptions } from '@/lib/api/file-transfer';
import * as Menu from '@radix-ui/react-dropdown-menu';
import * as Sheet from '@radix-ui/react-dialog';
import { Check, LoaderCircle, RefreshCw } from '@/components/ui/icons';
import { BarChart3, ChevronRight, ContactRound, ListChecks } from '@/components/ui/icons';
import Link from 'next/link';
import {
  Smile,
  ImageIcon,
  FilePdf,
  FileWord,
  FileExcel,
  FilePowerpoint,
  Camera,
  Download,
  FileText,
  Mic,
  Paperclip,
  Play,
  Pause,
  Send,
  Video,
  X,
} from './messenger-icons';
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePersonal } from '../provider';
import {
  fileTransferPath,
  formatFileSize,
  safeImagePreview,
  type Attachment,
  type FileAsset,
  type MediaReview,
  mayRequestMediaSend,
  mediaReviewApproved,
} from './media-model';
import s from './media.module.css';
import t from './messaging-theme.module.css';
import { VoicePlayer, LiveVoiceWaveform } from './voice-message';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForMessageMediaReview = {
  messagingMediaReview: defaultInterfaceCopy.messagingMediaReview,
  text_066f81d641f6: defaultInterfaceCopy.text_066f81d641f6,
};
const interfaceCopyForTransferMeter1 = {
  text_a489ae36a167: defaultInterfaceCopy.text_a489ae36a167,
  text_a624a1e41ffd: defaultInterfaceCopy.text_a624a1e41ffd,
};
const interfaceCopyForAttachmentPicker2 = {
  messagingMediaReview: defaultInterfaceCopy.messagingMediaReview,
  text_00cd0fea581c: defaultInterfaceCopy.text_00cd0fea581c,
  text_01eac8227680: defaultInterfaceCopy.text_01eac8227680,
  text_02cc50e960a7: defaultInterfaceCopy.text_02cc50e960a7,
  text_066f81d641f6: defaultInterfaceCopy.text_066f81d641f6,
  text_15e11a432ae3: defaultInterfaceCopy.text_15e11a432ae3,
  text_2096f4c8f035: defaultInterfaceCopy.text_2096f4c8f035,
  text_417503843545: defaultInterfaceCopy.text_417503843545,
  text_4314e718c6d3: defaultInterfaceCopy.text_4314e718c6d3,
  text_43428a0f7e51: defaultInterfaceCopy.text_43428a0f7e51,
  text_46b99be686ec: defaultInterfaceCopy.text_46b99be686ec,
  text_4cab0b40565e: defaultInterfaceCopy.text_4cab0b40565e,
  text_69791a3b81bf: defaultInterfaceCopy.text_69791a3b81bf,
  text_6f5fc5cfc9f9: defaultInterfaceCopy.text_6f5fc5cfc9f9,
  text_85983403b43f: defaultInterfaceCopy.text_85983403b43f,
  text_89f52370cb8d: defaultInterfaceCopy.text_89f52370cb8d,
  text_9974dd3a9f4a: defaultInterfaceCopy.text_9974dd3a9f4a,
  text_9c09cbe3bb04: defaultInterfaceCopy.text_9c09cbe3bb04,
  text_a72404308ae9: defaultInterfaceCopy.text_a72404308ae9,
  text_c16dbde9ad0a: defaultInterfaceCopy.text_c16dbde9ad0a,
  text_e14b064baee8: defaultInterfaceCopy.text_e14b064baee8,
  text_e735f9d9a2a5: defaultInterfaceCopy.text_e735f9d9a2a5,
  text_eaca3b73fa59: defaultInterfaceCopy.text_eaca3b73fa59,
  text_facb92f52d74: defaultInterfaceCopy.text_facb92f52d74,
  text_fbc1848b434f: defaultInterfaceCopy.text_fbc1848b434f,
  text_fe8b0330df51: defaultInterfaceCopy.text_fe8b0330df51,
  v4Text: defaultInterfaceCopy.v4Text,
  v6Ui: defaultInterfaceCopy.v6Ui,
};
const interfaceCopyForEmojiPicker3 = { messengerPdf: defaultInterfaceCopy.messengerPdf };
const interfaceCopyForVoiceRecording4 = {
  messengerPdf: defaultInterfaceCopy.messengerPdf,
  v6Ui: defaultInterfaceCopy.v6Ui,
};
const interfaceCopyForMessageAttachment5 = {
  text_1e229eb338a6: defaultInterfaceCopy.text_1e229eb338a6,
  text_3ebc8cefd354: defaultInterfaceCopy.text_3ebc8cefd354,
  text_5aea7c460498: defaultInterfaceCopy.text_5aea7c460498,
  text_5f11ce92fa61: defaultInterfaceCopy.text_5f11ce92fa61,
  text_6e159b54bc47: defaultInterfaceCopy.text_6e159b54bc47,
  text_876c53967879: defaultInterfaceCopy.text_876c53967879,
  text_d7a06d9eaca7: defaultInterfaceCopy.text_d7a06d9eaca7,
};

type DraftFile = {
  key: string;
  file: globalThis.File;
  preview?: string;
  asset?: FileAsset;
  review?: MediaReview;
  phase: 'selected' | 'uploading' | 'processing' | 'ready' | 'error' | 'paused' | 'review';
  progress?: TransferProgress;
  error?: string;
};
const reviewText = (review: MediaReview) =>
  review.state === 'PendingReview'
    ? uiText.messagingMediaReview.pending
    : review.state === 'Rejected'
      ? uiText.messagingMediaReview.rejected
      : mediaReviewApproved(review)
        ? uiText.messagingMediaReview.approved
        : review.state === 'NotRequested'
          ? uiText.messagingMediaReview.notRequested
          : uiText.messagingMediaReview.unavailable;

/** Owner-only review status and current file readiness; neither grants conversation access. */
export async function readMessagingReview(
  transfer: <T>(path: string, options: TransferOptions) => Promise<T>,
  conversationId: string,
  fileId: string,
  userId: string,
  signal: AbortSignal,
) {
  const [file, status] = await Promise.all([
    transfer<unknown>(fileTransferPath(conversationId, fileId), { signal }),
    transfer<unknown>(
      `/api/client/files/${fileId}/messaging-review?conversationId=${conversationId}`,
      { signal },
    ),
  ]);
  const asset = clientValidator({ $ref: '#/components/schemas/FileAssetResult' }).safeParse(file);
  const review = clientValidator({
    $ref: '#/components/schemas/MediaReviewStatusResult',
  }).safeParse(status);
  if (!asset.success || !review.success) throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
  const currentFile = asset.data as FileAsset,
    currentReview = review.data as MediaReview;
  if (
    currentFile.id !== fileId ||
    currentFile.uploadedByUserId !== userId ||
    currentReview.fileAssetId !== fileId
  )
    throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
  if (currentFile.status !== 'Ready') throw new Error(uiText.text_89f52370cb8d);
  return currentReview;
}

/** No polling or automatic resend: approval is read again after the user's explicit action. */
export function MessageMediaReview({
  conversationId,
  attachments,
  disabled,
  onSend,
}: {
  conversationId: string;
  attachments: Attachment[];
  disabled: boolean;
  onSend: () => Promise<void>;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForMessageMediaReview);

  const { transfer, session } = usePersonal();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const query = useQuery({
    queryKey: [
      'messaging-review',
      session.user.id,
      session.revision,
      conversationId,
      ...attachments.map((a) => a.fileAssetId),
    ],
    queryFn: ({ signal }) =>
      Promise.all(
        attachments.map((a) =>
          readMessagingReview(transfer, conversationId, a.fileAssetId, session.user.id, signal),
        ),
      ),
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
  const approved =
    query.isSuccess &&
    query.data?.length === attachments.length &&
    query.data.every(mediaReviewApproved);
  return (
    <section aria-label={uiText.messagingMediaReview.check} data-messaging-review>
      {!query.isError &&
        query.data?.map((review, i) => (
          <p key={review.fileAssetId} role="status">
            <strong dir="auto">{attachments[i].fileName}</strong>
            {' · '}
            {reviewText(review)}
          </p>
        ))}
      {query.isPending && <p role="status">{uiText.text_066f81d641f6}</p>}
      {(query.isError || error) && (
        <p role="alert">{error || uiText.messagingMediaReview.unavailable}</p>
      )}
      <Button
        size="sm"
        variant="outline"
        disabled={busy || query.isFetching}
        onClick={() => {
          setError('');
          void query.refetch();
        }}
      >
        {uiText.messagingMediaReview.check}
      </Button>
      <Button
        size="sm"
        disabled={!approved || disabled || busy || query.isFetching}
        onClick={async () => {
          setBusy(true);
          setError('');
          try {
            await onSend();
          } catch (e) {
            setError(errorText(e));
            void query.refetch();
          } finally {
            setBusy(false);
          }
        }}
      >
        {uiText.messagingMediaReview.resend}
      </Button>
    </section>
  );
}
function errorText(error: unknown) {
  return error instanceof Error ? error.message : uiText.text_c9d95977a264;
}
function TransferMeter({ progress, label }: { progress?: TransferProgress; label: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForTransferMeter1);

  const percent =
    progress?.total && progress.total > 0
      ? Math.min(100, Math.round((progress.loaded / progress.total) * 100))
      : null;
  return (
    <div className={uiClass(s.meter)}>
      <span>
        {label}
        {percent !== null
          ? ' · ' + new Intl.NumberFormat('fa-IR').format(percent) + uiText.text_a489ae36a167
          : ''}
      </span>
      <progress max={100} value={percent ?? undefined} aria-label={label} />
      {progress && progress.loaded > 0 && (
        <small>
          {formatFileSize(progress.loaded)}
          {progress.total ? uiText.text_a624a1e41ffd + formatFileSize(progress.total) : ''}
        </small>
      )}
    </div>
  );
}
export function AttachmentPicker({
  conversationId,
  disabled,
  caption,
  onSend,
  children,
  toolsEnabled = false,
}: {
  conversationId: string;
  disabled: boolean;
  caption: string;
  onSend: (files: FileAsset[], caption: string) => Promise<boolean>;
  children?: (record: () => void) => ReactNode;
  toolsEnabled?: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForAttachmentPicker2);
  const { t: copy, direction } = useI18n();

  const { session, transfer } = usePersonal();
  const [items, setItems] = useState<DraftFile[]>([]),
    [open, setOpen] = useState(false),
    [recording, setRecording] = useState(false),
    [pickerOpen, setPickerOpen] = useState(false),
    [pickerPage, setPickerPage] = useState<'attachments' | 'media' | 'tools'>('attachments'),
    [pickerRoom, setPickerRoom] = useState<HTMLElement | null>(null),
    [text, setText] = useState(''),
    [busy, setBusy] = useState(false),
    [phase, setPhase] = useState<'upload' | 'sending'>('upload'),
    [error, setError] = useState('');
  const file = useRef<HTMLInputElement>(null),
    gallery = useRef<HTMLInputElement>(null),
    camera = useRef<HTMLInputElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    voiceTrigger = useRef<HTMLElement | null>(null),
    abort = useRef<AbortController | null>(null),
    alive = useRef(true),
    running = useRef(false),
    previews = useRef(new Set<string>()),
    captionSeed = useRef<string | undefined>(undefined);
  function changePicker(next: boolean) {
    if (next) {
      setPickerRoom(trigger.current?.closest<HTMLElement>('[data-message-room]') ?? null);
      setPickerPage('attachments');
    }
    setPickerOpen(next);
  }
  function chooseFile(input: RefObject<HTMLInputElement | null>) {
    input.current?.click();
    setPickerOpen(false);
  }
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      abort.current?.abort();
      for (const url of previews.current) URL.revokeObjectURL(url);
      previews.current.clear();
    };
  }, []);
  function patch(key: string, update: Partial<DraftFile>) {
    if (alive.current)
      setItems((previous) =>
        previous.map((item) => (item.key === key ? { ...item, ...update } : item)),
      );
  }
  function showPreview() {
    if (!items.length && !open && captionSeed.current !== caption) {
      captionSeed.current = caption;
      setText(caption);
    }
    setOpen(true);
  }
  function choose(input: HTMLInputElement) {
    if (disabled || running.current) return;
    const files = [...(input.files ?? [])];
    input.value = '';
    if (!files.length) return;
    const next = files.map((selected) => {
      let preview: string | undefined;
      if (safeImagePreview(selected.type) || selected.type.startsWith('video/')) {
        preview = URL.createObjectURL(selected);
        previews.current.add(preview);
      }
      return { key: crypto.randomUUID(), file: selected, preview, phase: 'selected' as const };
    });
    setItems((previous) => [...previous, ...next]);
    setError('');
    showPreview();
  }
  function remove(item: DraftFile) {
    if (item.preview) {
      URL.revokeObjectURL(item.preview);
      previews.current.delete(item.preview);
    }
    setItems((previous) => previous.filter((row) => row.key !== item.key));
    if (item.error && !items.some((row) => row.key !== item.key && row.error)) setError('');
  }
  async function submit() {
    if (running.current || disabled || !items.length) return;
    running.current = true;
    setBusy(true);
    setPhase('upload');
    setError('');
    const controller = new AbortController();
    abort.current = controller;
    let activeKey: string | undefined;
    try {
      const assets: FileAsset[] = [];
      for (const item of items) {
        activeKey = item.key;
        controller.signal.throwIfAborted();
        let asset = item.asset;
        if (!asset) {
          patch(item.key, { phase: 'uploading', error: undefined, progress: undefined });
          const body = new FormData();
          body.append('File', item.file, item.file.name);
          const response = await transfer<unknown>(fileTransferPath(conversationId), {
            method: 'POST',
            body,
            signal: controller.signal,
            onProgress: (progress) =>
              patch(item.key, {
                progress,
                phase: progress.phase === 'processing' ? 'processing' : 'uploading',
              }),
          });
          const parsed = clientValidator({
            $ref: '#/components/schemas/FileAssetResult',
          }).safeParse(response);
          if (!parsed.success) throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
          asset = parsed.data as FileAsset;
          patch(item.key, { asset });
        }
        if (asset.uploadedByUserId !== session.user.id || asset.sizeBytes !== item.file.size)
          throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
        if (asset.status === 'Pending') {
          patch(item.key, { phase: 'processing', progress: undefined });
          asset = await transfer<FileAsset>(fileTransferPath(conversationId, asset.id), {
            signal: controller.signal,
          });
          patch(item.key, { asset });
        }
        if (asset.status !== 'Ready')
          throw new Error(
            asset.status === 'Pending' ? uiText.text_89f52370cb8d : uiText.text_417503843545,
          );
        if (asset.uploadedByUserId !== session.user.id || asset.sizeBytes !== item.file.size)
          throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
        const review = await readMessagingReview(
          transfer,
          conversationId,
          asset.id,
          session.user.id,
          controller.signal,
        );
        patch(item.key, { review });
        if (!mayRequestMediaSend(review)) {
          patch(item.key, { phase: 'review', asset, error: undefined });
          setError('');
          return;
        }
        patch(item.key, { phase: 'ready', asset, error: undefined });
        assets.push(asset);
      }
      controller.signal.throwIfAborted();
      activeKey = undefined;
      setPhase('sending');
      const queued = await onSend(assets, text.trim());
      if (!queued) throw new Error(uiText.text_facb92f52d74);
      if (alive.current) {
        for (const item of items)
          if (item.preview) {
            URL.revokeObjectURL(item.preview);
            previews.current.delete(item.preview);
          }
        setItems([]);
        captionSeed.current = undefined;
        setText('');
        setOpen(false);
      }
    } catch (error) {
      if (alive.current) {
        const canceled = error instanceof Error && error.name === 'AbortError';
        const message = canceled ? uiText.text_fbc1848b434f : errorText(error);
        if (activeKey) patch(activeKey, { phase: canceled ? 'paused' : 'error', error: message });
        setError(message);
      }
    } finally {
      running.current = false;
      if (alive.current) setBusy(false);
    }
  }
  async function checkReviews() {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError('');
    const controller = new AbortController();
    abort.current = controller;
    try {
      for (const item of items)
        if (item.asset) {
          const review = await readMessagingReview(
            transfer,
            conversationId,
            item.asset.id,
            session.user.id,
            controller.signal,
          );
          patch(item.key, {
            review,
            phase: mayRequestMediaSend(review) ? 'ready' : 'review',
            error: undefined,
          });
        }
    } catch (e) {
      if (alive.current) setError(errorText(e));
    } finally {
      running.current = false;
      if (alive.current) setBusy(false);
    }
  }
  return (
    <>
      <Sheet.Root open={pickerOpen} onOpenChange={changePicker}>
        <Sheet.Trigger asChild>
          <button
            type="button"
            ref={trigger}
            className={uiClass(s.attachButton)}
            aria-label={uiText.text_01eac8227680}
            disabled={(disabled && !toolsEnabled) || busy}
          >
            <Paperclip size={22} />
            {items.length > 0 && <b>{new Intl.NumberFormat('fa-IR').format(items.length)}</b>}
          </button>
        </Sheet.Trigger>
        <Sheet.Portal container={pickerRoom}>
          <Sheet.Overlay className={s.attachmentScrim} />
          <Sheet.Content
            dir={direction}
            className={s.attachmentSheet}
            aria-describedby={undefined}
            data-attachment-sheet
            onEscapeKeyDown={(event) => {
              if (pickerPage !== 'attachments') {
                event.preventDefault();
                setPickerPage('attachments');
              }
            }}
          >
            <header>
              {pickerPage === 'attachments' ? (
                <Sheet.Close asChild>
                  <button type="button" aria-label={copy('common.close')}>
                    <X size={20} />
                  </button>
                </Sheet.Close>
              ) : (
                <button
                  type="button"
                  aria-label={copy('common.back')}
                  onClick={() => setPickerPage('attachments')}
                >
                  <ChevronRight size={20} />
                </button>
              )}
              <Sheet.Title>
                {copy(
                  pickerPage === 'attachments'
                    ? 'messages.pickAttachment'
                    : pickerPage === 'media'
                      ? 'messages.pickMedia'
                      : 'messages.interactiveMessage',
                )}
              </Sheet.Title>
            </header>
            <div className={s.attachmentChoices}>
              {pickerPage === 'attachments' && (
                <>
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPickerOpen(false);
                        setOpen(true);
                      }}
                    >
                      <Paperclip size={20} />
                      {uiText.text_00cd0fea581c}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={disabled || busy}
                    onClick={() => setPickerPage('media')}
                  >
                    <ImageIcon size={20} />
                    {copy('messages.pickMedia')}
                  </button>
                  <button
                    type="button"
                    disabled={disabled || busy}
                    onClick={() => chooseFile(file)}
                  >
                    <FileText size={20} />
                    {uiText.text_9974dd3a9f4a}
                  </button>
                  <button
                    type="button"
                    disabled={disabled || busy}
                    onClick={() => {
                      voiceTrigger.current = trigger.current;
                      setPickerOpen(false);
                      setRecording(true);
                    }}
                  >
                    <Mic size={20} />
                    {uiText.v6Ui.voiceRecord}
                  </button>
                  <Link
                    href={
                      '/personal/contacts?' +
                      new URLSearchParams({ from: '/personal/messages/' + conversationId })
                    }
                    onClick={() => setPickerOpen(false)}
                  >
                    <ContactRound size={20} />
                    {copy('messages.contactCard')}
                  </Link>
                  <button
                    type="button"
                    disabled={!toolsEnabled || busy}
                    onClick={() => setPickerPage('tools')}
                  >
                    <ListChecks size={20} />
                    {copy('messages.interactiveMessage')}
                  </button>
                </>
              )}
              {pickerPage === 'media' && (
                <>
                  <button type="button" onClick={() => chooseFile(gallery)}>
                    <ImageIcon size={20} />
                    {copy('messages.deviceGallery')}
                  </button>
                  <button type="button" onClick={() => chooseFile(camera)}>
                    <Camera size={20} />
                    {uiText.text_4cab0b40565e}
                  </button>
                </>
              )}
              {pickerPage === 'tools' &&
                (
                  [
                    ['poll-new', uiText.v4Text.newPoll, BarChart3],
                    ['quiz-new', uiText.v4Text.quiz, BarChart3],
                    ['checklist-new', uiText.v4Text.newChecklist, ListChecks],
                  ] as const
                ).map(([section, title, Glyph]) => (
                  <Link
                    key={section}
                    href={`/personal/messages/${conversationId}/${section}`}
                    onClick={() => setPickerOpen(false)}
                  >
                    <Glyph size={20} />
                    {title}
                  </Link>
                ))}
            </div>
          </Sheet.Content>
        </Sheet.Portal>
      </Sheet.Root>
      {children?.(() => {
        voiceTrigger.current =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setRecording(true);
      })}
      <NativeInput
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        aria-label={uiText.text_15e11a432ae3}
        onChange={(event) => choose(event.currentTarget)}
      />
      <NativeInput
        ref={file}
        type="file"
        multiple
        hidden
        aria-label={uiText.text_02cc50e960a7}
        onChange={(event) => choose(event.currentTarget)}
      />
      <NativeInput
        ref={gallery}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        aria-label={copy('messages.deviceGallery')}
        onChange={(event) => choose(event.currentTarget)}
      />
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next && phase === 'upload') abort.current?.abort();
          setOpen(next);
        }}
      >
        <DialogContent
          className={uiClass(`${t.theme}`)}
          title={uiText.text_4314e718c6d3}
          variant="workspace-page"
          scenario={error ? 'MSG-10' : undefined}
          portalContainer={pickerRoom}
          description={uiText.text_43428a0f7e51}
          descriptionHidden
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus();
          }}
        >
          <PageLead
            title={error ? copy('messages.attachmentIssue') : uiText.text_4314e718c6d3}
            description={uiText.text_43428a0f7e51}
            variant="form"
          />
          <form
            className={uiClass(s.sendSheet)}
            onSubmit={(event) => {
              event.preventDefault();
              event.stopPropagation();
              void submit();
            }}
          >
            <div className={uiClass(s.draftList)}>
              {items.map((item) => (
                <article key={item.key} className={uiClass(s.draftCard)}>
                  <div className={uiClass(s.draftThumb)}>
                    {item.preview ? (
                      item.file.type.startsWith('video/') ? (
                        <video src={item.preview} muted playsInline preload="metadata" />
                      ) : (
                        <img src={item.preview} alt={item.file.name} />
                      )
                    ) : (
                      <FileText size={30} />
                    )}
                  </div>
                  <div className={uiClass(s.draftInfo)}>
                    <strong dir="auto">{item.file.name}</strong>
                    <small>{formatFileSize(item.file.size)}</small>
                    {item.phase === 'uploading' || item.phase === 'processing' ? (
                      <TransferMeter
                        progress={item.progress}
                        label={
                          item.phase === 'processing'
                            ? uiText.text_066f81d641f6
                            : uiText.text_c16dbde9ad0a
                        }
                      />
                    ) : item.phase === 'review' && item.review ? (
                      <span role="status">{reviewText(item.review)}</span>
                    ) : item.phase === 'ready' ? (
                      <span className={uiClass(s.ready)}>
                        <Check size={14} />
                        {uiText.text_69791a3b81bf}
                      </span>
                    ) : item.error ? (
                      <span className={uiClass(s.itemError)}>{item.error}</span>
                    ) : (
                      <span className={uiClass(s.selected)}>{uiText.text_e14b064baee8}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className={uiClass(s.remove)}
                    aria-label={uiText.text_6f5fc5cfc9f9 + item.file.name}
                    disabled={busy}
                    onClick={() => remove(item)}
                  >
                    <X size={18} />
                  </button>
                </article>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={busy || disabled}
              onClick={() => chooseFile(file)}
            >
              <Paperclip size={18} />
              {copy('messages.addAnotherFile')}
            </Button>
            <label className={uiClass(s.caption)}>
              {uiText.text_eaca3b73fa59}
              <NativeTextarea
                rows={2}
                value={text}
                disabled={busy}
                onChange={(event) => setText(event.target.value)}
                placeholder={uiText.text_9c09cbe3bb04}
              />
            </label>
            {error && (
              <p className={uiClass(s.transferError)} role="alert">
                {error}
              </p>
            )}
            <div data-dialog-actions className={uiClass(s.sheetActions)}>
              {busy && phase === 'upload' ? (
                <Button type="button" variant="outline" onClick={() => abort.current?.abort()}>
                  {uiText.text_a72404308ae9}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => setOpen(false)}
                >
                  {uiText.text_fe8b0330df51}
                </Button>
              )}
              {items.some((item) => item.phase === 'review') && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => void checkReviews()}
                >
                  {uiText.messagingMediaReview.check}
                </Button>
              )}
              <Button
                type="submit"
                disabled={
                  busy || !items.length || disabled || items.some((item) => item.phase === 'review')
                }
              >
                {busy ? <LoaderCircle className={uiClass(s.spin)} size={18} /> : <Send size={18} />}{' '}
                {busy
                  ? phase === 'sending'
                    ? uiText.text_e735f9d9a2a5
                    : uiText.text_2096f4c8f035
                  : uiText.text_85983403b43f +
                    new Intl.NumberFormat('fa-IR').format(items.length) +
                    uiText.text_46b99be686ec}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {recording && (
        <VoiceRecording
          returnFocus={voiceTrigger}
          onClose={() => setRecording(false)}
          onReady={(recorded) => {
            setItems((previous) => [
              ...previous,
              { key: crypto.randomUUID(), file: recorded, phase: 'selected' },
            ]);
            setRecording(false);
            showPreview();
          }}
        />
      )}
    </>
  );
}

export function EmojiPicker({
  onSelect,
  restoreFocus,
  disabled,
}: {
  onSelect: (value: string) => void;
  restoreFocus: () => void;
  disabled: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForEmojiPicker3);

  return (
    <Menu.Root dir="rtl">
      <Menu.Trigger asChild>
        <button
          type="button"
          className={s.emojiTrigger}
          disabled={disabled}
          aria-label={uiText.messengerPdf.emoji}
        >
          <Smile size={16} />
        </button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          className={`${t.theme} ${s.emojiMenu}`}
          side="top"
          align="end"
          sideOffset={8}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            restoreFocus();
          }}
        >
          {uiText.messengerPdf.emojiChoices.map((value) => (
            <Menu.Item
              key={value}
              aria-label={uiText.messengerPdf.emojiInsert(value)}
              onSelect={() => onSelect(value)}
            >
              {value}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
function VoiceRecording({
  onClose,
  onReady,
  returnFocus,
}: {
  onClose: () => void;
  onReady: (file: globalThis.File) => void;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForVoiceRecording4);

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
export function AttachmentSummary({ attachments }: { attachments?: Attachment[] }) {
  return attachments?.length ? (
    <div className={uiClass(s.pendingFiles)}>
      {attachments.map((asset) => (
        <span key={asset.fileAssetId}>
          <Paperclip size={15} />
          <bdi>{asset.fileName}</bdi>
        </span>
      ))}
    </div>
  ) : null;
}
export function MessageAttachment({
  asset,
  conversationId,
  compact = false,
}: {
  asset: Attachment;
  conversationId: string;
  compact?: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForMessageAttachment5);

  const { transfer } = usePersonal();
  const [viewing, setViewing] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle'),
    [progress, setProgress] = useState<TransferProgress>(),
    [url, setUrl] = useState<string>(),
    [error, setError] = useState(''),
    [playbackError, setPlaybackError] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    abort = useRef<AbortController | null>(null),
    alive = useRef(true),
    objectUrl = useRef<string | undefined>(undefined),
    busy = useRef(false),
    loadRef = useRef<() => void>(() => {});
  const image = safeImagePreview(asset.contentType),
    video = asset.contentType.startsWith('video/'),
    audio = asset.contentType.startsWith('audio/');
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      abort.current?.abort();
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, []);
  async function load() {
    if (busy.current || url) return;
    busy.current = true;
    setPhase('loading');
    setProgress(undefined);
    setError('');
    const controller = new AbortController();
    abort.current = controller;
    try {
      const blob = await transfer<Blob>(fileTransferPath(conversationId, asset.fileAssetId, true), {
        binary: true,
        expectedBytes: asset.sizeBytes,
        signal: controller.signal,
        onProgress: setProgress,
      });
      if (!alive.current || controller.signal.aborted) return;
      const value = URL.createObjectURL(new Blob([blob], { type: asset.contentType }));
      objectUrl.current = value;
      setUrl(value);
      setPhase('ready');
    } catch (error) {
      if (alive.current) {
        const canceled = error instanceof Error && error.name === 'AbortError';
        setPhase(canceled ? 'idle' : 'error');
        setError(canceled ? uiText.text_876c53967879 : errorText(error));
      }
    } finally {
      busy.current = false;
    }
  }
  loadRef.current = () => void load();
  useEffect(() => {
    if (!image || !root.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadRef.current();
          observer.disconnect();
        }
      },
      { rootMargin: '100px' },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [image]);
  return (
    <>
      <div
        ref={root}
        data-compact={compact || undefined}
        data-visual={image || video || undefined}
        className={uiClass(`${s.attachment} ${image || video ? s.mediaAttachment : ''}`)}
      >
        {phase === 'ready' && url ? (
          <>
            {image ? (
              <button
                type="button"
                className={uiClass(s.imageLink)}
                onClick={() => setViewing(true)}
                aria-label={uiText.text_d7a06d9eaca7 + asset.fileName}
              >
                <img
                  src={url}
                  alt={asset.fileName}
                  loading="lazy"
                  onError={() => setPlaybackError(true)}
                />
              </button>
            ) : video && compact ? (
              <button
                type="button"
                className={s.videoCover}
                aria-label={uiText.text_d7a06d9eaca7 + asset.fileName}
                onClick={() => setViewing(true)}
              >
                <Play size={32} />
              </button>
            ) : video ? (
              <video
                src={url}
                controls
                playsInline
                preload="metadata"
                onError={() => setPlaybackError(true)}
              />
            ) : audio ? (
              <VoicePlayer url={url} label={asset.fileName} />
            ) : null}
            <div className={uiClass(s.fileReady)}>
              <FileTypeIcon name={asset.fileName} />
              <span>
                <strong dir="auto">{asset.fileName}</strong>
                <small>{formatFileSize(asset.sizeBytes)}</small>
              </span>
              <a
                href={url}
                download={asset.fileName}
                aria-label={uiText.text_6e159b54bc47 + asset.fileName}
              >
                <Download size={19} />
              </a>
            </div>
            {playbackError && (
              <small className={uiClass(s.itemError)}>{uiText.text_5f11ce92fa61}</small>
            )}
          </>
        ) : (
          <>
            {(video || (compact && image)) && (
              <button
                type="button"
                className={video ? s.videoCover : s.imageCover}
                aria-label={
                  phase === 'loading'
                    ? uiText.text_5aea7c460498 + asset.fileName
                    : uiText.text_d7a06d9eaca7 + asset.fileName
                }
                onClick={() => {
                  if (phase === 'loading') abort.current?.abort();
                  else {
                    if (compact && video) setViewing(true);
                    void load();
                  }
                }}
              >
                {phase === 'loading' ? (
                  <X size={24} />
                ) : video ? (
                  <Play size={32} />
                ) : (
                  <ImageIcon size={24} />
                )}
              </button>
            )}
            {(!compact || (!image && !video)) && (
              <div className={uiClass(s.fileIntro)}>
                <span className={uiClass(s.fileIcon)}>
                  {image ? (
                    <ImageIcon size={24} />
                  ) : video ? (
                    <Video size={24} />
                  ) : audio ? (
                    <Play size={24} />
                  ) : (
                    <FileTypeIcon name={asset.fileName} />
                  )}
                </span>
                <div>
                  <strong dir="auto">{asset.fileName}</strong>
                  <small>{formatFileSize(asset.sizeBytes)}</small>
                </div>
                <button
                  type="button"
                  aria-label={
                    phase === 'loading'
                      ? uiText.text_5aea7c460498 + asset.fileName
                      : uiText.text_1e229eb338a6 + asset.fileName
                  }
                  onClick={() => (phase === 'loading' ? abort.current?.abort() : void load())}
                >
                  {phase === 'loading' ? (
                    <X size={20} />
                  ) : phase === 'error' ? (
                    <RefreshCw size={20} />
                  ) : (
                    <Download size={20} />
                  )}
                </button>
              </div>
            )}
            {phase === 'loading' && (
              <TransferMeter progress={progress} label={uiText.text_3ebc8cefd354} />
            )}
            {error && (
              <p role={phase === 'error' ? 'alert' : 'status'} className={uiClass(s.transferError)}>
                {error}
              </p>
            )}
          </>
        )}
      </div>
      <Dialog
        open={viewing}
        onOpenChange={(next) => {
          setViewing(next);
          if (!next && phase === 'loading') abort.current?.abort();
        }}
      >
        <DialogContent title={asset.fileName} className={s.viewer}>
          {!url &&
            (phase === 'loading' ? (
              <TransferMeter progress={progress} label={uiText.text_3ebc8cefd354} />
            ) : (
              <div>
                {error && (
                  <p role="alert" className={s.transferError}>
                    {error}
                  </p>
                )}
                <Button variant="outline" onClick={() => void load()}>
                  {uiText.text_1e229eb338a6 + asset.fileName}
                </Button>
              </div>
            ))}
          {url && (
            <>
              {image ? (
                <img
                  src={url}
                  alt={asset.fileName}
                  className={s.viewerImage}
                  onError={() => setPlaybackError(true)}
                />
              ) : (
                <video
                  src={url}
                  controls
                  playsInline
                  className={s.viewerImage}
                  onError={() => setPlaybackError(true)}
                />
              )}
              {playbackError && (
                <p role="alert" className={s.transferError}>
                  {uiText.text_5f11ce92fa61}
                </p>
              )}
              <a className={s.viewerDownload} href={url} download={asset.fileName}>
                <Download size={20} />
                {uiText.text_6e159b54bc47 + asset.fileName}
              </a>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function FileTypeIcon({ name }: { name: string }) {
  const extension = name.split('.').at(-1)?.toLowerCase();
  const Icon =
    extension === 'pdf'
      ? FilePdf
      : ['doc', 'docx'].includes(extension ?? '')
        ? FileWord
        : ['xls', 'xlsx'].includes(extension ?? '')
          ? FileExcel
          : ['ppt', 'pptx'].includes(extension ?? '')
            ? FilePowerpoint
            : FileText;
  return (
    <span className={s.fileType} data-file-extension={extension}>
      <Icon size={28} />
    </span>
  );
}
