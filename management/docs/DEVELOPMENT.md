# توسعه و بررسی پنل

Node.js نسخه 22 یا جدیدتر و npm لازم‌اند. در نصب تازه `.env.example` را در `.env.local` کپی و کلید خصوصی تصادفی `SESSION_SECRET` را تنظیم کنید. فایل موجود را بازنویسی نکنید.

```powershell
npm ci
npm run dev
npm run typecheck
npm test
```

ورود محلی پیش‌فرض `http://127.0.0.1:3000/login` است؛ `APP_ORIGIN` باید با نشانی اجرا برابر باشد. برای پورت جدا، همان پورت را در `APP_ORIGIN` و `npm run dev -- --port 3111` تنظیم کنید. اجرای production محلی: `npm run build` و سپس `npm start`.

```powershell
$env:MAKAN_TEST_PORT='3110'
npx playwright test
# Docker روشن روی پورت 3101
$env:DOCKER_APP_URL='http://127.0.0.1:3101'
npx playwright test --config playwright.docker.config.ts
```

پس از build موفق و فقط وقتی کد برنامه تغییر نکرده است، برای تکرار آزمون‌های fixture می‌توانید متغیر `MAKAN_TEST_SKIP_BUILD=true` را در همان نشست تنظیم کنید. اجرای پیش‌فرض همیشه build تازه می‌سازد.

e2e با سرور مستقل fixture اجرا می‌شود؛ تست Docker به کانتینر روشن نیاز دارد. Chrome باید نصب باشد. آزمون داده‌های واقعی سرور با آزمون fixture یکسان نیست.

### ممیزی کیفیت پنل

`npm test` آزمون‌های واحد، قرارداد، MSW و کامپوننت را اجرا می‌کند. برای انتشار، بررسی‌های زیر را جداگانه اجرا کنید تا شکست هر مرحله در شواهد ثبت شود.

```bash
npm run typecheck
npm run lint
npm run test:coverage
npm run qa:coverage-gate
npm run test:e2e
npm run build
npm audit
```

`npm run test:a11y` مجموعهٔ هدفمند Axe و مقایسهٔ تصویری ورود را اجرا می‌کند. تصاویر مرجع روی Chrome در لینوکس ثبت شده‌اند. تغییر مرجع تصویری پس از بازبینی تغییر رابط انجام می‌شود. پوشش Vitest شامل سورس فعال `src` است و حد پذیرش خطوط و شاخه‌ها به‌ترتیب ۸۵٪ و ۸۰٪ است.

تست بار خواندنی محلی را با k6 روی نمونهٔ ایزولهٔ پنل اجرا کنید.

```bash
k6 run --summary-export=artifacts/qa/management/logs/k6-panel.json tests/performance/public-smoke.js
```

آدرس پیش‌فرض `http://127.0.0.1:3100` است. این آزمون مسیر ورود و سلامت را می‌سنجد. شواهد اتصال واقعی باید جداگانه از محیط Test و دادهٔ تمرینی تهیه شود.

آزمون اسکریپت استقرار با Nginx و TLS واقعی در محیط جدا؛ دستورات سیستم و Docker در تست شبیه‌سازی می‌شوند و Docker socket به آن داده نمی‌شود:

```powershell
docker build -t makan-management-deploy-tests tests/deployment
docker run --rm --network none --mount "type=bind,source=$($PWD.Path),target=/work,readonly" makan-management-deploy-tests
```

خروجی تست‌ها در `maintenance/generated` است و وارد Git یا بستهٔ سرور نمی‌شود. PDF راهنمای تصویری جاری در `public/guides/makan-owner-guide.pdf` قرار دارد و نسخه قابل تحویل آن در `output/pdf/MakanApp_Admin_Visual_User_Guide_FA.pdf` تولید می‌شود. تصاویر و خروجی میانی راهنمای جدید در `tmp/pdfs/owner-handbook` هستند. اسکن Tailwind به سورس فعال محدود است و مستندات، تست‌ها و قراردادهای تولیدشده را بررسی نمی‌کند.

