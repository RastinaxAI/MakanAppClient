'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { Input as NativeInput } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import type { TransferProgress } from '@/lib/api/file-transfer';
import { useQuery } from '@tanstack/react-query';
import { Camera, Trash2 } from '@/components/ui/icons';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import s from './profile-photo.module.css';
import { usePersonal } from './provider';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForProfileAvatar = { text_988ada1c5b97: defaultInterfaceCopy.text_988ada1c5b97 };
const interfaceCopyForProfilePhotoEditor1 = {
  format_8d561def130a: defaultInterfaceCopy.format_8d561def130a,
  text_13f81bac7421: defaultInterfaceCopy.text_13f81bac7421,
  text_15c9eafb834f: defaultInterfaceCopy.text_15c9eafb834f,
  text_1f91726d3ebc: defaultInterfaceCopy.text_1f91726d3ebc,
  text_2295bdb30596: defaultInterfaceCopy.text_2295bdb30596,
  text_43bcd5743f72: defaultInterfaceCopy.text_43bcd5743f72,
  text_5113d0e0e0e8: defaultInterfaceCopy.text_5113d0e0e0e8,
  text_56ec52fa6f01: defaultInterfaceCopy.text_56ec52fa6f01,
  text_679d612cbfb1: defaultInterfaceCopy.text_679d612cbfb1,
  text_6d2f60a19929: defaultInterfaceCopy.text_6d2f60a19929,
  text_6e3ddb3deb6e: defaultInterfaceCopy.text_6e3ddb3deb6e,
  text_81387363cbf9: defaultInterfaceCopy.text_81387363cbf9,
  text_8474776a5a95: defaultInterfaceCopy.text_8474776a5a95,
  text_8b4cb595cd35: defaultInterfaceCopy.text_8b4cb595cd35,
  text_a0a04eb3df38: defaultInterfaceCopy.text_a0a04eb3df38,
  text_a8c3522a70b0: defaultInterfaceCopy.text_a8c3522a70b0,
  text_b3b3f1b6a329: defaultInterfaceCopy.text_b3b3f1b6a329,
  text_c54182000e02: defaultInterfaceCopy.text_c54182000e02,
  text_cb7c102e0609: defaultInterfaceCopy.text_cb7c102e0609,
  v6Ui: defaultInterfaceCopy.v6Ui,
};

type Photo = components['schemas']['ProfilePhotoResult'];
type Asset = components['schemas']['FileAssetResult'];

export function ProfileAvatar({
  photo,
  name,
  className = '',
  size,
  photoLoading,
}: {
  photo?: Photo | null;
  name: string;
  className?: string;
  size?: number;
  photoLoading?: ReactNode;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForProfileAvatar);

  const { session, transfer } = usePersonal();
  const query = useQuery({
    queryKey: ['profile-photo', session.user.id, session.revision, photo?.fileAssetId],
    queryFn: ({ signal }) =>
      transfer<Blob>('/api/client/profile-media/' + photo!.fileAssetId, { signal, binary: true }),
    enabled: !!photo && ['image/jpeg', 'image/png'].includes(photo.contentType.toLowerCase()),
    staleTime: 300000,
    gcTime: 0,
    retry: false,
  });
  const [url, setUrl] = useState<string>();
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    setBroken(false);
    if (!query.data) {
      setUrl(undefined);
      return;
    }
    const next = URL.createObjectURL(query.data);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [query.data]);
  if (photoLoading && query.isLoading) return photoLoading;
  return (
    <span
      className={uiClass(`${s.avatar} ${className}`)}
      role="img"
      aria-label={name}
      data-profile-avatar
      style={size ? ({ width: size, height: size } as CSSProperties) : undefined}
    >
      {url && !broken ? (
        <img
          src={url}
          alt=""
          width={size}
          height={size}
          decoding="async"
          onError={() => setBroken(true)}
        />
      ) : (
        <span aria-hidden="true">{name.trim().slice(0, 1) || uiText.text_988ada1c5b97}</span>
      )}
    </span>
  );
}

