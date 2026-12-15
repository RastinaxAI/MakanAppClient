'use client';
import { useState } from 'react';
import { Copy, Check } from '@/components/ui/icons';
import { date, number } from '@/lib/formatting';
import { isRecord } from '@/lib/api/errors';
import { label, StatusBadge, EmptyState } from './states';
export const fieldLabels: Record<string, string> = {
  attachmentAllowed: 'اجازه پیوست طبق بررسی محتوا',
  reviewReference: 'مرجع بررسی رسانه',
  reviewedAtUtc: 'زمان تصمیم بررسی',
  enforcementEnabled: 'اعمال محدودیت تجاری طبق گزارش سرور',
  subject: 'موضوع',
  category: 'دسته‌بندی',
  ownerUserId: 'صاحب تیکت',
  assignedStaffUserId: 'کارشناس مسئول',
  authorType: 'فرستنده',
  body: 'متن پیام',
  ticketVersion: 'نسخه تیکت',
  fileAssetIds: 'شناسه پیوست‌ها',
  fileAssetId: 'شناسه فایل',
  schoolName: 'نام آموزشگاه',
  legalEntityName: 'نام شخصیت حقوقی',
  teachingHistory: 'سوابق تدریس',
  workSamples: 'نمونه کارها',
  degreeField: 'رشته تحصیلی',
  studentCapacity: 'ظرفیت فراگیر',
  teacherCapacity: 'ظرفیت معلم',
  applicantUserId: 'حساب متقاضی',
  applicantFeedback: 'بازخورد برای متقاضی',
  missingRequirements: 'موارد نیازمند تکمیل',
  submissionLimitation: 'محدودیت ارسال',
  proposedInitialManagerUserId: 'مدیر اولیه پیشنهادی',
  finalInitialManagerUserId: 'مدیر اولیه نهایی',
  initialManagerConfirmedAtUtc: 'زمان تأیید مدیر',
  initialManagerConfirmedByUserId: 'حساب تأییدکننده مدیر',
  applicationVersion: 'نسخه پرونده',
  commercialState: 'وضعیت تجاری',
  paymentState: 'وضعیت پرداخت',
  provisioningState: 'وضعیت راه‌اندازی',
  provisioningRequestId: 'درخواست راه‌اندازی',
  managerInvitationId: 'شناسه دعوت مدیر',
  managerInvitationExpiresAtUtc: 'زمان انقضای دعوت مدیر',
  schoolApplicationId: 'پرونده تأسیس',
  sourceOrderId: 'سفارش مبنا',
  requestedAtUtc: 'زمان درخواست',
  executionEnabled: 'اجرای حذف طبق گزارش سرور',
  scheduledExecutionAtUtc: 'زمان برنامه‌ریزی‌شده اجرا',
  policyVersion: 'نسخه سیاست',
  startedAtUtc: 'شروع پردازش',
  safeFailureCode: 'کد امن خطا',
  failureStep: 'مرحله خطا',
  step: 'مرحله',
  bio: 'معرفی کوتاه',
  purpose: 'هدف کلاس',
  rules: 'قواعد کلاس',
  suggestedCapacity: 'ظرفیت پیشنهادی',
  suggestedManagerUserId: 'مدیر پیشنهادی',
  suggestedTeacherUserId: 'معلم پیشنهادی',
  requesterUserId: 'درخواست‌کننده',
  finalManagerUserId: 'مدیر نهایی',
  submittedAtUtc: 'ارسال برای بررسی',
  submittedByUserId: 'شناسه ارسال‌کننده',
  decidedAtUtc: 'زمان تصمیم',
  decisionReason: 'دلیل تصمیم',
  classState: 'وضعیت آماده‌سازی کلاس',
  managerAccepted: 'مدیر پذیرفته است',
  groupState: 'وضعیت گروه',
  channelState: 'وضعیت کانال',
  sourceType: 'نوع منبع',
  publicationStatus: 'وضعیت انتشار',
  revision: 'بازبینی',
  currentVersion: 'نسخه جاری',
  publishedVersion: 'نسخه منتشرشده',
  safetyStatus: 'وضعیت ایمنی',
  processingStatus: 'وضعیت پردازش',
  processingFailureCode: 'کد خطای پردازش',
  fileReady: 'فایل آماده است',
  sourceReady: 'منبع آماده است',
  aiReady: 'منبع برای هوش مصنوعی آماده است',
  aiReadiness: 'وضعیت آمادگی هوش مصنوعی',
  aiUnavailableReason: 'دلیل در دسترس نبودن هوش مصنوعی',
  canUseForAi: 'اجازه استفاده از منبع برای هوش مصنوعی',
  file: 'فایل',
  originalFileName: 'نام فایل',
  contentType: 'نوع محتوا',
  sizeBytes: 'حجم به بایت',
  audience: 'مخاطب پلن',
  catalogVisible: 'نمایش در کاتالوگ',
  newPurchaseAvailable: 'فروش جدید فعال',
  renewalAvailable: 'تمدید فعال',
  priceToman: 'قیمت به تومان',
  explicitlyFree: 'تأیید صریح رایگان بودن',
  calendar: 'تقویم دوره',
  saleTermsReference: 'مرجع شرایط فروش',
  warningPercent: 'آستانه هشدار (درصد)',
  criticalWarningPercent: 'آستانه هشدار بحرانی (درصد)',
  ownerType: 'نوع صاحب قرارداد',
  ownerId: 'شناسه صاحب قرارداد',
  state: 'وضعیت قرارداد',
  migrationStatus: 'وضعیت انتقال قرارداد',
  commercialControlEnabled: 'وضعیت گزارش‌شده کنترل تجاری',
  commercialEnforcementFromUtc: 'آغاز اعمال کنترل تجاری',
  hasVerifiedCommercialContract: 'قرارداد تجاری معتبر دارد',
  legacySubscriptionId: 'شناسه اشتراک قبلی',
  periodStartsAtUtc: 'شروع دوره',
  periodEndsAtUtc: 'پایان دوره',
  graceEndsAtUtc: 'پایان مهلت',
  planDisplayName: 'نام پلن',
  monthlyPriceToman: 'قیمت ماهانه به تومان',
  renewalPriceToman: 'قیمت تمدید به تومان',
  displayCurrency: 'واحد نمایش قیمت',
  autoRenew: 'تمدید خودکار',
  renewalMode: 'روش تمدید',
  hasPendingPayment: 'پرداخت در انتظار دارد',
  renewalPlanVersionId: 'نسخه پلن تمدید',
  scheduledPlanVersionId: 'نسخه پلن دوره بعد',
  billingAnchorUtc: 'مبدأ دوره قرارداد',
  billingPeriodIndex: 'شماره دوره قرارداد',
  missingFields: 'اطلاعات نیازمند تکمیل',
  canPublish: 'آماده انتشار',
  before: 'قبل از تغییر',
  after: 'بعد از تغییر',
  consumed: 'مصرف‌شده',
  reserved: 'رزروشده',
  remaining: 'باقی‌مانده',
  kind: 'نوع',
  unit: 'واحد',
  isUsageAvailable: 'مصرف قابل دریافت است',
  isUnlimited: 'نامحدود',
  warningLevel: 'سطح هشدار',
  startDate: 'تاریخ شروع',
  endDate: 'تاریخ پایان',
  verifiedBirthDate: 'تاریخ تولد بررسی‌شده',
  classification: 'رده سن ارتباطی',
  verificationStatus: 'وضعیت بررسی',
  startUtc: 'شروع جلسه',
  endUtc: 'پایان جلسه',
  timeZoneId: 'منطقه زمانی',
  effectiveFrom: 'شروع اعتبار الگو',
  effectiveUntil: 'پایان اعتبار الگو',
  applyFromDate: 'اعمال از تاریخ',
  durationMinutes: 'مدت جلسه (دقیقه)',
  localStartTime: 'زمان محلی شروع',
  localDayOfWeek: 'روز هفته',
  finalStatus: 'وضعیت نهایی ثبت‌نام',
  correctionReason: 'دلیل اصلاح حضور',
  entries: 'ردیف‌های حضور',
  managers: 'مدیران',
  memberships: 'عضویت‌ها',
  administrativeHistory: 'سوابق مدیریتی',
  teachers: 'معلمان',
  revisions: 'اصلاحات حضور',
  id: 'شناسه',
  name: 'نام',
  displayName: 'نام نمایشی',
  title: 'عنوان',
  status: 'وضعیت',
  createdAtUtc: 'تاریخ ایجاد',
  updatedAtUtc: 'آخرین تغییر',
  firstName: 'نام',
  lastName: 'نام خانوادگی',
  organizationId: 'شناسه سازمان',
  userId: 'شناسه حساب کاربری',
  personId: 'شناسه شخص',
  organizationPersonId: 'شناسه پرونده سازمانی',
  membershipId: 'شناسه عضویت',
  enrollmentId: 'شناسه ثبت‌نام',
  classId: 'شناسه کلاس',
  academicPeriodId: 'شناسه دوره',
  courseId: 'شناسه درس',
  activeClassCount: 'کلاس فعال',
  enrolledLearnerCount: 'فراگیر ثبت‌نام‌شده',
  teacherCount: 'تعداد معلم',
  activeMemberCount: 'عضو فعال',
  activeManagerCount: 'مدیر فعال',
  totalCount: 'تعداد کل',
  activeCount: 'تعداد فعال',
  totalCapacity: 'ظرفیت کل',
  scheduled: 'برنامه‌ریزی‌شده',
  completed: 'تکمیل‌شده',
  cancelled: 'لغوشده',
  total: 'مجموع',
  present: 'حاضر',
  absent: 'غایب',
  late: 'با تأخیر',
  excused: 'موجه',
  totalRecords: 'تعداد رکورد',
  totalAssignments: 'کل تکالیف',
  publishedAssignments: 'تکالیف منتشرشده',
  totalExams: 'کل آزمون‌ها',
  publishedExams: 'آزمون‌های منتشرشده',
  pendingCount: 'در انتظار',
  processingCount: 'در حال پردازش',
  deferredCount: 'به تعویق افتاده',
  failedCount: 'ناموفق',
  oldestQueuedAgeSeconds: 'عمر قدیمی‌ترین مورد در صف (ثانیه)',
  pushProviderAvailability: 'وضعیت سرویس Push',
  smsProviderAvailability: 'وضعیت سرویس پیامک',
  recentFailures: 'خطاهای اخیر',
  counts: 'تعداد پردازش‌ها',
  oldestPendingAtUtc: 'قدیمی‌ترین مورد در انتظار',
  oldestPendingAgeSeconds: 'عمر قدیمی‌ترین مورد در انتظار (ثانیه)',
  queues: 'جزئیات صف‌ها',
  jobType: 'نوع پردازش',
  deliveryAttemptId: 'شناسه تلاش ارسال',
  attemptCount: 'تعداد تلاش‌های ارسال',
  failureReason: 'دلیل خطای ارسال',
  lastAttemptAtUtc: 'زمان آخرین تلاش',
  nextAttemptAtUtc: 'زمان تلاش بعدی',
  channel: 'روش ارسال',
  dependencies: 'وابستگی‌ها',
  notifications: 'اعلان‌ها',
  jobs: 'پردازش‌ها',
  observedAtUtc: 'زمان مشاهده',
  aiIntegrationStatus: 'وضعیت اتصال هوش مصنوعی',
  activeMembershipCount: 'عضویت فعال',
  activeSubscriptionCount: 'اشتراک فعال',
  pendingInvitationCount: 'دعوت در انتظار',
  pendingProvisioningCount: 'درخواست ایجاد در انتظار',
  lastMembershipCreatedAtUtc: 'آخرین ایجاد عضویت',
  lastClassCreatedAtUtc: 'آخرین ایجاد کلاس',
  lastAdministrativeActionAtUtc: 'آخرین اقدام مدیریتی',
  guardianUserId: 'شناسه حساب سرپرست',
  learnerOrganizationPersonId: 'شناسه پرونده فراگیر',
  validFromUtc: 'شروع اعتبار',
  endedAtUtc: 'تاریخ پایان',
  capacity: 'ظرفیت',
  courseTitle: 'درس',
  academicPeriodTitle: 'دوره آموزشی',
  isAccountLinked: 'حساب متصل است',
  canEditNames: 'امکان ویرایش نام',
  phoneNumber: 'شماره همراه',
  maskedPhone: 'شماره همراه',
  username: 'نام کاربری',
  mobileVerified: 'شماره تأییدشده',
  accountStatus: 'وضعیت حساب',
  suspendedAtUtc: 'تاریخ تعلیق',
  startsAtUtc: 'شروع',
  endsAtUtc: 'پایان',
  startAtUtc: 'شروع',
  endAtUtc: 'پایان',
  amount: 'مبلغ',
  currency: 'واحد پول',
  orderId: 'شناسه سفارش',
  planVersionId: 'شناسه نسخه پلن',
  purchaserUserId: 'شناسه خریدار',
  paidAtUtc: 'زمان پرداخت',
  provider: 'درگاه ثبت‌شده',
  fulfillmentState: 'وضعیت اجرای سفارش',
  paymentId: 'شناسه پرداخت',
  paymentAttemptId: 'شناسه تلاش پرداخت',
  maskedProviderReference: 'مرجع پیگیری درگاه (پوشیده)',
  maskedSettlementReference: 'مرجع تسویه (پوشیده)',
  callbackReceivedAtUtc: 'زمان دریافت بازگشت از درگاه',
  providerPaidAtUtc: 'زمان پرداخت اعلام‌شده درگاه',
  verifiedAtUtc: 'زمان تأیید پرداخت',
  completedAtUtc: 'زمان تکمیل',
  cancelledAtUtc: 'زمان لغو',
  paymentAttempts: 'تلاش‌های پرداخت',
  payment: 'اطلاعات پرداخت',
  code: 'کد',
  key: 'کلید',
  value: 'مقدار',
  limit: 'سقف',
  currentUsage: 'مصرف فعلی',
  isOverQuota: 'عبور از سهمیه',
  usage: 'مصرف',
  planCode: 'کد پلن',
  planName: 'نام پلن',
  subscriptionId: 'شناسه اشتراک',
  versionNumber: 'شماره نسخه',
  version: 'نسخه',
  rowVersion: 'نسخه پرونده',
  personRowVersion: 'نسخه شخص',
  reason: 'دلیل',
  internalNote: 'یادداشت داخلی',
  action: 'اقدام',
  occurredAtUtc: 'زمان رویداد',
  result: 'نتیجه',
  targetType: 'نوع منبع',
  targetId: 'شناسه منبع',
  beforeSummary: 'خلاصه پیش از اقدام',
  afterSummary: 'خلاصه پس از اقدام',
  correlationId: 'شناسه پیگیری',
  actorUserId: 'شناسه عامل',
  actorPersonId: 'شناسه شخص عامل',
  actorSessionId: 'شناسه نشست عامل',
  sessionId: 'شناسه نشست',
  lastActivityAtUtc: 'آخرین فعالیت نشست',
  expiresAtUtc: 'انقضا',
  isActive: 'فعال است',
  revokedAtUtc: 'ابطال',
  deviceName: 'دستگاه',
  isCurrent: 'نشست جاری',
  activeRoles: 'نقش‌های فعال',
  role: 'نقش',
  roleKey: 'کلید نقش',
  roleId: 'شناسه نقش',
  roleDisplayName: 'عنوان نقش',
  grantedAtUtc: 'زمان انتساب',
  grantedByUserId: 'عامل انتساب',
  endedByUserId: 'عامل پایان',
  assignmentId: 'شناسه انتساب',
  classTitle: 'عنوان کلاس',
  priority: 'اولویت',
  source: 'منبع',
  caseId: 'شناسه پرونده',
  conversationId: 'شناسه گفتگو',
  type: 'نوع',
  scope: 'محدوده',
  visibility: 'نمایانی',
  moderationCaseCount: 'تعداد پرونده رسیدگی',
  assignedReviewerUserId: 'بررسی‌کننده',
  reviewStartedAtUtc: 'شروع بررسی',
  resolvedAtUtc: 'زمان رسیدگی',
  dismissedAtUtc: 'زمان رد',
  contentSnapshot: 'شاهد محتوایی مجاز پرونده',
  description: 'توضیحات',
  messageKind: 'نوع پیام',
  messageId: 'شناسه پیام',
  reportedUserId: 'حساب گزارش‌شده',
  reporterUserId: 'گزارش‌دهنده',
  reportId: 'شناسه گزارش',
  incidentId: 'شناسه رخداد',
  decision: 'تصمیم',
  riskLevel: 'سطح ریسک',
  policyCodes: 'کد سیاست',
  text: 'متن مجاز در محدوده پرونده',
  sentAtUtc: 'زمان ارسال',
  senderUserId: 'شناسه فرستنده',
  sequence: 'ترتیب',
  organizationName: 'نام سازمان',
  clientOperationId: 'شناسه عملیات',
  failureCode: 'کد خطا',
  replayed: 'پاسخ تکرار همان عملیات',
  organization: 'سازمان',
  teacherAssignmentId: 'شناسه انتساب معلم',
  activeTeacherCount: 'معلم فعال',
  activeLearnerCount: 'فراگیر فعال',
  enrolledAtUtc: 'تاریخ ثبت‌نام',
  assignedAtUtc: 'تاریخ انتساب',
  publishedAtUtc: 'زمان انتشار',
  currentTitle: 'عنوان جاری',
  currentVersionNumber: 'شماره نسخه جاری',
  currentMaxScore: 'نمره کل',
  priceAmount: 'مبلغ',
  entitlements: 'امکانات پلن',
  quotas: 'سهمیه‌ها',
  enabled: 'فعال',
  subscriptionCount: 'تعداد اشتراک',
  versionsTruncated: 'فهرست نسخه‌ها محدود شده',
  totalAsGuardian: 'روابط سرپرستی',
  totalAsLearner: 'روابط فراگیر',
  dataAsOfUtc: 'زمان داده گزارش',
  operationalCounts: 'شمارش عملیاتی',
  upcomingSessions: 'جلسات آینده',
  attendancePending: 'حضور ثبت‌نشده',
  assignmentGradingQueue: 'صف ارزیابی تکلیف',
  examGradingQueue: 'صف تصحیح آزمون',
  onboarding: 'وضعیت راه‌اندازی',
  meetingUrl: 'پیوند جلسه',
  sessionTitle: 'عنوان جلسه',
  attendanceStatus: 'وضعیت حضور',
  learnerDisplayName: 'نام فراگیر',
  teacherDisplayName: 'نام معلم',
  sessionCount: 'تعداد جلسات',
  attendanceCount: 'تعداد حضور',
  learnerCount: 'تعداد فراگیر',
  classCount: 'تعداد کلاس',
  assessmentCount: 'تعداد ارزیابی',
  averageScore: 'میانگین نمره',
  count: 'تعداد',
  available: 'در دسترس',
  health: 'سلامت',
  component: 'بخش',
  detail: 'توضیح',
};
export function IdCopy({ value }: { value: string | null | undefined }) {
  const [copied, setCopied] = useState(false);
  if (!value) return <>—</>;
  return (
    <span className="id-copy" dir="ltr">
      <span>{value}</span>
      <button
        aria-label="کپی شناسه"
        onClick={() =>
          void navigator.clipboard.writeText(value).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          })
        }
      >
        {copied ? <Check size={13} /> : <Copy size={13} />}
      </button>
    </span>
  );
}
export function Value({ value, name = '' }: { value: unknown; name?: string }) {
  if (value == null) return <span className="text-muted">—</span>;
  if (typeof value === 'boolean') return <span>{value ? 'بله' : 'خیر'}</span>;
  if (typeof value === 'number') return <>{number(value)}</>;
  if (typeof value === 'string') {
    if (
      ['maskedProviderReference', 'maskedSettlementReference'].includes(
        name.split('.').pop() ?? name,
      )
    )
      return (
        <bdi dir="ltr" style={{ overflowWrap: 'anywhere' }}>
          {value || '—'}
        </bdi>
      );
    if (['phoneNumber', 'maskedPhone'].includes(name.split('.').pop() ?? name))
      return (
        <bdi dir="ltr" style={{ whiteSpace: 'nowrap' }}>
          {value || '—'}
        </bdi>
      );
    if (
      /(?:AtUtc|FromUtc|ToUtc|UntilUtc|startUtc|endUtc|deadlineUtc|startDate|endDate)$/.test(name)
    )
      return <>{date(value, true)}</>;
    if (
      /^(?:status|accountStatus|role|activeRole|type|scope|visibility|fulfillmentState|aiIntegrationStatus|aiReadiness|pushProviderAvailability|smsProviderAvailability)$/.test(
        name.split('.').pop() ?? name,
      )
    )
      return <StatusBadge value={value} />;
    if (/Id$/.test(name) || name === 'id') return <IdCopy value={value} />;
    return <span style={{ whiteSpace: 'pre-wrap' }}>{label(value)}</span>;
  }
  if (Array.isArray(value)) {
    if (!value.length) return <span className="text-muted">موردی ثبت نشده است</span>;
    return (
      <div>
        {value.map((v, i) =>
          isRecord(v) ? (
            <div className="nested-block" key={i}>
              <DataView value={v} />
            </div>
          ) : (
            <span className="badge badge-neutral me-1 mb-1" key={i}>
              {String(v)}
            </span>
          ),
        )}
      </div>
    );
  }
  if (isRecord(value)) return <DataView value={value} />;
  return <>—</>;
}
export function DataView({
  value,
  fields,
  hide = [],
}: {
  value: unknown;
  fields?: string[];
  hide?: string[];
}) {
  if (!isRecord(value)) return <EmptyState title="اطلاعاتی ثبت نشده است" />;
  const entries = Object.entries(value).filter(
    ([key]) =>
      (!fields || fields.includes(key)) &&
      !hide.includes(key) &&
      !['accessToken', 'refreshToken', 'setupUri', 'recoveryCodes'].includes(key),
  );
  const technical = entries.filter(([key]) => /(?:^id$|Id$|^version$|RowVersion$)/.test(key));
  const primary = entries.filter((entry) => !technical.includes(entry));
  const grid = (items: typeof entries) => (
    <div className="view-grid">
      {items.map(([key, v]) => (
        <div
          key={key}
          className={`view-field ${typeof v === 'object' && v !== null ? 'wide' : ''}`}
        >
          <span>{fieldLabels[key] ?? label(key)}</span>
          <Value value={v} name={key} />
        </div>
      ))}
    </div>
  );
  return (
    <>
      {grid(primary)}
      {technical.length > 0 && (
        <details className="technical-details">
          <summary>شناسه‌ها و اطلاعات پیگیری</summary>
          {grid(technical)}
        </details>
      )}
    </>
  );
}
export function Panel({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {action}
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}