تست‌های تصویری به‌صورت پیش‌فرض تصاویر موقت را در `maintenance/generated/redesign-screenshots` می‌نویسند. تصاویر قدیمی `docs/screenshots/redesign-20261030` منبع راهنمای کامل جدید نیستند.

سازنده و متن راهنمای تصویری فعلی مربوط به انتشار ۲۰ آبان و پیش از غیرفعال‌شدن Push و مجوز آموزشی کلاس شخصی است؛ اجرای کامل مجدد آن به تطبیق درس‌ها و سناریوهای عکس با این تغییرات نیاز دارد. برای بازسازی راهنمای آن نسخه، ابتدا پس از build یک سرور نمایشی ایزوله را در ترمینال جدا اجرا کنید. هیچ عکس یا داده‌ای از حساب واقعی دریافت نمی‌شود:

```powershell
node scripts/test-server.mjs --skip-build
```

سپس در ترمینال دوم:

```powershell
node scripts/capture-owner-handbook.mjs
node scripts/build-user-handbook.cjs
```

متن درس‌ها در `scripts/owner-handbook-content.cjs` است. سازنده، توضیح‌ها و فلش‌ها را داخل تصاویر قرار می‌دهد و چیدمان را قبل از تولید PDF کنترل می‌کند. خروجی باید با Poppler رندر و از نظر بصری بررسی شود؛ فایل نهایی در مسیر عمومی راهنمای داخل پنل نیز کپی می‌شود. پس از پایان، سرور نمایشی را ببندید.

برای تغییر قرارداد، snapshot را دریافت، اختلاف را مرور و سپس کد تولیدشده را بازسازی کنید:

```powershell
npm run api:update
npm run api:generate
npm run typecheck
npm test
```

نگاشت مجوزها از `contracts/platform-permissions.json` می‌آید. نقش مالک مجوز اضافی عملیات یا دسترسی به محتوای خصوصی ایجاد نمی‌کند.

گزارش جاری تطبیق با راهنمای Production `69cdbf6` و Swagger زنده در [INTEGRATION-69cdbf6.md](INTEGRATION-69cdbf6.md) است. نشانی آزموده‌شده همان HTTP معرفی‌شده است؛ عنوان Production در سند، اثبات HTTPS یا نسخهٔ مستقر سرور نیست.

گزارش تطبیق قبلی با راهنمای پنل `f7d0466` در [INTEGRATION-f7d0466.md](INTEGRATION-f7d0466.md) حفظ شده است. نسخهٔ `f7d0466` مسیر مدیریتی تازه ندارد؛ مرز خواندن آموزشی و مجوزهای مستقل پابرجاست.

گزارش قبلی تطبیق با راهنمای پنل `f8178a4` و قرارداد خطا در [INTEGRATION-f8178a4.md](INTEGRATION-f8178a4.md) است. خطای بدون پاسخ HTTP در ApiError.status مقدار null دارد؛ Retry-After صفر معتبر است. allowEmpty برای بدنه خالی فقط با قرارداد عملیات و allowAccepted فقط برای مرحله OTP انتخاب می‌شوند. سیاست انتشار در `src/lib/current-release.ts` بررسی دستی رسانه، metadata بودن سن و غیرفعال‌بودن subscription/quota enforcement را مشخص می‌کند. MediaApproved/MediaRejected روی actions به هر دو permission رسیدگی و enforce نیاز دارند؛ نگاشت پایه اقدام عادی تغییر نکرده است. قابلیت‌های Deferred و MFA منتشرنشده با permission یا وجود مدل باز نمی‌شوند.

```powershell
npx playwright test tests/e2e/release-f8178a4.spec.ts tests/e2e/release-ac9a239.spec.ts tests/e2e/release-6741767.spec.ts tests/e2e/release-484e448.spec.ts tests/e2e/release-e5bd3ea.spec.ts tests/e2e/release-6f8edf8.spec.ts tests/e2e/official-spaces-boundary.spec.ts
```

