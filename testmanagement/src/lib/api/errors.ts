export type Problem = {
  status?: number;
  code?: string;
  traceId?: string;
  correlationId?: string;
  requestId?: string;
  errors?: Record<string, string[]>;
  retryAfter?: number;
  allow?: string;
  contentRange?: string;
  acceptRanges?: string;
  reportedStatus?: number;
  requiredAction?: string;
  operationState?: string;
  retryable?: boolean;
};
export type ErrorKind =
  | 'http'
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'invalid-response'
  | 'pending'
  | 'client';
export const errorMessages: Record<number, string> = {
  400: 'اطلاعات واردشده معتبر نیست. فیلدها را بررسی کنید.',
  401: 'نشست شما پایان یافته است. دوباره وارد شوید.',
  403: 'اجازه انجام این کار را ندارید.',
  404: 'این مورد در دسترس نیست.',
  405: 'روش این درخواست با قرارداد سرویس سازگار نیست. موضوع را با پشتیبانی پیگیری کنید.',
  409: 'وضعیت تغییر کرده یا با این اقدام تعارض دارد. اطلاعات تازه را بررسی کنید.',
  410: 'این دعوت یا منبع پایان یافته است.',
  412: 'اطلاعات توسط کاربر دیگری تغییر کرده است. نسخه تازه را بررسی کنید.',
  413: 'حجم درخواست یا فایل بیش از حد مجاز است. اندازه ورودی را بررسی کنید.',
  415: 'نوع محتوای درخواست پشتیبانی نمی‌شود. نوع فایل یا قالب درخواست را بررسی کنید.',
  416: 'بازه درخواستی فایل قابل دریافت نیست. اطلاعات فایل را دوباره بررسی کنید.',
  422: 'این اقدام با سیاست‌های سامانه سازگار نیست.',
  429: 'درخواست‌ها بیش از حد مجاز است. کمی صبر کنید.',
  500: 'سرویس با خطا روبه‌رو شد. وضعیت اقدام و شناسه پیگیری را بررسی کنید.',
  502: 'ارتباط با سرویس برقرار نشد.',
  503: 'سرویس موقتاً در دسترس نیست.',
  504: 'زمان پاسخ‌گویی تمام شد. پیش از تکرار اقدام، نتیجه را بررسی کنید.',
};
const businessMessages: Record<string, string> = {
  PLATFORM_ACCESS_DENIED: 'حساب شما مجوز لازم برای این بخش یا عملیات را ندارد.',
  PLATFORM_REASON_REQUIRED: 'دلیل اقدام را وارد کنید.',
  PLATFORM_QUERY_INVALID: 'مقادیر جست‌وجو، فیلترها یا ترتیب نتایج را بررسی کنید.',
  REAUTHENTICATED_REVIEW_ACTION:
    'نشست تمدید شد؛ اقدام شما تکرار نشده است. وضعیت جاری را بررسی و دوباره تصمیم بگیرید.',
  SUBMISSION_DEADLINE_PASSED:
    'مهلت تحویل این تکلیف به پایان رسیده است. پیش‌نویس و فایل بارگذاری‌شده را حفظ کنید و وضعیت تکلیف و تلاش تحویل را تازه کنید.',
  CONCURRENCY_CONFLICT:
    'اطلاعات تغییر کرده است. نسخه تازه را دریافت کنید؛ ورودی شما حفظ می‌شود و ثبت دوباره به تصمیم شما نیاز دارد.',
  PLATFORM_MODERATION_STATE_CONFLICT:
    'وضعیت پرونده رسیدگی تغییر کرده یا این تصمیم در وضعیت فعلی مجاز نیست. پرونده و نتیجه بررسی فایل را تازه کنید.',
  PLATFORM_MEMBERSHIP_CONFLICT:
    'عضویت یا نقش این عضو تغییر کرده است. اطلاعات جاری عضو را پیش از تصمیم دوباره بررسی کنید.',
  PLATFORM_ASSIGNMENT_CONFLICT: 'انتساب این نقش تغییر کرده است. انتساب‌های جاری را تازه کنید.',
  PLATFORM_ORGANIZATION_CONFLICT:
    'وضعیت سازمان با این اقدام سازگار نیست. اطلاعات تازه سازمان را بررسی کنید.',
  PLATFORM_PLAN_CONFLICT:
    'نسخه یا وضعیت پلن تغییر کرده است. نسخه جاری و نتیجه اعتبارسنجی را تازه کنید.',
  PLATFORM_PROVISIONING_CONFLICT:
    'راه‌اندازی این سازمان با وضعیت فعلی تعارض دارد. نتیجه همان درخواست را پیگیری کنید.',
  PLATFORM_SUBSCRIPTION_CONFLICT: 'سابقه تجاری تغییر کرده است. قرارداد جاری را دوباره بررسی کنید.',
  PERSONAL_CLASS_NOT_READY: 'آماده‌سازی کلاس هنوز تکمیل نشده است. پیشرفت همان کلاس را بررسی کنید.',
  PERSONAL_CLASS_REQUEST_CONFLICT:
    'وضعیت درخواست کلاس تغییر کرده است. پرونده و سوابق تصمیم را تازه کنید.',
  PERSONAL_CLASS_SUBMISSION_UNAVAILABLE:
    'نسخهٔ ارسالی این درخواست در دسترس نیست. پس از دریافت نسخه می‌توانید تصمیم ثبت کنید.',
  PERSONAL_CLASS_VERSION_CONFLICT:
    'نسخه کلاس یا عضویت تغییر کرده است. اطلاعات جاری را دوباره دریافت کنید.',
  PERSONAL_CLASS_LAST_MANAGER_REQUIRED: 'حداقل یک مدیر فعال باید برای کلاس باقی بماند.',
  PERSONAL_CLASS_CAPACITY_REACHED:
    'ظرفیت واقعی کلاس تکمیل شده است. اعضا و ظرفیت جاری را بررسی کنید.',
  SUPPORT_TICKET_CONFLICT:
    'وضعیت یا نسخه تیکت تغییر کرده است. پیام‌های تازه را دریافت کنید؛ متن شما حفظ می‌شود.',
  SOURCE_IDEMPOTENCY_CONFLICT:
    'این شناسه قبلاً با درخواست دیگری برای منبع استفاده شده است. نتیجه همان تلاش را بررسی کنید.',
  SOURCE_VERSION_CONFLICT: 'نسخه منبع تغییر کرده است. اطلاعات نسخه جاری را دوباره دریافت کنید.',
  SOURCE_NOT_READY: 'منبع هنوز آماده استفاده نیست. وضعیت همان نسخه را بررسی کنید.',
  AI_SOURCE_PROCESSING:
    'آماده‌سازی منبع ادامه دارد. وضعیت همان نسخه را بررسی کنید و درخواست تولید تازه نفرستید.',
  AI_OPERATION_IN_PROGRESS:
    'همین درخواست هنوز در حال اجراست. شناسه و محتوای آن را حفظ و نتیجه را پیگیری کنید.',
  AI_OPERATION_ALREADY_COMPLETED:
    'این درخواست قبلاً تکمیل شده است. تاریخچه مجاز را تازه کنید و تولید تازه‌ای آغاز نکنید.',
  AI_OPERATION_OUTCOME_UNKNOWN:
    'نتیجه این درخواست نامشخص است. شناسه و محتوای آن را حفظ کنید و پیش از اجرای دوباره نتیجه را پیگیری کنید.',
  AI_OPERATION_PREVIOUSLY_FAILED:
    'تلاش قبلی این درخواست ناموفق بوده است. نتیجه و سابقه همان شناسه را بررسی کنید.',
  PLATFORM_LAST_OWNER_REQUIRED:
    'حداقل یک مالک پلتفرم باید فعال بماند. انتساب‌های نقش را تازه‌سازی و بررسی کنید.',
  PLATFORM_LAST_MANAGER_REQUIRED:
    'حداقل یک مدیر باید فعال بماند. عضویت‌ها را تازه‌سازی و بررسی کنید.',
  PERSONAL_CLASS_MANAGER_REQUIRED:
    'این عضویت دیگر مدیر فعال و مجاز کلاس نیست. اعضای کلاس را دوباره بررسی کنید.',
  MEMBERSHIP_LOOKUP_INCOMPLETE:
    'بررسی کامل عضویت ممکن نشد؛ مجوزی ارسال نشده است. دوباره تلاش کنید یا با پشتیبانی تماس بگیرید.',
  GRANT_HISTORY_REVIEW_REQUIRED:
    'چند مجوز جاری برای این عضویت برگشت؛ پیش از تغییر، سوابق را با پشتیبانی بررسی کنید.',
};
const serviceMessages: Record<string, string> = {
  INVALID_JSON: 'پاسخ سرویس قابل پردازش نیست. وضعیت اقدام و شناسه پیگیری را بررسی کنید.',
  AI_SERVICE_UNAUTHORIZED:
    'ارتباط سرویس هوش مصنوعی مجاز نشده است. با پشتیبانی تماس بگیرید؛ ورود دوباره به حساب این مشکل را حل نمی‌کند.',
  AI_SERVICE_FORBIDDEN: 'سرویس هوش مصنوعی دسترسی لازم را ندارد. با پشتیبانی تماس بگیرید.',
  AI_SERVICE_TIMEOUT:
    'مهلت پاسخ سرویس هوش مصنوعی تمام شد. پیش از اجرای دوباره، نتیجه همان درخواست را بررسی کنید.',
  OTP_SERVICE_UNAVAILABLE:
    'سرویس ارسال کد ورود موقتاً در دسترس نیست. کمی بعد دوباره «دریافت کد ورود» را بزنید.',
  OTP_REQUEST_TIMEOUT:
    'پاسخ سرویس ارسال کد ورود طول کشید. اگر کدی دریافت نکردید، کمی بعد دوباره درخواست بدهید.',
  OTP_RESPONSE_INVALID:
    'پاسخ سرویس ارسال کد ورود قابل پردازش نیست. کد پیگیری را برای پشتیبانی بفرستید.',
  CONTRACT_MISMATCH: 'پاسخ سرویس قابل پردازش نیست. کد پیگیری را برای پشتیبانی بفرستید.',
  UPSTREAM_UNAVAILABLE: 'ارتباط پنل با سرویس اصلی موقتاً قطع است. کمی بعد دوباره تلاش کنید.',
  NETWORK_ERROR: 'ارتباط مرورگر با پنل قطع شده است. اتصال را بررسی و دوباره تلاش کنید.',
};
const releaseMessages: Record<string, string> = {
  MESSAGE_SAFETY_REVIEW_REQUIRED:
    'این فایل منتظر بررسی محتواست. پیش‌نویس را حفظ کنید؛ تا تأیید، فایل برای گیرنده ارسال یا قابل دریافت نمی‌شود.',
  MESSAGE_SAFETY_BLOCKED:
    'این فایل برای ارسال تأیید نشده است. ارسال را تکرار نکنید و فایل را حذف یا جایگزین کنید.',
  SUBSCRIPTION_INACTIVE:
    'سرور این اقدام را به اشتراک فعال وابسته کرده است؛ این پاسخ با سیاست انتشار جاری که اشتراک را شرط استفاده نمی‌داند سازگار نیست. نسخه و تنظیمات بک‌اند را بررسی کنید.',
  PUSH_DEFERRED: 'ارسال Push در این انتشار غیرفعال است. اعلان‌های داخل برنامه را بررسی کنید.',
  PAYMENTS_DEFERRED: 'پرداخت و راه‌اندازی مبتنی بر پرداخت در این انتشار غیرفعال‌اند.',
  PERSONAL_CLASS_ACADEMICS_DEFERRED:
    'تکلیف، آزمون و اعطای مجوز آموزشی کلاس شخصی در این انتشار غیرفعال‌اند.',
  ACCOUNT_DELETION_EXECUTION_DISABLED:
    'اجرای حذف حساب در این انتشار غیرفعال است. وضعیت درخواست قابل پیگیری است.',
  PROFILE_BIO_TOO_LONG: 'معرفی کوتاه باید حداکثر ۵۰۰ نویسه باشد.',
};
export class ApiError extends Error {
  readonly outcomeUnknown: boolean;
  readonly preserveIntent: boolean;
  constructor(
    public status: number | null,
    public problem: Problem = {},
    public kind: ErrorKind = status === null ? 'network' : 'http',
    method = 'GET',
  ) {
    const effectiveStatus = problem.reportedStatus ?? status;
    super(
      kind === 'network'
        ? 'ارتباط شبکه قطع شد و پاسخ کامل سرویس دریافت نشد. اتصال را بررسی کنید.'
        : kind === 'timeout'
          ? 'مهلت انتظار مرورگر تمام شد. پیش از تکرار اقدام، نتیجه را بررسی کنید.'
          : kind === 'cancelled'
            ? 'درخواست لغو شد. اگر اقدام ارسال شده بود، نتیجه آن را پیش از تکرار بررسی کنید.'
            : kind === 'pending'
              ? 'درخواست پذیرفته شده است؛ تکمیل عملیات هنوز تأیید نشده. وضعیت همان درخواست را پیگیری کنید.'
              : problem.code === 'ORIGIN_REJECTED'
                ? 'نشانی صفحه ورود با تنظیمات پنل یکسان نیست. صفحه را از نشانی اصلی پنل باز کنید.'
                : problem.code === 'PLATFORM_OWNER_REQUIRED'
                  ? 'ورود به این پنل فقط برای مالک پلتفرم مجاز است. این حساب دسترسی مالک ندارد.'
                  : problem.code === 'OWNER_ACCESS_NOT_CONFIGURED'
                    ? 'ورود مالک هنوز پیکربندی نشده است. با مسئول سامانه تماس بگیرید.'
                    : (problem.code && releaseMessages[problem.code]) ||
                      ((effectiveStatus === 409 || effectiveStatus === 412) &&
                        problem.code &&
                        businessMessages[problem.code]) ||
                      (effectiveStatus !== null &&
                        effectiveStatus >= 500 &&
                        problem.code &&
                        serviceMessages[problem.code]) ||
                      (kind === 'invalid-response'
                        ? 'پاسخ سرویس قابل پردازش نیست. پیش از تکرار اقدام، وضعیت آن را بررسی کنید.'
                        : undefined) ||
                      (status !== null && errorMessages[status]) ||
                      'دریافت اطلاعات با مشکل روبه‌رو شد.',
    );
    this.name = 'ApiError';
    this.outcomeUnknown =
      !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase()) &&
      problem.operationState !== 'NotApplied' &&
      (status === null || status >= 500 || kind !== 'http');
    this.preserveIntent = this.outcomeUnknown || /^AI_OPERATION_/.test(problem.code ?? '');
  }
}
export function asApiError(error: unknown) {
  if (error instanceof ApiError) return error;
  if (error instanceof Error && error.name === 'AbortError')
    return new ApiError(null, {}, 'cancelled');
  if (error instanceof Error && error.name === 'TimeoutError')
    return new ApiError(null, {}, 'timeout');
  return new ApiError(null, {}, error instanceof TypeError ? 'network' : 'client');
}
export function hasHttpStatus(error: ApiError, ...statuses: number[]) {
  return error.status !== null && statuses.includes(error.status);
}
export function retryDelay(error: ApiError) {
  return error.status === 429
    ? (error.problem.retryAfter ?? 60)
    : error.status === 503
      ? error.problem.retryAfter
      : undefined;
}
export function retryAfter(value: string | null, now = Date.now()) {
  const text = value?.trim();
  if (!text) return undefined;
  if (/^\d+(?:\.\d+)?$/.test(text)) {
    const seconds = Number(text);
    return Number.isFinite(seconds) && seconds <= Number.MAX_SAFE_INTEGER
      ? Math.ceil(seconds)
      : undefined;
  }
  if (!/^[A-Za-z]{3}, .* GMT$/.test(text)) return undefined;
  const date = Date.parse(text);
  return Number.isFinite(date) ? Math.max(0, Math.ceil((date - now) / 1000)) : undefined;
}
export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
export function isJsonContentType(value: string | null) {
  return /^(?:application|text)\/(?:[a-z0-9.+-]+\+)?json(?:\s*;|$)/i.test(value ?? '');
}
function metadata(value: unknown) {
  return typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 240 &&
    !/[\u0000-\u001f\u007f]/.test(value)
    ? value
    : undefined;
}
export function isProblemPayload(value: unknown) {
  return (
    isRecord(value) &&
    typeof value.status === 'number' &&
    value.status >= 400 &&
    value.status <= 599 &&
    (typeof value.code === 'string' ||
      typeof value.title === 'string' ||
      typeof value.type === 'string')
  );
}
export function parseProblem(
  value: unknown,
  status: number,
  retry?: string | null,
  headers?: Headers,
): Problem {
  const p = isRecord(value) ? value : {};
  const errors: Record<string, string[]> = {};
  if (isRecord(p.errors))
    for (const [key, values] of Object.entries(p.errors).slice(0, 100))
      if (Array.isArray(values) && !['__proto__', 'constructor', 'prototype'].includes(key))
        errors[key] = values
          .filter((v): v is string => typeof v === 'string')
          .slice(0, 20)
          .map((v) => v.slice(0, 500));
  const correlationId = metadata(p.correlationId) ?? metadata(headers?.get('X-Correlation-ID'));
  const requestId = metadata(p.requestId) ?? metadata(headers?.get('X-Request-ID'));
  const allow = metadata(p.allow) ?? metadata(headers?.get('Allow'));
  const contentRange = metadata(p.contentRange) ?? metadata(headers?.get('Content-Range'));
  const acceptRanges = metadata(p.acceptRanges) ?? metadata(headers?.get('Accept-Ranges'));
  const reportedStatus = typeof p.reportedStatus === 'number' ? p.reportedStatus : p.status;
  const bodyRetry =
    typeof p.retryAfter === 'number' &&
    Number.isFinite(p.retryAfter) &&
    p.retryAfter >= 0 &&
    p.retryAfter <= Number.MAX_SAFE_INTEGER
      ? Math.ceil(p.retryAfter)
      : undefined;
  return {
    status,
    code: metadata(p.code),
    traceId: metadata(p.traceId),
    ...(correlationId && { correlationId }),
    ...(requestId && { requestId }),
    ...(allow && { allow }),
    ...(contentRange && { contentRange }),
    ...(acceptRanges && { acceptRanges }),
    ...(typeof reportedStatus === 'number' &&
      Number.isInteger(reportedStatus) &&
      reportedStatus >= 400 &&
      reportedStatus <= 599 &&
      reportedStatus !== status && { reportedStatus }),
    ...(metadata(p.requiredAction) && { requiredAction: metadata(p.requiredAction) }),
    ...(metadata(p.operationState) && { operationState: metadata(p.operationState) }),
    ...(typeof p.retryable === 'boolean' && { retryable: p.retryable }),
    errors,
    retryAfter: retryAfter(retry ?? headers?.get('Retry-After') ?? null) ?? bodyRetry,
  };
}
