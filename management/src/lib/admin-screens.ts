export const extendedAdminTitles: Record<string, string> = {
  'school-applications': 'درخواست‌های آموزشگاه',
  'personal-class-requests': 'درخواست‌های کلاس مستقل',
  users: 'کاربران',
  education: 'آموزش',
  privacy: 'درخواست‌های حذف حساب',
  operations: 'عملیات سامانه',
  account: 'حساب و امنیت',
  'personal-classes': 'کلاس‌های شخصی',
  terms: 'شرایط استفاده و حریم خصوصی',
};
export const adminScreens = [
  {
    id: 'ADM-01',
    section: '',
    title: 'مدیریت پلتفرم ماکان',
    description: 'دسترسی کارکنان پلتفرم',
    nodes: ['6:56719', '6:56850', '6:56981'],
  },
  {
    id: 'ADM-02',
    section: 'requests',
    title: 'صف درخواست‌های پلتفرم',
    description: 'نمای کارشناس · بررسی درخواست‌ها',
    nodes: ['6:57037', '6:57161', '6:57285'],
  },
  {
    id: 'ADM-03',
    section: 'school-applications',
    detail: true,
    title: 'بررسی درخواست آموزشگاه',
    description: 'پرونده و مدارک درخواست',
    nodes: ['6:57332', '6:57440', '6:57548'],
  },
  {
    id: 'ADM-04',
    section: 'personal-class-requests',
    detail: true,
    title: 'بررسی درخواست کلاس مستقل',
    description: 'بررسی تشکیل و مسئولیت کلاس',
    nodes: ['6:57581', '6:57693', '6:57805'],
  },
  {
    id: 'ADM-05',
    section: 'messaging',
    title: 'سلامت فضاهای رسمی',
    description: 'اطلاعات مجاز فضاهای رسمی',
    nodes: ['6:57842', '6:57966', '6:58090'],
  },
  {
    id: 'ADM-06',
    section: 'payment-provider',
    title: 'ارائه‌دهندهٔ پرداخت',
    description: 'وضعیت گزارش‌شده و حدود دسترسی',
    nodes: ['6:58137', '6:58245', '6:58353'],
  },
  {
    id: 'ADM-07',
    section: 'commerce',
    title: 'محصولات و نسخه‌های پلن',
    description: 'نسخه‌های منتشرشده و پیش‌نویس',
    nodes: ['6:58385', '6:58502', '6:58619'],
  },
  {
    id: 'ADM-08',
    section: 'finance',
    title: 'عملیات پرداخت و ارائه خدمت',
    description: 'سفارش‌ها و وضعیت فعال‌سازی',
    nodes: ['6:58659', '6:58776', '6:58893'],
  },
  {
    id: 'ADM-09',
    section: 'moderation',
    title: 'گزارش‌های تخلف',
    description: 'پرونده‌های رسیدگی و بررسی رسانه',
    nodes: ['6:58933', '6:59050', '6:59167'],
  },
  {
    id: 'ADM-10',
    section: 'audit',
    title: 'حسابرسی و سوابق تغییر',
    description: 'ردیابی اقدام‌های مدیریتی',
    nodes: ['6:59207', '6:59324', '6:59441'],
  },
  {
    id: 'ADM-11',
    section: 'roles',
    title: 'کارکنان و اختیارات پلتفرم',
    description: 'نقش عملیاتی با حوزهٔ مشخص',
    nodes: ['6:59481', '6:59598', '6:59715'],
  },
  {
    id: 'ADM-12',
    section: 'organizations',
    detail: true,
    title: 'پروندهٔ عملیاتی آموزشگاه',
    description: 'حساب عملیاتی و سابقهٔ درخواست',
    nodes: ['6:59755', '6:59872', '6:59989'],
  },
  {
    id: 'ADM-13',
    section: 'library',
    title: 'کتابخانهٔ منابع مرکزی',
    description: 'منابع و نسخه‌های مجاز کتابخانه',
    nodes: ['6:60031', '6:60148', '6:60265'],
  },
  {
    id: 'ADM-14',
    section: 'support',
    title: 'تیکت‌های پشتیبانی پلتفرم',
    description: 'تیکت‌ها و پاسخ‌های ثبت‌شده',
    nodes: ['6:60305', '6:60422', '6:60539'],
  },
  {
    id: 'ADM-15',
    section: 'organizations',
    title: 'آموزشگاه‌ها و کلاس‌های مستقل',
    toolbarTitle: 'مدیریت مستقل پلتفرم',
    description: 'فهرست و وضعیت فعالیت',
    nodes: ['6:60579', '6:60694', '6:60809'],
  },
] as const;

export function adminScreen(path: string) {
  const [, , rawSection = '', record] = path.split('/');
  const section =
    !record && ['school-applications', 'personal-class-requests'].includes(rawSection)
      ? 'requests'
      : rawSection;
  return (
    adminScreens.find((screen) => screen.section === section && 'detail' in screen === !!record) ??
    adminScreens.find((screen) => screen.section === section && !('detail' in screen))
  );
}

export const adminListEndpoints: Record<string, readonly string[]> = {
  '/admin/requests': ['/api/admin/v1/school-applications', '/api/admin/v1/personal-class-requests'],
  '/admin/school-applications': ['/api/admin/v1/school-applications'],
  '/admin/personal-class-requests': ['/api/admin/v1/personal-class-requests'],
  '/admin/personal-classes': [
    '/api/admin/v1/personal-class-requests',
    '/api/admin/v1/personal-classes/00000000-0000-0000-0000-000000000001/academic-permissions',
  ],
  '/admin/organizations': ['/api/admin/v1/organizations'],
  '/admin/users': ['/api/admin/v1/users'],
  '/admin/education': ['classes', 'teachers', 'enrollments', 'assignments', 'exams'].map(
    (part) => '/api/admin/v1/education/' + part,
  ),
  '/admin/library': ['/api/admin/v1/library/sources'],
  '/admin/commerce': [
    '/api/admin/v1/commerce/plans',
    '/api/admin/v1/commerce/subscriptions',
    '/api/admin/v1/provisioning',
  ],
  '/admin/finance': ['/api/admin/v1/finance/orders'],
  '/admin/moderation': ['/api/admin/v1/moderation/cases'],
  '/admin/support': ['/api/admin/v1/support/tickets'],
  '/admin/privacy': ['/api/admin/v1/privacy/deletion-requests'],
  '/admin/audit': ['/api/admin/v1/audit-logs'],
  '/admin/roles': ['/api/admin/v1/roles', '/api/admin/v1/role-assignments'],
};

const localKeys = ['from', 'returnFocus', 'returnScroll', 'restoreFocus', 'restoreScroll'];
export function cleanListUrl(path: string, search: string) {
  const query = new URLSearchParams(search);
  localKeys.forEach((key) => query.delete(key));
  return path + (query.size ? '?' + query : '');
}
export function safeListReturn(value: string | null, can: (path: string) => boolean) {
  if (!value || !value.startsWith('/admin/') || /[\\#\u0000-\u001f]/.test(value)) return null;
  const [path, search = ''] = value.split('?');
  if (!adminListEndpoints[path]?.some((endpoint) => can(endpoint))) return null;
  return cleanListUrl(path, search);
}
export function recordHref(href: string, listUrl: string, id: string, scroll?: number) {
  const [path, search = ''] = href.split('?');
  const query = new URLSearchParams(search);
  query.set('from', listUrl);
  query.set('returnFocus', id);
  if (scroll !== undefined) query.set('returnScroll', String(Math.max(0, Math.round(scroll))));
  return path + '?' + query;
}