این آزمون‌ها از مجوزهای واقعی و مستقل IAM، کاربران/نشست، سازمان، آموزش، audit، رسیدگی، مالی، عملیات و اعلان‌ها در fixture استفاده می‌کنند؛ نگاشت عمومی `fixture.manage` جای آن‌ها را نمی‌گیرد. آزمون واحد `documented-permissions.test.ts` نیز نگاشت‌های صریح `x-platform-permissions` در snapshot جاری را با نگاشت پنل مقایسه می‌کند. [گزارش قبلی 6f8edf8](INTEGRATION-6f8edf8.md) برای پیگیری تاریخی نگه داشته شده است.

## آزمون زنده اتصال

پس از build، ابزار زیر یک نمونه موقت محلی پنل روی پورت 3112 اجرا می‌کند و آن را به بک‌اند تنظیم‌شده وصل می‌کند. هیچ توکن، شماره، کد ورود یا بدنه خصوصی در گزارش ذخیره نمی‌شود. مقدار متغیرها را فقط در نشست ترمینال وارد کنید و در فایل یا Git ننویسید:

```powershell
$env:MAKAN_LIVE_OWNER_PHONE='<شماره حساب مالک آزمایشی>'
$env:MAKAN_LIVE_OTP='<کد ورود معتبر محیط تست>'
# اختیاری: بررسی رد ورود حساب غیرمالک
$env:MAKAN_LIVE_NONOWNER_PHONE='<شماره حساب غیرمالک آزمایشی>'
node scripts/verify-live-integration.mjs
```

حالت پیش‌فرض، صفحه‌ها و APIهای خواندنی را بررسی می‌کند. آزمون تغییرات کتابخانه را فقط با `--library-lifecycle` و روی سرور تست `http://94.184.32.84:8090` اجرا کنید. این آزمون PDF راهنمای موجود را بارگذاری، یک منبع QA پنهان ایجاد و در پایان آن را بایگانی می‌کند. رکورد بایگانی‌شده برای پیگیری باقی می‌ماند؛ حذف منبع در قرارداد وجود ندارد. نتیجه در `maintenance/generated/integration-vnext/live-report.json` ذخیره می‌شود. نشست آزمایشی و سرویس موقت در پایان بسته می‌شوند.

تست مستقل کتابخانه: `npx playwright test tests/e2e/library.spec.ts`. گزارش HTML مجموعه مرورگر در `maintenance/generated/playwright-report/index.html` است. نتیجه این تست‌های fixture را با تأیید زنده عملیات واقعی یکی ندانید.

بررسی image مستقل Docker پس از تنظیم همان متغیرهای حساب آزمایشی:

```powershell
docker build -t makan-management:integration-vnext .
node scripts/verify-docker-integration.mjs
```

این ابزار فقط کانتینر موقت خودش را روی پورت 3113 ایجاد و در پایان حذف می‌کند؛ به volume نشست‌های نصب موجود وصل نمی‌شود و کلید نشست تصادفی آن در گزارش نوشته نمی‌شود. نتیجه در `maintenance/generated/integration-vnext/docker-report.json` ذخیره می‌شود.

ساخت بسته قابل ارسال از ریشه پروژه:

```powershell
npm run release:package -- --label=f8178a4
```

فقط فایل‌های مجاز اجرا بسته‌بندی می‌شوند و SHA256 و فهرست فایل‌ها کنار بسته قرار می‌گیرند. `node_modules`، `.next`، تاریخچه، گزارش‌ها، تست‌ها و env خصوصی وارد بسته نمی‌شوند.

برچسب انتشار اختیاری است و فقط حروف کوچک لاتین، رقم و خط تیره می‌پذیرد. بستهٔ نام‌دار همان روز با نسخه قبلی تداخل ندارد؛ manifest هر بسته کنار همان فایل نگه‌داری می‌شود.