export function ProfilePhotoEditor({
  disabled = false,
  onBusyChange,
  compact = false,
}: {
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  compact?: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForProfilePhotoEditor1);

  const { session, transfer, call, reload } = usePersonal();
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState<string>();
  const [uploaded, setUploaded] = useState<Asset>();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<TransferProgress>();
  const [error, setError] = useState<unknown>();
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (!file) {
      setPreview(undefined);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  async function save() {
    if (!file || busy || disabled) return;
    setBusy(true);
    onBusyChange?.(true);
    setError(undefined);
    const abort = new AbortController();
    controller.current = abort;
    try {
      let asset = uploaded;
      if (!asset) {
        const body = new FormData();
        body.append('File', file);
        asset = await transfer<Asset>('/api/client/profile-media', {
          method: 'POST',
          body,
          signal: abort.signal,
          onProgress: setProgress,
        });
        setUploaded(asset);
      } else if (asset.status !== 'Ready') {
        asset = await transfer<Asset>(`/api/client/profile-media/${asset.id}/metadata`, {
          signal: abort.signal,
        });
        setUploaded(asset);
      }
      if (asset.status !== 'Ready') {
        throw new Error(
          asset.status === 'Pending' ? uiText.text_b3b3f1b6a329 : uiText.text_6d2f60a19929,
        );
      }
      setProgress({ phase: 'processing', loaded: 0, total: null });
      await call('/api/v1/me/profile-photo', {
        method: 'PUT',
        body: JSON.stringify({ fileAssetId: asset.id }),
      });
      await reload();
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) setError(e);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
      setProgress(undefined);
    }
  }
  async function remove() {
    if (busy || disabled) return;
    setBusy(true);
    onBusyChange?.(true);
    setError(undefined);
    try {
      await call('/api/v1/me/profile-photo', { method: 'DELETE' });
      await reload();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  return (
    <section
      className={uiClass(s.editor, compact && s.compact)}
      aria-label={uiText.text_81387363cbf9}
    >
      <div className={uiClass(s.identity)}>
        {preview ? (
          <span className={uiClass(s.preview)}>
            <img src={preview} alt={uiText.text_c54182000e02} />
          </span>
        ) : (
          <ProfileAvatar
            photo={session.user.profilePhoto}
            name={session.user.displayName || session.user.firstName || uiText.text_8b4cb595cd35}
            className={uiClass(s.preview)}
          />
        )}
        {!compact && (
          <div>
            <h2>{uiText.text_81387363cbf9}</h2>
            <p>{uiText.text_cb7c102e0609}</p>
          </div>
        )}
      </div>
      <div className={uiClass(s.actions)}>
        <label className={uiClass(s.choose)}>
          <Camera size={18} />
          {compact ? uiText.v6Ui.changePhoto : uiText.text_679d612cbfb1}
          <NativeInput
            aria-label={uiText.text_6e3ddb3deb6e}
            type="file"
            accept="image/jpeg,image/png"
            disabled={busy || disabled}
            onChange={(e) => {
              const next = e.target.files?.[0];
              setError(undefined);
              setUploaded(undefined);
              if (next && !['image/jpeg', 'image/png'].includes(next.type)) {
                setError(new Error(uiText.text_5113d0e0e0e8));
                setFile(undefined);
                e.target.value = '';
                return;
              }
              setFile(next);
            }}
          />
        </label>
        {file && (
          <Button type="button" disabled={busy || disabled} onClick={() => void save()}>
            {busy
              ? uiText.text_56ec52fa6f01
              : uploaded
                ? uiText.text_13f81bac7421
                : uiText.text_2295bdb30596}
          </Button>
        )}
        {session.user.profilePhoto && (
          <Button
            type="button"
            variant="outline"
            disabled={busy || disabled}
            onClick={() => void remove()}
          >
            <Trash2 size={17} />
            {uiText.text_8474776a5a95}
          </Button>
        )}
      </div>
      {disabled && <p className={uiClass(s.help)}>{uiText.text_a8c3522a70b0}</p>}
      {progress && (
        <div role="status" className={uiClass(s.progress)}>
          <span>
            {progress.phase === 'uploading' ? uiText.text_1f91726d3ebc : uiText.text_43bcd5743f72}
            {progress.total
              ? uiText.format_8d561def130a(
                  Math.min(
                    100,
                    Math.round((progress.loaded / progress.total) * 100),
                  ).toLocaleString('fa-IR'),
                )
              : '…'}
          </span>
          <progress
            aria-label={uiText.text_a0a04eb3df38}
            {...(progress.total ? { value: progress.loaded, max: progress.total } : {})}
          />
        </div>
      )}
      {!!error &&
        (error instanceof ApiError ? (
          <ErrorState error={error} />
        ) : (
          <p role="alert">{error instanceof Error ? error.message : uiText.text_15c9eafb834f}</p>
        ))}
    </section>
  );
}
