import type { ApiError } from '@/lib/api/errors';

export function ErrorDetails({
  error,
  excludeFieldErrors = [],
}: {
  error: ApiError;
  excludeFieldErrors?: readonly string[];
}) {
  const p = error.problem;
  const messages =
    error.status === 400 || error.status === 422
      ? [
          ...new Set(
            Object.entries(p.errors ?? {})
              .filter(
                ([key]) =>
                  !excludeFieldErrors.some((name) => name.toLowerCase() === key.toLowerCase()),
              )
              .flatMap(([, values]) => values),
          ),
        ]
      : [];
  return (
    <div className="error-details">
      <small>
        {error.status === null ? (
          'پاسخ HTTP دریافت نشد'
        ) : (
          <>
            وضعیت HTTP: <bdi dir="ltr">{error.status}</bdi>
          </>
        )}
      </small>
      {p.code && <small dir="ltr">{p.code}</small>}
      {p.traceId && (
        <small>
          شناسه پیگیری: <bdi dir="ltr">{p.traceId}</bdi>
        </small>
      )}
      {p.correlationId && p.correlationId !== p.traceId && (
        <small>
          شناسه ارتباط: <bdi dir="ltr">{p.correlationId}</bdi>
        </small>
      )}
      {p.requestId && p.requestId !== p.traceId && p.requestId !== p.correlationId && (
        <small>
          شناسه درخواست: <bdi dir="ltr">{p.requestId}</bdi>
        </small>
      )}
      {p.allow && (
        <small>
          روش‌های مجاز: <bdi dir="ltr">{p.allow}</bdi>
        </small>
      )}
      {p.contentRange && (
        <small>
          بازه فایل: <bdi dir="ltr">{p.contentRange}</bdi>
        </small>
      )}
      {messages.length > 0 && (
        <ul>
          {messages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
      {error.outcomeUnknown && (
        <p>
          نتیجه اقدام نامشخص است؛ پیش از ارسال دوباره وضعیت منبع را بررسی کنید. شناسه و محتوای همین
          تلاش را نگه دارید.
        </p>
      )}
    </div>
  );
}
