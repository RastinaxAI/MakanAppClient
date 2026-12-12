import * as uiText from '@/content/fa';
export type Problem = {
  status?: number;
  code?: string;
  traceId?: string;
  requestId?: string;
  correlationId?: string;
  errors?: Record<string, string[]>;
  retryAfter?: number;
  retryable?: boolean;
  requiredAction?: string;
  operationState?: string;
};
export const errorMessages: Record<number, string> = {
  400: uiText.text_36172ff32759,
  401: uiText.text_d6873a3168c7,
  403: uiText.text_64e99494313b,
  404: uiText.text_14c150312619,
  405: uiText.apiErrorCopy.methodNotAllowed,
  408: uiText.apiErrorCopy.requestTimeout,
  409: uiText.text_3caa4f5c26f5,
  410: uiText.text_1e5a2b09970f,
  412: uiText.text_38dd8a208dd7,
  413: uiText.text_f5d382890abb,
  415: uiText.text_a68f5b3bd878,
  416: uiText.apiErrorCopy.rangeInvalid,
  422: uiText.text_a3d642be9271,
  429: uiText.text_0a8d14abd16d,
  502: uiText.text_8479f8b715fa,
  503: uiText.text_02ed709e8539,
  504: uiText.text_9f4ad9f85b6e,
};
const serviceMessages: Record<string, string> = {
  FILE_SIZE_MISMATCH: uiText.text_f44e9116c700,
  FILE_TRANSFER_UNAVAILABLE: uiText.text_38ffcfa94bb6,
  OTP_SERVICE_UNAVAILABLE: uiText.text_82e1bd88c000,
  OTP_REQUEST_TIMEOUT: uiText.text_5eb66690dcf3,
  OTP_RESPONSE_INVALID: uiText.text_ea981a3518df,
  CONTRACT_MISMATCH: uiText.text_af6c1c6896ae,
  UPSTREAM_UNAVAILABLE: uiText.text_d5acb6312ff1,
  NETWORK_ERROR: uiText.text_ad5229f8ee19,
  REQUEST_TIMEOUT: uiText.apiErrorCopy.requestTimeout,
  FILE_STORAGE_FAILED: uiText.apiErrorCopy.fileStorageFailed,
  INVALID_JSON: uiText.text_af6c1c6896ae,
};
const actionMessages: Record<string, string> = {
  AI_STREAM_INCOMPLETE: uiText.adaptiveUi.interrupted,
  AI_OPERATION_ALREADY_COMPLETED: uiText.adaptiveUi.alreadyProcessed,
  AI_OPERATION_OUTCOME_UNKNOWN: uiText.adaptiveUi.interrupted,
  AI_OPERATION_PREVIOUSLY_FAILED: uiText.adaptiveUi.interrupted,
  AI_CONTEXT_RESELECT_REQUIRED: uiText.v6Ui.assistantContextChanged,
  PAYMENT_STORAGE_UNAVAILABLE: uiText.paymentCopy.storageUnavailable,
  PAYMENT_PROVIDER_UNAVAILABLE: uiText.paymentCopy.unavailable,
  PAYMENT_PENDING_VERIFICATION: uiText.paymentCopy.verificationPending,
  PAYMENT_AMOUNT_MISMATCH: uiText.paymentCopy.mismatch,
  PAYMENT_CURRENCY_MISMATCH: uiText.paymentCopy.mismatch,
  PAYMENT_REFERENCE_CONFLICT: uiText.paymentCopy.mismatch,
  SUBSCRIPTION_INACTIVE: uiText.aiIntegration.subscriptionInactive,
  AI_CONTEXT_NOT_ALLOWED: uiText.aiIntegration.contextNotAllowed,
  AI_PAYER_SELECTION_REQUIRED: uiText.aiIntegration.payerRequired,
  AI_RESOURCE_SELECTION_REQUIRED: uiText.aiIntegration.resourceRequired,
  AI_CHILD_SELECTION_REQUIRED: uiText.aiIntegration.childRequired,
  AI_QUOTA_NOT_AVAILABLE: uiText.aiIntegration.quota,
  QUOTA_EXCEEDED: uiText.aiIntegration.quotaExceeded,
  AI_CITATION_INVALID: uiText.aiIntegration.citationInvalid,
  AI_UNAVAILABLE: uiText.aiIntegration.serviceUnavailable,
  AI_RUNTIME_UNAVAILABLE: uiText.aiIntegration.serviceUnavailable,
  AI_PROVIDER_UNAVAILABLE: uiText.aiIntegration.serviceUnavailable,
  AI_SERVICE_UNAVAILABLE: uiText.aiIntegration.serviceUnavailable,
  ORGANIZATION_LAST_MANAGER_REQUIRED: uiText.vnext.lastManager,
  CLASS_CAPACITY_EXCEEDED: uiText.vnext.capacityConflict,
  FILE_NOT_READY: uiText.text_e072ddab3385,
  CONVERSATION_PHOTO_NOT_READY: uiText.text_ba991e0be96f,
  AI_SOURCE_RETRIEVAL_NOT_AVAILABLE: uiText.text_c15951f9823d,
  MESSAGE_SAFETY_BLOCKED: uiText.text_dcb6f8b3c5b3,
  MESSAGE_SAFETY_UNAVAILABLE: uiText.text_c77ef153369e,
  CONVERSATION_PHOTO_TYPE_NOT_ALLOWED: uiText.text_aef30a79f03c,

  CONVERSATION_INVITATION_REQUIRED: uiText.text_aa05f1e891b4,
  FILE_EMPTY: uiText.text_1ac55254f9c7,
  DIRECT_RECIPIENT_NOT_AVAILABLE: uiText.text_104fba439e99,
  CONVERSATION_NOT_FOUND: uiText.text_fe721ecda2f5,
  PROFILE_PHOTO_TYPE_NOT_ALLOWED: uiText.text_139ca31a21fe,
  PROFILE_VALIDATION_FAILED: uiText.text_bb5e08a5ebf0,
  ORGANIZATION_WORKSPACE_REQUIRED: uiText.text_7766da227ecc,
  MESSAGE_SAFETY_REVIEW_REQUIRED: uiText.text_54346a917424,
  FILE_TYPE_NOT_ALLOWED: uiText.text_2d40431bc2c6,
  SUBMISSION_DEADLINE_PASSED: uiText.apiErrorCopy.submissionDeadline,
  SUBMISSION_ATTEMPTS_EXHAUSTED: uiText.apiErrorCopy.submissionAttempts,
  SUBMISSION_NOT_DRAFT: uiText.apiErrorCopy.submissionNotDraft,
  SUBMISSION_EMPTY: uiText.apiErrorCopy.submissionEmpty,
  SUBMISSION_ANSWER_INVALID: uiText.apiErrorCopy.submissionAnswer,
  SUBMISSION_FILE_NOT_READY: uiText.apiErrorCopy.submissionFileNotReady,
  SUBMISSION_FILE_NOT_ALLOWED: uiText.apiErrorCopy.submissionFileNotAllowed,
  SUBMISSION_NOT_ALLOWED: uiText.apiErrorCopy.submissionNotAllowed,
  SUBMISSION_VERSION_MISMATCH: uiText.apiErrorCopy.versionConflict,
  SUBMISSION_VERSION_CONFLICT: uiText.apiErrorCopy.versionConflict,
  CONCURRENCY_CONFLICT: uiText.apiErrorCopy.versionConflict,
  PERSONAL_CLASS_VERSION_CONFLICT: uiText.apiErrorCopy.versionConflict,
  EXAM_ANSWER_VERSION_CONFLICT: uiText.apiErrorCopy.versionConflict,
  EXAM_ANSWER_SET_VERSION_CONFLICT: uiText.apiErrorCopy.versionConflict,
  EXAM_DEADLINE_PASSED: uiText.apiErrorCopy.examDeadline,
  EXAM_MAX_SCORE_INVALID: uiText.v5Exams.invalidScore,
  EXAM_QUESTION_SCORE_INVALID: uiText.v5ExamQuestion.invalidScore,
  EXAM_SCORE_TOTAL_INVALID: uiText.apiErrorCopy.examWeightTotal,
  EXAM_GRADE_SCORE_INVALID: uiText.apiErrorCopy.examAwardInvalid,
  EXAM_VERSION_LOCKED: uiText.apiErrorCopy.examVersionLocked,
  EXAM_WINDOW_CLOSED: uiText.apiErrorCopy.examWindow,
  EXAM_NOT_AVAILABLE_YET: uiText.apiErrorCopy.examNotAvailable,
  EXAM_ATTEMPTS_EXHAUSTED: uiText.apiErrorCopy.examAttempts,
  EXAM_ATTEMPT_NOT_WRITABLE: uiText.apiErrorCopy.examNotWritable,
  EXAM_WRITE_LEASE_HELD_BY_OTHER_SESSION: uiText.apiErrorCopy.examOtherSession,
  EXAM_WRITE_LEASE_REQUIRED: uiText.apiErrorCopy.examLease,
  EXAM_WRITE_LEASE_STALE: uiText.apiErrorCopy.examLease,
  WORKSPACE_NOT_ALLOWED: uiText.apiErrorCopy.workspaceNotAllowed,
  WORKSPACE_NOT_FOUND: uiText.apiErrorCopy.workspaceNotFound,
  ROLE_NOT_ACTIVE: uiText.apiErrorCopy.roleNotActive,
  REAUTHENTICATED_REVIEW_ACTION: uiText.apiErrorCopy.reviewAfterLogin,
  AUTH_REQUIRED: uiText.text_d6873a3168c7,
  OTP_INVALID: uiText.apiErrorCopy.otpInvalid,
  OTP_EXPIRED: uiText.apiErrorCopy.otpExpired,
  OTP_ALREADY_USED: uiText.apiErrorCopy.otpUsed,
  OTP_TOO_MANY_ATTEMPTS: uiText.apiErrorCopy.otpAttempts,
  OTP_RATE_LIMITED: uiText.apiErrorCopy.otpAttempts,
  SMS_RECIPIENT_INVALID: uiText.apiErrorCopy.phoneInvalid,
  PHONE_INVALID: uiText.apiErrorCopy.phoneInvalid,
  SMS_RECIPIENT_BLOCKED: uiText.apiErrorCopy.smsBlocked,
  SMS_PROVIDER_UNAVAILABLE: uiText.text_82e1bd88c000,
  SMS_PROVIDER_AUTHENTICATION_FAILED: uiText.text_82e1bd88c000,
  SMS_PROVIDER_CONFIGURATION_ERROR: uiText.text_82e1bd88c000,
  SMS_PROVIDER_REJECTED: uiText.text_82e1bd88c000,
  AI_FEATURE_DISABLED: uiText.apiErrorCopy.aiFeatureDisabled,
  AI_RESPONSE_INVALID: uiText.text_af6c1c6896ae,
  AI_RATE_LIMITED: uiText.apiErrorCopy.aiRateLimited,
  AI_SERVICE_FORBIDDEN: uiText.aiIntegration.serviceUnavailable,
  REALTIME_RESYNC_REQUIRED: uiText.apiErrorCopy.realtimeResync,
  REALTIME_TEMPORARILY_UNAVAILABLE: uiText.apiErrorCopy.realtimeUnavailable,
  REPORT_EXPORT_NOT_READY: uiText.apiErrorCopy.reportNotReady,
  USERNAME_ALREADY_EXISTS: uiText.apiErrorCopy.usernameExists,
};
export class ApiError extends Error {
  constructor(
    public status: number,
    public problem: Problem = {},
  ) {
    super(
      (problem.code === 'MESSAGE_SAFETY_REVIEW_REQUIRED' &&
        (problem.requiredAction === 'WAIT_FOR_MEDIA_REVIEW'
          ? uiText.apiErrorCopy.waitForMedia
          : problem.requiredAction === 'MEDIA_REJECTED_KEEP_DRAFT'
            ? uiText.apiErrorCopy.mediaRejected
            : undefined)) ||
        (problem.code && actionMessages[problem.code]) ||
        (problem.code === 'PERSONAL_WORKSPACE_REQUIRED'
          ? uiText.text_0f076f363d5b
          : problem.code === 'ORIGIN_REJECTED'
            ? uiText.text_2b19b226827a
            : ([400, 422].includes(status) &&
                Object.values(problem.errors ?? {}).some((values) => values.length) &&
                uiText.apiErrorCopy.invalidField) ||
              ((status === 0 || status >= 500) && problem.code && serviceMessages[problem.code]) ||
              errorMessages[status] ||
              uiText.text_d10610563eab),
    );
    this.name = 'ApiError';
  }
}
export function retryAfter(value: string | null, now = Date.now()) {
  if (!value) return undefined;
  const input = value.trim();
  if (/^\d+(?:\.\d+)?$/.test(input)) {
    const seconds = Math.ceil(Number(input));
    return Number.isSafeInteger(seconds) ? seconds : undefined;
  }
  if (!/^[A-Za-z]{3,9}(?:,| )/.test(input)) return undefined;
  const time = Date.parse(input);
  return Number.isFinite(time) ? Math.max(0, Math.ceil((time - now) / 1000)) : undefined;
}
export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function diagnosticId(value: unknown) {
  return typeof value === 'string' && value.length <= 200 && /^[\w.:/+-]+$/.test(value)
    ? value
    : undefined;
}
export function parseProblem(
  value: unknown,
  status: number,
  retry?: string | null,
  headers?: Pick<Headers, 'get'>,
): Problem {
  const p = isRecord(value) ? value : {};
  const errors = Object.fromEntries(
    Object.entries(isRecord(p.errors) ? p.errors : {})
      .slice(0, 100)
      .filter(([, values]) => Array.isArray(values))
      .map(([key, values]) => [
        key.slice(0, 200),
        (values as unknown[])
          .filter((v): v is string => typeof v === 'string')
          .slice(0, 10)
          .map((v) => v.slice(0, 1000)),
      ]),
  );
  const correlationId =
    diagnosticId(p.correlationId) ?? diagnosticId(headers?.get('X-Correlation-ID'));
  return {
    status,
    code: typeof p.code === 'string' && /^[A-Z][A-Z0-9_]{0,99}$/.test(p.code) ? p.code : undefined,
    traceId: diagnosticId(p.traceId) ?? correlationId,
    requestId: diagnosticId(p.requestId),
    correlationId,
    errors,
    ...(typeof p.retryable === 'boolean' ? { retryable: p.retryable } : {}),
    ...(typeof p.requiredAction === 'string' && /^[A-Z][A-Z0-9_]{0,99}$/.test(p.requiredAction)
      ? { requiredAction: p.requiredAction }
      : {}),
    ...(typeof p.operationState === 'string' &&
    /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(p.operationState)
      ? { operationState: p.operationState }
      : {}),
    retryAfter: retryAfter(
      retry ??
        headers?.get('Retry-After') ??
        (typeof p.retryAfter === 'number' ? String(p.retryAfter) : null),
    ),
  };
}

/** Only known field names choose UI copy. Never display server detail/validation strings. */
export function validationMessages(problem: Problem) {
  return [
    ...new Set(
      Object.entries(problem.errors ?? {})
        .filter(([, values]) => values.length)
        .map(([key]) => {
          const name = key
            .replace(/^\$\./, '')
            .split('.')
            .at(-1)
            ?.replace(/\[\d+\]$/, '')
            .toLowerCase();
          const messages: Record<string, string> = {
            phonenumber: uiText.apiErrorCopy.invalidPhone,
            phone: uiText.apiErrorCopy.invalidPhone,
            username: uiText.apiErrorCopy.invalidUsername,
            code: uiText.apiErrorCopy.invalidCode,
            title: uiText.apiErrorCopy.invalidTitle,
            answertext: uiText.apiErrorCopy.invalidAnswer,
            file: uiText.apiErrorCopy.invalidFile,
            fileassetid: uiText.apiErrorCopy.invalidFile,
            dueatutc: uiText.apiErrorCopy.invalidDeadline,
          };
          return Object.hasOwn(messages, name ?? '')
            ? messages[name ?? '']
            : uiText.apiErrorCopy.invalidField;
        }),
    ),
  ];
}
