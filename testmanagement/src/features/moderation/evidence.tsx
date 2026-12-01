'use client';
import { useEffect, useRef, useState } from 'react';
import { FileDown, Eye, X } from '@/components/ui/icons';
import type { components } from '@/generated/api/schema';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/states';
import { useAccess } from '@/features/access-context/provider';
import { request } from '@/lib/api/client';
import { ApiError, hasHttpStatus } from '@/lib/api/errors';
import { mediaPreviewKind } from '@/lib/moderation-policy';
import { number } from '@/lib/formatting';

export function ModerationEvidence({
  caseId,
  file,
}: {
  caseId: string;
  file: components['schemas']['PlatformModerationEvidenceItem'];
}) {
  const { can, guard } = useAccess();
  const path = `/api/admin/v1/moderation/cases/${caseId}/evidence/files/${file.fileAssetId}`;
  const [error, setError] = useState<unknown>();
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const inFlight = useRef(false);
  const abort = useRef<AbortController | null>(null);
  const kind = mediaPreviewKind(file.contentType);
  useEffect(() => () => abort.current?.abort(), []);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  async function load(showPreview: boolean) {
    if (inFlight.current) return;
    inFlight.current = true;
    abort.current = new AbortController();
    setBusy(true);
    setError(undefined);
    try {
      // Reauthorize every click, including a download after an existing preview.
      const blob = await request<Blob>(
        '/api/backend' + path,
        { signal: abort.current.signal },
        guard,
      );
      if (!(blob instanceof Blob)) throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      if (abort.current.signal.aborted) return;
      if (showPreview) {
        const actual = blob.type.split(';')[0].trim().toLowerCase();
        const expected = file.contentType.split(';')[0].trim().toLowerCase();
        if (!kind || !mediaPreviewKind(actual) || actual !== expected)
          throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
        setPreview(URL.createObjectURL(blob));
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = file.fileName.replace(/[\\/]/g, '_');
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (e) {
      if (e instanceof ApiError && hasHttpStatus(e, 401, 403, 404)) setPreview(null);
      setError(e);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="moderation-evidence">
      <div className="feature-row">
        <div>
          <strong>{file.fileName}</strong>
          <p className="field-help">
            <bdi>{file.contentType}</bdi> · {number(file.sizeBytes)} بایت
          </p>
        </div>
        {can(path) && (
          <div className="row-actions">
            {kind && (
              <Button size="sm" variant="outline" disabled={busy} onClick={() => void load(true)}>
                <Eye size={15} />
                پیش‌نمایش رسانه
              </Button>
            )}
            <Button size="sm" variant="outline" disabled={busy} onClick={() => void load(false)}>
              <FileDown size={15} />
              دریافت فایل
            </Button>
          </div>
        )}
      </div>
      {!!error && <ErrorState error={error} />}
      {preview && (
        <div className="moderation-preview">
          <Button size="sm" variant="ghost" onClick={() => setPreview(null)}>
            <X size={15} />
            بستن پیش‌نمایش
          </Button>
          {kind === 'image' ? (
            <img src={preview} alt={'مدرک پرونده: ' + file.fileName} />
          ) : kind === 'video' ? (
            <video src={preview} controls preload="metadata" aria-label={file.fileName} />
          ) : (
            <audio src={preview} controls preload="metadata" aria-label={file.fileName} />
          )}
        </div>
      )}
    </div>
  );
}
