# تحویل فنی کیفیت و معماری ماکان

> آخرین اصلاح متمرکز: [V10.2، ۱۹ نوامبر ۲۰۲۶](#v102-assistant-service). نتایج بخش‌های قدیمی زیر مربوط به همان تاریخ خودشان‌اند؛ گزارش جاری اجرا در `../PROGRESS.md` است.

> این گزارش مربوط به مرحلهٔ معماری پیش از اصلاح نهایی ظاهر است. گزارش جاری طراحی و نتایج۲۰تست مرورگر در [VISUAL_MATCH](VISUAL_MATCH.md) و [VISUAL_RESULTS](VISUAL_RESULTS.json) است. نتیجهٔ نصب تمیز زیر مربوط به همان مرحلهٔ قبلی است و در اصلاح بصری دوباره اجرا نشده است.

تاریخ:۲۹ اکتبر۲۰۲۶. دامنهٔ تغییر: `Makan Application/web` و یک workflow در `.github/workflows/makan-client-quality.yml`. نتیجه:۱۶۴ تست واحد و۱۴ تست مرورگر موفق، صفر شکست/skip/flaky؛ format، lint، typecheck، generated و build موفق. نصب و ساخت کپی تمیز نیز موفق شد. شواهد در `FINAL_RESULTS.json` است؛ محصول، نمونه و بررسی واقعی جدا گزارش می‌شوند.

## ۱. مبنا و حفظ کار قبلی

پروژهٔ فعال Next.js16.4.2/React19.3.1/TypeScript5.9.3 با App Router و npm lockv3 است. Node24.19.0 در بررسی‌های این مرحله استفاده شد. root AGENTS و راهنمای Next نصب‌شده بررسی شدند. Git ریشه از قبل تغییرات فراوان Vite و وابستگی‌ها داشت و `web` در آن untracked بود؛ reset، commit یا push انجام نشد. Vite تاریخی ریشه، پنل جداگانهٔ مالک و سرویس Docker کاربر تغییر/متوقف نشدند. baseline:۱۴۷ تست در۲۵ فایل، typecheck و build و یک تست مهمان موفق؛ lint موجود نبود و۸ declaration بلااستفاده شناسایی شد.

سورس backend و Expo موجود نبود. دو فایل جدید PDF/ZIP مرجع طراحی نسخهٔ۲ هستند؛ SHA و شمار۱۳۰صفحه ثبت شد. Swagger فقط قرارداد خواندنی ارائه کرد:۲۹۱ مسیر با مسیرهای snapshot برابر؛ تطبیق همهٔ DTOها یا صحت اجرای سرویس از آن نتیجه گرفته نمی‌شود.

## ۲. تغییرات واقعی

- منبع واحد route/role/navigation؛ چهار مقصد و guard مسیر catch-all. URL ناشناخته دیگر تصادفاً جزئیات/منابع صفحهٔ دیگری را نمایش نمی‌دهد.
- تفکیک inbox از conversation، مخاطب از تنظیمات privacy/blocked، نویسندگی آزمون از تلاش دانشجو و منطق خالص تکلیف از رندر. مرز UI عمومی/lib با feature و چرخهٔ import با lint بررسی می‌شود.
- S09→S17→S10 با حفظ متن، قفل ارسال هم‌زمان، نسخهٔ معتبر، reconciliation و receipt تأییدشده؛ مسیرهای مستقل ایجاد/ویرایش/بازبینی درس.
- رفع از دست رفتن فرم در visibility revalidation همان نشست؛ تغییر واقعی حساب/زمینه همچنان دادهٔ قبلی را کنار می‌گذارد. محافظ خروج فرم درس/پروفایل و draft محدوده‌دار تکلیف اضافه شد.
- رفع version کهنهٔ انتشار درس: لغو درخواست قبلی و نوشتن پاسخ معتبر ویرایش در cache پیش از بازبینی. پاسخ200 با HTML/JSON خراب اکنون خطای قرارداد است، موفقیت خالی نیست.
- پوستهٔv2: رنگ‌های نرم، sidebar دسکتاپ، داک پایین تبلت و موبایل، nav22 و hit target مستقل؛ حالت متمرکز فرم/چت با footer مستقل. تم از تنظیمات حساب باقی است.
- tokens، prototype مستقل و نگاشت۱۳۰صفحه از source مشخص تولید و drift آنها در check رد می‌شود. registry تکراری حذف شد؛ SDK فقط۱۵۹ عملیات/۳۰۵ schema کلاینت را دارد.
- تست مرورگر کاملاً loopback، خطای تزریقی و reset مستقل هر آزمون؛ هیچ پیام، پرداخت یا تغییر پروفایل روی سرور واقعی ایجاد نشد. CI و clean-checkout gate اضافه شدند.

## ۳. معماری و منابع معتبر

شرح مرزها در `ARCHITECTURE.md` است. منابع: `src/config/navigation.ts`، `contracts/client-surface.json` و `openapi.json`، `design/tokens.json`، `design/screens.json` و `design/implementation-map.json`. generatedها دستی تغییر نمی‌کنند. React Query موجود حفظ شد؛ framework/Router یا dependency تازهٔ تست اضافه نشد. package بلااستفادهٔ react-table و dependency داخلی آن حذف شدند.

## ۴. پوشش تست

baseline واحد۱۴۷ → مجموعهٔ نهایی۱۶۴ در۳۱فایل:۱۷ تست تازه برای route، receipt/context، draft، پاسخ ناسالم API، منع backend خارجی fixture و یکپارچگی مرجع طراحی؛ آزمون‌های قبلی auth/نشست/هم‌زمانی/BFF فایل/تقویم/حریم خصوصی/queue حفظ شدند.

۱۴ سناریوی مرورگر: سطح مهمان و نبود مالک؛ رندر همهٔ۱۳۰شناسه در سه mode و اعتبار مقصد؛ درس ایجاد/ویرایش/انتشار و منع draft برای دانشجو؛ ذخیره/خطای finalize/receipt آزمون؛ پیام دو حساب و بالا آمدن inbox گیرنده؛ دو سناریوی منع چت خصوصی برای Parent و Manager نامرتبط؛ خطای save پروفایل و حفظ input پس از visibility/تم؛ ناوبری۹عرض، footer چت تبلت، Escape/focus و تغییر workspace؛ سه سناریوی پاسخ/بازبینی/رسید، deep-link رسید کاذب و حفظ draft/لغو خروج.

پیام‌رسان fixture مسیر دریافت/refresh فهرست را تست می‌کند؛ این اجرا اثبات اتصال SignalR واقعی یا تضمین تحویل نیست. منع چت خصوصی و حذف یادداشت ارزیاب در fixture/BFF تست می‌شوند و اثبات امنیت backend واقعی نیستند. دوربین، صفحه‌کلید فیزیکی، دستگاه واقعی، همهٔ فایل‌ها و نقش چندفرزند در این مرحله پوشش یکپارچه ندارند.

۱۳ فایل آزمون تاریخی متصل به سرور در `tests/evidence/legacy-live/*.source` با SHA و assertion اصلی محفوظ‌اند؛ این مرحله به علت منع نوشتن روی سرویس واقعی اجرا نشدند. فایل مهمان قدیمی نیز به‌عنوان duplicate در همین evidence نگه داشته شد. تست فعال skip/only ندارد؛ موارد تاریخی را تست موفق یا تست skipشدهٔ همین run حساب نمی‌کنیم.

## ۵. فرمان‌ها و نتایج

| فرمان واقعی | نتیجه و شاهد |
| --- | --- |
| `npm test` مبنا |۱۴۷ موفق، صفر ناموفق،۲۵فایل |
| `npm run typecheck` و `npm run build` مبنا |موفق |
| تست مهمان مبنا |۱موفق |
| `npm run design:build` |HTML مستقل۱۳۰صفحه، tokens CSS و SCREEN_COVERAGE تولید شد |
| `npm run quality` |موفق؛۱۶۴واحد در۳۱فایل و۱۴مرورگر؛ صفر ناموفق/ردشده؛ مرورگر حدود۶۴ثانیه |
| `npm run repro:check` |موفق؛ `npm ci --no-audit --no-fund --prefer-offline`، generated:check، lint، unit۱۶۴ و build همگی exit0؛ بدون env/node_modules/.next قبلی |
| `npx playwright install chromium` با Node24 |موفق؛ مرورگر مدیریت‌شده، بدون مسیر شخصی در config |
| خواندن GET OpenAPI |۲۹۱مسیر؛ بدون نوشتن دادهٔ حساب |

روند اصلاح خطاهای توسعه هم پنهان نشده است: اولین lint تنظیم incremental نامعتبر داشت و اصلاح شد؛ build دو import قدیمی login را گرفت و حذف شدند؛ نصب مرورگر با Node26 ناقص ماند و با Node24 تکمیل شد. اولین run کاربردی مرورگر۱۰موفق/۳ناموفق داشت؛ DTO نسخهٔ fixture، selector تکراری preview/bubble و reset fixture اصلاح شدند. run بعد۱۱موفق/۲ناموفق: cache انتشار درس و تداخل alert با announcer خود Next؛ سپس run هدفمند۶موفق شد. run کامل بعد۱۳موفق/۱ناموفق، selector alert پروفایل با announcer هم‌نام بود؛ selector به alert محتوای main محدود شد، assertion خطا حفظ شد. اولین clean-checkout نصب موفق اما فایل مستند تولیدی را کپی نکرده بود؛ allowlist اصلاح و از staging تازه دوباره اجرا شد. جزئیات اجراهای اولیه در `test-attempts` محفوظ است.

## ۶. پاک‌سازی قابل بازبینی

`file-cleanup.json`: حذف registry تکراری `client-contract.json` با SHA برابر canonical؛ import و مولد اصلاح شدند. حذف DataTable بی‌مصرف پس از اسکن import/dynamic/script و حذف dependency react-table و table-core. ابزار fixture تک‌فایلی قدیمی، ابزارهای audit زنده و تولید PDF تاریخ‌دار به `retired-tools/*.source` منتقل شدند تا نسخهٔ فعلی یا گزارش تاریخی را بازنویسی نکنند. README/DESIGN/PLAN قبلی به‌عنوان سابقه حفظ و فایل مرجع فعلی با نام اصلی بازنویسی شد. manifest آزمون‌های منتقل‌شده جداست.

`css-cleanup.json`:۵۳۸ selector بدون ارجاع در گذر اول و۲۶ selector مرتبط با DataTable در گذر بعد کنار گذاشته شدند. کلاس‌های دینامیک محافظه‌کارانه نگه داشته شدند. جزئیات گذر دوم و خلاصهٔ گذر اول ثبت است؛ backup ماژول‌ها در `tmp/quality-baseline` نگه داشته شد. فهرست کامل selectorهای گذر اول بازسازی/ادعا نشده است. تصاویر و آزمون‌های ابعاد پس از حذف اجرا شدند؛ تصاویر baseline دستی pixel-diff هنوز ندارند.

سه پوشهٔ موقت استخراج طراحی/تصاویر مرجع/رندر PDF، وابستگی فعال ندارند و منبع اصلی/خروجی نهایی محفوظ است؛ اما بازبینی خودکار ابزار، حذف بازگشتی آنها را با پیام «blocked by policy» و بدون دلیل تفصیلی رد کرد. حذف انجام نشد؛ `temp-cleanup.json` صریحاً retained است. backup کیفیت، staging بازتولید، نشست کاربر، node_modules و .next فعال نیز نگه داشته شدند. منابع اصلی، مجوزها، قرارداد، PDF نهایی قبلی و inputهای اصلی کاربر حذف نشدند.

## ۷. دامنهٔ واقعی طراحی و باقی‌مانده

از۱۳۰مرجع:۳۲ دارای پیاده‌سازی،۴۰ جزئی،۴۲ ساخته‌نشده،۵ unavailable و۱۱ مالک خارج از دامنه. این اعداد تعداد صفحهٔ محصول با تطابق کاملv2 یا اتصال زنده نیستند. source/route/شکاف/سطح بررسی هر شناسه در SCREEN_COVERAGE موجود است.

محدودیت‌های اجرایی: upload پاسخ تکلیف جدید هنوز متصل نیست؛ فرم‌های جلسه/مدیر و بخش‌هایی از آزمون/مخاطب هنوز مستقل نیستند؛ ارزیابی/اعلان/دستگاه‌ها و امکانات تکمیلی پیام‌رسان کامل نیستند. AI/پرداخت/منابع شخصی unavailable هستند. همهٔ این موارد باگ backend نامیده نمی‌شوند. تست staging واقعی، امنیت سرور، محدودیت‌های فایل زنده، SignalR واقعی، Expo، Figma، Docker rebuild، CI میزبانی‌شده و استقرار مقصد در این مرحله اجرا نشده‌اند. قیمت، سیاست سن و سهمیه اختراع نشدند.

## ۸. اجرا و خروجی

README روش نصب و env را توضیح می‌دهد. شروع سریع از web: `npm ci`، تنظیم env، `npm run build` و `npm start -- --port 3130`. کنترل روزمره: `npm test`؛ کنترل کامل: `npx playwright install chromium` سپس `npm run quality`. بازتولید از کپی تمیز: `npm run repro:check`.

خروجی‌های اصلی: کد همین `web`، این گزارش، FINAL_RESULTS و SCREEN_COVERAGE، تصاویر `test-results/screenshots`، HTML مستقل `output/design/makan-responsive-prototype.html` و workflow. نتیجهٔ محلی، تعریف CI و انتشار واقعی جدا ارزیابی می‌شوند؛ آمادگی ادامهٔ توسعه به معنی انتشار تأییدشده نیست.

فهرست۲۱ ورودی page و۲۱الگوی بخش آموزشگاه در `ROUTES.json` ثبت است. مجموعهٔ مرجع طراحی و source محصول یکی نیستند. بستهٔ سورس با Python3 استاندارد و `python scripts/package-source.py` ساخته می‌شود؛ خروجی `output/delivery/makan-client-source.zip` شامل web و workflow ریشه است و env خصوصی، نشست، dependency، build cache، trace و evidence تاریخی اجرایی را ندارد. manifest با SHA و بررسی CRC در بسته است. ابزار Python فقط برای بسته‌بندی اختیاری لازم است؛ اجرای برنامه و تست‌های روزمره به آن وابسته نیست.

نسخهٔ تولیدی محلی در پایان روی3130 دوباره راه‌اندازی شد؛ GET /enter برابر200 و GET /api/client/session بدون کوکی برابر401 بود. نشست واقعی کاربر یا ارسال پیام زنده در این smoke بررسی نشد. پس از بسته‌بندی، CRC، manifest۲۴۲فایل و نبود env خصوصی/node_modules/.next/نشست/trace در ZIP نیز بررسی شد.


<a id="v102-assistant-service"></a>

## V10.2 — وابستگی سرویس دستیار، ۱۹ نوامبر ۲۰۲۶

دامنهٔ مجاز این اصلاح کلاینت Next.js بود؛ backend یا provider در این workspace تغییر نکردند. موفقیت نمایش پاسخ و صحت حافظه/تاریخچهٔ سرویس دو نتیجهٔ جدا هستند. پچ پیام‌رسان، پوسته و دستیار در گزارش پیشرفت توضیح داده شده است.

### شاهد واقعی

سرویس `http://94.184.32.84:8090` با حساب تست Student و احراز هویت موجود بررسی شد. دو درخواست اولیه و دقیقاً دو درخواست اضافه پس از اجازهٔ صریح کاربر ارسال شدند؛ اسکریپت بازآزمایی برای بیش از دو درخواست یا تکرار intent قفل داشت. پیام واقعی، دعوت، خرید یا تغییر مجوز انجام نشد. آخرین دو پاسخ روی build `J1oNBJwQKKY_Rs68K89s0` هر دوHTTP200 و دارای متن بودند، در UI نمایش داده شدند و هر دو `conversationId:null` داشتند:

| مرحله | نتیجه | requestId | correlationId |
|---|---|---|---|
| نام دوست فرضی آرش | «نام دوستت آرش است.» | `67d98761ba964ab2aa6ecf0bd66cd0e8` | `a1c6d931e5b8019cf0e9f90008efa97e` |
| نام در پیام قبلی | اعلام نبود متن/مثال قبلی؛ نام را بازیابی نکرد | `d366ae35c7844d0a9744776315242d0c` | `b5406fd522bfcbb1b18c3916099d448b` |

این دو سؤال فقط مثال ساختگی و مجاز برای سنجش سرویس بودند؛ متن خصوصی کاربر نبودند. شاهد بدون token/کلید/OTP در `test-results/makan-v10/v10_2/live-approved-retest/report.json` و تصاویر همان پوشه است. UI در سه اندازه و دو تم دو پاسخ را نگه داشت؛ این موضوع، شکست پیوستگی معناییِ پاسخ دوم را رفع‌شده نمی‌کند. کیفیت همهٔ مدل‌ها، حفظ context متکی به منبع و بازیابی بین دو حساب واقعی از این دو پاسخ نتیجه‌گیری نمی‌شود.

### قرارداد موجود و کار لازم بک‌اند

OpenAPI زنده با۴۳۸path دوباره خوانده شد. عملیات موجودِ مرتبط: `POST /api/v1/ai/chat`، `GET/PUT /api/v1/ai/assistant-context`، پیش‌بررسی منابع و `POST /api/v1/ai/knowledge/rag/answer`. `assistant-context` انتخاب زمینه است و جای تاریخچهٔ turnها نیست. تاریخچهٔ پیام‌رسان نیز تاریخچهٔ AI محسوب نمی‌شود. فهرست/جزئیات room یا خواندن turnهای دستیار در این قرارداد موجود نیست. نام endpoint پیشنهادی در کلاینت به‌عنوان قرارداد موجود ثبت نشده است.

۱. backend یک شناسهٔ پایدارِ متعلق به حساب برای مکالمهٔ پذیرفته‌شده برگرداند؛ شناسهٔ قابل ارسال مجدد با `conversationId` فعلی سازگار باشد. اکنون request ورودی GUID nullable می‌خواهد و پاسخ، string nullable برمی‌گرداند؛ تا قرارداد اصلاح نشده، کلاینت فقط GUID معتبر برگشتی را مجدداً می‌فرستد.
۲. ساخت room، ذخیرهٔ سؤال/پاسخ، ترتیب، وضعیت تکمیل/شکست و retry با operationId موجود، قابل ردیابی و بدون turn تکراری شوند. timeout یا متن خالی موفقیتِ قابل نمایش نباشد. پاسخ معتبرِ turn قبلی با شکست بعدی از دست نرود.
۳. provider ورودی مکالمه را از room متعلق به همان حساب/زمینه، با speaker و ترتیب درست دریافت کند. خطا را با traceهای بالا بررسی کنید؛ از پاسخ فعلی فقط نبود زمینه ثابت است و علت داخلیِ storage/provider بدون لاگ آن سرویس قطعی اعلام نمی‌شود.
۴. عملیات مستند و مجاز برای فهرست/جستجو/صفحه‌بندی roomها و خواندن turnهای یک room تعریف و OpenAPI/DTO/status/error آن‌ها تحویل شود. مجوز حساب/زمینه، pagination، حذف/بایگانی اگر پشتیبانی می‌شوند و رفتار refresh/ورود مجدد مشخص شوند. دادهٔ حساب دیگر یا منابع فاقد دسترسی نباید از cache یا history بازگردند.
۵. برای ذخیره و رأی مثبت/منفی پاسخ، قرارداد واقعیِ در صورت وجود معرفی شود؛ تا آن زمان UI موفقیت ساختگی نمی‌دهد. گزارش متن از مسیر پشتیبانی موجود قابل انجام است.

معیار بازآزمایی پس از اصلاح سرور: دو سؤال مثال آرش با همان conversationId واقعی؛ پاسخ دوم آرش، سپس refresh و ورود دوباره با همان حساب و بازیابی همان turnها به ترتیب؛ تلاش حساب دوم باید منع مجاز بدهد. برای مسیر منبع، فقط sourceهای مجاز و version آماده مصرف شوند؛ نبود شاهد به ارجاع ساختگی تبدیل نشود. این‌ها شرط پذیرش سرویس‌اند و اکنون پاس‌شده اعلام نشده‌اند. اجرای دوبارهٔ سؤال مصرفی نیازمند دامنهٔ مجاز تازه است؛ دو سؤال اضافهٔ این نوبت تمام شده‌اند.

### کار کلاینت و حدود ادعا

شروع بدون فایل کار می‌کند؛ مسیر عمومی به upload یا retriever وابسته نشده است. سؤال، منابع منتخب، payer، intent retry و operationId حفظ می‌شوند. تنها شناسهٔ واقعی و معتبرِ برگشتی ذخیره می‌شود؛ UUID محلی جای room ساخته نشد. تاریخچه فعلاً عدم دسترسی به این قابلیت را صریح نشان می‌دهد و ردیف‌های نمونهٔ فیگما به‌عنوان دادهٔ واقعی نمایش داده نمی‌شوند. حافظهٔ turnهای پذیرفته‌شده در همان نمایش، جای history سرور نیست. بعد از reload، متن قبلی از endpoint ناموجود قابل بازیابی نیست.

خطای نمایش پاسخ بعدی در اجرای اولیه، بدون raw DOM/response کافی، علت قطعی نداشت. در بازآزمایی مجاز هر دو پاسخ نمایش داده شدند. همچنین با fixture، متن خالی۲۰۰، null room ID، شکست پاسخ بعدی، متن بلند/کد، تغییر تب/تم/عرض، پیش‌نویس، scroll و تلاش مجدد ثابت پوشش داده شدند. از دادهٔ fixture برای اثبات ingestion یا کیفیت provider واقعی استفاده نشده است. اختلاف کنتراست زمان پیام ارسالی در تم تاریک، طبق تصمیم صریح کاربر حفظ شده؛ آزمون۴٫۵ به‌جای حذف/تضعیف همچنان شکست واقعی ثبت می‌کند.


## تحویل سرویس دستیار V10.3 — ۱۹ نوامبر ۲۰۲۶

فرانت‌اند workspace جدید را اجرا می‌کند؛ نبود سرویس تاریخچه از ظاهر جداست. قرارداد جاری بدون تغییر نگه داشته شد و endpoint پیشنهادی بسته، موجود فرض نشد. آخرین snapshot فقط‌خواندنی۸۰۹۰ از `http://94.184.32.84:8090/openapi/v1.json`،۴۳۸path و SHA-256 برابر `8d78427c5c92aae104ed036271ee4d601ea5c80df42dd4226080470ab7a8dc48` دارد؛ از شروع این نوبت path اضافه/حذف نشده است.

| قابلیت | نگاشت فعلی و شاهد | وضعیت |
|---|---|---|
| گفتگوی عمومی بدون فایل | POST `/api/v1/ai/chat` با message، conversationId واقعی یا null، selectedSourceIds=[]، operationId و هدر payer/operation موجود | یک درخواست تازهٔ صریحاً مجاز Student در خود برنامه200 و متن۴ داشت |
| منابع انتخابی | GET source/id برای آمادگی/مجوز، POST sources/preflight و تثبیت version، کنترل اعتبار موجود، POST knowledge/rag/answer | صفر/یک/چند و برداشتن آخرین تیک، منع fallback بعد از403، snapshot citation و retry در fixture واقعیِ کامپوننت قبول |
| جستجوی مستند قبلی | مسیر موجود `/personal/assistant/studio`، preflight و POST `/api/v1/ai/knowledge/retrieve` با نسخه‌های ثابت | حفظ و رگرسیون ایزوله؛ کارت تمرینی به endpoint رسمی آزمون/تکلیف وصل نشده است |
| افزودن فایل/متن | upload و asset ready و POST sources موجود با clientOperationId و fileAssetId؛ متن به UTF-8 text/plain تبدیل می‌شود | مثبت/عدم انتخاب خودکار و dirty/busy/error در محیط ایزوله؛ MIME و ingest واقعی متن روی۸۰۹۰ بررسی نشده |
| تاریخچه و خواندن turn | در OpenAPI و client surface جاری عملیات list/read/search AI room/turn پیدا نشد | blocked؛ هیچ ردیف نمونه یا UUID محلی به‌عنوان سابقهٔ سرور نمایش داده نشد |
| stream/cancel | transport قطعی و قرارداد delta/snapshot/cancel سروری در این نوبت تأیید نشد | پاسخ HTTP موجود و توقف محلی؛ توقف محلی لغو هزینه/پردازش سرور را تضمین نمی‌کند |

شاهد تازهٔ زنده، فقط **یک سؤال** با اجازهٔ صریح کاربر است: build `8NW-tQFtS9TIaA4vQ3lUZ`، HTTP200، requestId `61598a3ed18842c5a0c58f2c6a95b954` و correlationId `e8d4359b9421bd4a9ee8bc86db71467d`؛ answer=`۴` و conversationId=null. یک پاسخ در هر سه اندازه/دو تم دیده شد. پس از reload، answers=0 و draftPreserved=true بود. نتیجه در `test-results/makan-v10/v10_3/live-approved/report.json` بدون توکن/OTP ثبت شده؛ نشست همین آزمون با204 خارج شد. هیچ retry یا سؤال دیگر پس از مصرف این اجازه انجام نشد. تغییر بعدی تنها عرض CSS حباب دسکتاپ بود؛ این شاهد به build بعدی نسبت داده نشده است.

برای تکمیل تاریخچه، بک‌اند باید قرارداد رسمی و قابل‌تستِ مالکیت حساب برای فهرست/جستجوی گفتگو، خواندن صفحه‌بندی‌شدهٔ پیام‌ها، ترتیب/cursor پایدار، GUID ماندگارِ برگشتی ارسال، snapshot منابع هر پیام و idempotency ارسال/ساخت گفتگو را بدهد. نام endpoint جدید از طرف فرانت‌اند اختراع نشده است. deep link باید دوباره مجوز بخواهد و تفاوت403/404/حذف/آرشیو روشن باشد. هر درخواست با حساب/گفتگو/زمینهٔ خودش بماند؛ انتخاب role/school نباید سابقهٔ حساب را با پیام‌رسان یا سازمان دیگر مخلوط کند.

معیار بازآزمایی بعد از تحویل قرارداد: یک حساب بدون فایل و پرسش عمومی؛ فایل مجاز بدون تیک و بدون retrieval؛ دو فایل با انتخاب یکی و versions دقیق؛ برداشتن آخرین تیک؛ دو گفتگوی واقعی مستقل با تغییر سریع و پاسخ دیررس؛ refresh و ورود مجدد با بازگشت turnها؛ retry بدون پیام/گفتگو/مصرف تکراری؛403 منبع و حفظ draft؛ stream طولانی/قطع اتصال طبق transport رسمی. برای این موارد نیاز به مجوز و سهمیهٔ تازهٔ تست است؛ مجوز یک سؤال این نوبت مصرف شده است.

فرانت‌اند آمادهٔ این ادغام است: state مالک هر draft، منبع انتخابی مستقل از catalog، محافظ response دیررس، retry ثابت، پذیرش پاسخ غیرخالی، query key حساب/زمینه و نمایش unavailable تاریخچه وجود دارند. این آمادگی به معنی ذخیرهٔ محلی تاریخچهٔ قطعی یا قبولی تمام قابلیت‌های سرویس نیست. تکلیف/آزمون مستقل همچنان پیشنهادی و غیرفعال‌اند؛ owner API وارد این کلاینت نشده است.

<!-- BEGIN V10.4 HANDOFF -->

V10.4 desktop sidebars — 2026-11-19, build `g6gIUFpEGZllNyq59lxuO`. Three account-local booleans live in SidebarLayoutProvider above route/context-keyed content; defaults expanded. CSS breakpoint1200 keeps tablet/mobile independent. Desktop main224/72, assistant320, messenger360 plus external44px toggle rail with12px gaps. Toggle collapse preserves mounted inline panels, source/room/message/draft state and existing services. Focus returns to the control; keyboard/hover tooltips and reduced-motion are covered. Sticky main control fixes the reproduced1440x320 keyboard navigation regression (y−140→24 at scrollTop164).

Final related Playwright57passed. Cypress status: passed (42). Build/lint/typecheck/format/generated/Cypress types passed. Units562pass plus1existing user-approved exact-color contrast failure; no test weakening. Visual evidence:18before,36final,24overlay pairs,592targeted geometry checks, maxdelta2.5CSSpx,0>=4px;0document overflow/pageerrors,36fonts and48native20px control assets loaded. Mobile/tablet measured key rectangles unchanged in12cases. See `test-results/makan-v10/v10_4/checks/results.json`, comparison/review.json and docs/PROGRESS.md. Earlier57pass build and initial selector/sandbox/build interruptions are recorded separately.

No API, auth/BFF, dependency/lockfile, owner sibling, gate, secret/session-volume change or deployment. No additional live AI question or real messaging write. Existing history API blocker, open-nav label/account glyph alignment and messenger sample colors/content remain outside focused sidebar acceptance.208-state overall client design completion is not claimed. Preview3130 uses backend8090. New files are only the shared state/control, exact two SVGs and one focused browser suite; evidence stays outside Docker context.

<!-- END V10.4 HANDOFF -->


## Contract6741767 integration — 2026-11-19

Final build `573r_QdQ11x7Q_H--sXu4`: adaptive General POST SSE and owned SQL turn history are connected to8090. Selected exact source versions use adaptive JSON SourcesOnly/SourceFocused; legacy studio/role operations remain. POST SSE is accepted only after done, bounded and cancelled on context/account changes; no automatic provider replay or payer fallback after start. Transport timeout180s applies only to chat paths.

The single approved live question returned۴ with a32hex Guid N; strict request/path UUID validation requires Guid D. Client boundary normalization fixes stream/history/adaptive JSON without weakening the BFF. Start provenance is retained. Initial UI rejection on eZ51AAr3keBc8L7TgExHy and exact-wire replay on the final build are distinct evidence. No second real question was sent. Real protected GET readback returned2turns and rendered in6size/theme combinations on the final build. Reopened history has no invented timestamps/citations.

The opening history window is static for the current view to avoid generic realtime invalidation duplicating newly acknowledged local turns. Reopening or explicit observer refetch reads the server again; account change clears the cache, context/id keys isolate reads, gcTime0 avoids retained inactive snapshots, and API failures remain failures. The installed TanStack behavior was checked against its source and [official defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults). The new browser test emits a real fixture replay event, observes policy invalidation and checks that the baseline history remains stable.

Remaining backend gaps: no AI conversation-list/search API; device-local index stores only known server GUID/scope (max50), not transcripts. History DTO role/text only: no turn IDs/times/citations/source snapshots. Real source ingestion/provider grounding and second-turn semantic memory were not retested. The server commit hash itself was not exposed. No auth/owner/dependency/gate/production deployment change.

Final related browser39pass; Cypress42pass; unit580pass/1known exact-color contrast failure retained unchanged. Broad106pass belongs to DcTy5M9WGe1jLNbgFINws before the last history-only fix. Build/static/generated checks pass. Final30fixture images plus7live-read/replay images have0pageerrors/document overflow; no full-design pixel-perfect claim. See `test-results/integration-6741767/checks/results.json`, `live-approved/verified/report.json` and docs/PROGRESS.md.


## V10.5 responsive repair — 2026-11-19

The active Next.js client remains `web/`. The supplied packet was checked against48manifest hashes,45PDF pages, the live Figma contexts/screenshots, and the existing route/component tracker. The owner sibling is untouched. The reference's1920proof PNG is a1600×900 export of a1920×1080 Figma frame, confirmed by metadata for500:17325; it is excluded from nativeCSS-pixel overlays.

| Owner | Previous conflict | V10.5 behavior |
| --- | --- | --- |
| `design/tokens.json`, `scripts/build-design.mjs`, `src/design/tokens.css` | Form560/480, group/control radii12/10, inconsistent shell defaults | Form400; shared20/16/12 shell/card/control geometry,12desktop and8tablet gutters/gaps, header64 |
| `src/features/personal/shell.module.css` | Frameless shell and collapsing workspace margins | Framed224/72 navigation; correct outer insets; `flow-root` prevents8/12px body scrollbar without hiding overflow |
| `src/components/v5/{frame,scene}.module.css` | Legacy72/76px headers and page-level redefinitions |64px normal header; narrow title/subtitle ellipsis;24desktop/16tablet-mobile content padding; HUG action bars |
| `src/features/auth/login.module.css` |480px form and24px mobile inset |400px form,16px mobile inset, existing180px centered desktop/tablet action; OTP and +98 logic unchanged |
| Messenger and assistant modules |360/280px panels, detached44px rail, duplicate insets, workspace-relative source dialog |320desktop/264tablet; assistant keeps>=440px chat or opens drawer; collapse in panel header, restore outside; source dialog centered on viewport |
| School/profile modules | Shortcut-specific flex-basis and equal tablet columns override reference | Equal/stretch desktop shortcuts while retaining all permitted actions; profile345tablet/360desktop context; school greeting20/32 |

The `.folderTop + .list` rule never matched after the invitation entry was inserted between them. Its sibling relationship now matches the real DOM, removing24px blank spacing. Message bodies are not clamped; live14px bubbles with4px tails are explicit exceptions to the generic18px token. Existing extra search, emoji, tabs, logout, invitation and school shortcut actions remain accessible. Sample counts, biographies, usernames and history/source status are not injected into production to fake parity.

Independent account-scoped sidebar preferences, selection, filter, search, reply/draft and reader scroll are preserved. Focus transfers to the relocated44px control; drawer/dialog Escape and focus restoration are checked. Existing30-day server-bounded authentication, auth/BFF, DTOs, role separation, server permissions, AI POST SSE/SQL history and disabled extracurricular assessment gates remain intact. No real AI quota, messages, invitations, source ingestion, payment or permission writes were used in this repair. No deployment or dependency upgrade was performed.

Evidence is under `test-results/makan-v10/v10_5/`: before, final after/details/responsive, native reference overlays, measured geometry, CSSOM rules, source hashes and command receipts. Intermediate image directories retain their own build IDs. Final command/build counts and the only remaining accepted contrast failure are recorded in `checks/results.json` and `docs/PROGRESS.md`. This is a focused responsive repair; it does not certify all222canonical scenes/1484views or every feature on the live8090backend. Server conversation discovery/search, full history metadata and previously observed file-storage dependency remain separate from this UI change. Physical mobile keyboards and OS/browser zoom are not certified; production text preference remains100% by the user's explicit policy.
