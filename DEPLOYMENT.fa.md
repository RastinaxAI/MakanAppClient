# استقرار یکپارچهٔ پنج سایت ماکان

از این پس ورودی استقرار پنج پوشه، فایل `deploy.sh` در همین پوشهٔ مادر است. این راه‌انداز imageهای Docker موجود در پروژه‌ها را می‌سازد و یک Caddy مشترک، مسیریابی و HTTPS همهٔ دامنه‌ها را انجام می‌دهد.

## به‌روزرسانی نصب موجود

روش سادهٔ انتقال و آپدیت، بستهٔ تک‌فایلی `release/makanapp-upgrade.sh` است. فقط فایل را با `scp` بفرستید و با `ssh` اجرا کنید؛ مراحل دقیق در `UPGRADE.fa.md` آمده‌اند. بسته با `bash ./deploy.sh package` روی کامپیوتر توسعه ساخته می‌شود و استخراج و همگام‌سازی سورس را خودش انجام می‌دهد. فرمان‌های زیر و بخش انتقال دستی برای مدیریت مستقیم نصب نیز در دسترس‌اند.

برای نصب فعلی روی `89.46.217.168`، ابتدا سورس جدید را طبق بخش ۲ منتقل و دو شاخهٔ `src` را همگام کنید. سپس روی سرور اجرا کنید:

```bash
cd /opt/makanapp
sudo bash ./deploy.sh check
sudo bash ./deploy.sh update
sudo bash ./deploy.sh verify
```

فرمان `update` فایل محیط موجود را اعتبارسنجی می‌کند و همان روند ساخت image، پشتیبان‌گیری قبل از migration، جایگزینی کانتینرها و بررسی HTTPS را اجرا می‌کند. کلیدهای موجود، volumeها و گواهی‌های ذخیره‌شده استفاده می‌شوند. اگر فایل محیط قبلی پیدا نشود، فرمان متوقف می‌شود؛ مسیر اصلی آن را با `MAKAN_ENV_FILE` بدهید یا نسخهٔ خصوصی قبلی را بازیابی کنید. `up` همچنان برای نصب تازه و ادامهٔ روش قبلی پشتیبانی می‌شود. تمدید خودکار HTTPS با ایمیل `rastinaxoffice@gmail.com` انجام می‌شود.

## شروع یا ادامهٔ نصب تازه

بسته روی سرور خالی Ubuntu یا Debian اجرا می‌شود. راه‌انداز Python و ابزارهای لازم را نصب می‌کند، Docker و Compose را بالا می‌آورد و در نصب اول کلیدهای مستقل می‌سازد. حالت `--images` هر هشت ایمیج را از آرشیو بررسی‌شده بارگذاری می‌کند و مرحلهٔ ساخت روی سرور را رد می‌کند. پورت SSH و TCPهای ۸۰ و ۴۴۳ را در پنل ارائه‌دهنده باز بگذارید. [نصب Docker روی Ubuntu](https://docs.docker.com/engine/install/ubuntu/) · [نصب Docker روی Debian](https://docs.docker.com/engine/install/debian/) · [بارگذاری آرشیو Docker](https://docs.docker.com/reference/cli/docker/image/load/)

در پنل DNS، رکوردهای A برای `@`، `www`، `learn`، `testlearn`، `management` و `testmanagement` را به IP سرور تازه و روی حالت **DNS only** تنظیم کنید. اگر IPv6 فعال است، AAAAها را هم به آدرس تازه تغییر دهید و آن آدرس را با `--server-ipv6` بدهید. برای نصب IPv4، AAAA قدیمی این نام‌ها را از پنل بردارید. پس از انتشار DNS، Caddy برای گواهی عمومی با ایمیل `rastinaxoffice@gmail.com` اقدام می‌کند. [الزامات HTTPS عمومی Caddy](https://caddyserver.com/docs/automatic-https#overview)

برای نصب تازه روی `89.46.217.168` با ایمیج‌های آماده، از ترمینال **کامپیوتر خودتان** اجرا کنید.

```bash
cd /home/omidreza-bagheriyan/Desktop/MakanApp/release &&
scp makanapp-upgrade.sh makanapp-images-amd64.tar.zst root@89.46.217.168:/root/ &&
ssh -t root@89.46.217.168 'bash /root/makanapp-upgrade.sh --fresh --server-ip 89.46.217.168 --images /root/makanapp-images-amd64.tar.zst && bash /opt/makanapp/deploy.sh landing-login'
```

مخازن بسته‌های سیستم باید برای نصب Docker در دسترس باشند. بعد از `Deployment verified` یا `HTTPS verified. All sites are running`، `landing-login` شمارهٔ مدیر و آدرس API یک‌بارمصرف ملی‌پیامک را در ورودی‌های مخفی می‌گیرد. پس از `Landing login ready` کد را از صفحهٔ ورود بگیرید. در سرور با نام کاربری غیر از `root`، فایل‌ها را در پوشهٔ خانگی همان کاربر بفرستید و فرمان‌های نصب و تنظیم پیامک را با `sudo bash` اجرا کنید. [ورود مدیر لندینگ](https://makanapp.org/admin/login)

برای ساخت روی سروری که به رجیستری‌ها و مخازن ساخت دسترسی دارد، فایل `makanapp-upgrade.sh` را به‌تنهایی منتقل و روی سرور اجرا کنید.

```bash
bash /root/makanapp-upgrade.sh --fresh --server-ip 89.46.217.168
bash /opt/makanapp/deploy.sh landing-login
```

فرمان دوم را بعد از تأیید HTTPS اجرا کنید. اگر نصب نیمه‌کاره ماند، پس از رفع خطا همان فرمان نصب را با همان بسته و IP تکرار کنید. راه‌انداز سورس و کلیدهای ساخته‌شده را دوباره استفاده می‌کند.

### ادامه پس از timeout بک‌اند با ایمیج‌های بارگذاری‌شده

اگر نصب قبلی هر هشت پیام `Loaded image` و سپس پیام‌های `DNS ... OK` را نشان داد و در `urlopen error timed out` متوقف شد، اصلاح راه‌انداز را از ترمینال کامپیوتر توسعه بفرستید. این بستهٔ کوچک از ایمیج‌ها و فایل محیطی که روی سرور آماده شده‌اند استفاده می‌کند.

```bash
cd /home/omidreza-bagheriyan/Desktop/MakanApp/release &&
scp makanapp-backend-timeout-fix.tar.gz root@89.46.217.168:/root/ &&
ssh -t root@89.46.217.168 'cd /opt/makanapp &&
  flock -w 300 .deployment/deploy.lock tar --no-overwrite-dir -xzf /root/makanapp-backend-timeout-fix.tar.gz &&
  MAKAN_SKIP_BUILD=1 bash ./deploy.sh update &&
  bash ./deploy.sh landing-login'
```

پس از راه‌اندازی، نشانی هر درخواست Swagger و وضعیت آن در خروجی می‌آید. اگر پاسخ HTTP نمی‌رسد، روی سرور `94.184.32.84` وضعیت سرویس HTTP و دسترسی `89.46.217.168` به پورت‌های `80` و `8090` را بررسی کنید. پس از رفع مشکل، `bash /opt/makanapp/deploy.sh verify` اتصال از داخل چهار کانتینر و HTTPS دامنه‌ها را دوباره می‌سنجد.

### ادامهٔ نصب پس از خطای 403 مخزن Docker در اوبونتو ۲۶٫۰۴

راه‌انداز از بسته‌های سازگار مخازن تعیین‌شدهٔ سیستم استفاده می‌کند. برای اوبونتوی حداقلی، در صورت نیاز مؤلفهٔ امضاشدهٔ `universe` را فعال می‌کند. در Debian جدید، بستهٔ جداگانهٔ `docker-cli` همراه با Engine و Compose نصب می‌شود. راه‌انداز دسترسی به مخزن رسمی Docker را پیش از اضافه‌کردن فایل APT آن می‌سنجد. [بسته‌های اوبونتو ۲۶٫۰۴](https://packages.ubuntu.com/search?keywords=docker&suite=resolute) · [بسته‌های Docker در Debian](https://packages.debian.org/search?keywords=docker&suite=trixie)

اگر راه‌انداز قبلی در `download.docker.com` خطای `403 Forbidden` داده و فایل `docker.sources` را ساخته است، در ترمینال `root` همان سرور این بلوک را اجرا کنید. فایل مخزن Docker به `/root` منتقل می‌شود و نصب پس از آماده‌شدن Docker با همان بستهٔ قبلی ادامه پیدا می‌کند. در خط آخر IP همان تلاش قبلی را بگذارید.

```bash
if grep -Fxq 'URIs: https://download.docker.com/linux/ubuntu' /etc/apt/sources.list.d/docker.sources 2>/dev/null; then
  mv --backup=numbered /etc/apt/sources.list.d/docker.sources /root/docker.sources.makan-backup
fi &&
apt-get -o Acquire::Retries=2 update &&
apt-get --no-remove install -y --no-install-recommends docker.io docker-compose-v2 docker-buildx &&
systemctl enable --now docker &&
docker compose version && docker buildx version &&
bash /root/makanapp-install.sh --fresh --server-ip NEW_SERVER_IP
```

اگر APT بسته‌ای را پیدا نکرد، خروجی `apt-cache policy docker.io docker-compose-v2 docker-buildx` را بررسی کنید. برای بسته‌ای که نسخهٔ قابل نصب ندارد، مؤلفهٔ `universe` را در منبع فعال اوبونتو برای همین نسخه بررسی کنید. [مدیریت مخازن اوبونتو](https://documentation.ubuntu.com/server/how-to/software/package-management/)

### نصب دستی از سورس موجود

اگر Docker همین حالا نصب شده و پیام `Production credentials created with mode 600` را دیده‌اید، ساخت کلیدها موفق بوده است. فایل `.env.production` مخفی است؛ وجودش را با `ls -l /opt/makanapp/.env.production` بررسی کنید و محتوایش را منتشر نکنید.

در همان ترمینال سرور، از پوشهٔ مادر پروژه اجرا کنید:

```bash
cd /opt/makanapp
bash ./deploy.sh init --server-ip NEW_SERVER_IP && bash ./deploy.sh up
```

تکرار `init` کلید موجود را حفظ می‌کند. این زنجیره در اولین خطا متوقف می‌شود. پس از موفقیت:

```bash
bash ./deploy.sh verify
```

مسیرهای `/etc/makanapp/production.env` و `/etc/makanapp/compose.nginx.json` مربوط به **نصب قدیمی** هستند؛ این مسیرها دستور قابل اجرا نیستند. نبودنشان روی سرور تازه عادی است. برای نصب تازه آن‌ها را نسازید و `--import-landing-env` اجرا نکنید. اگر نصب قدیمیِ واقعی و داده‌های قبلی دارید، بخش ۴ را بخوانید؛ راه‌انداز وجود داده‌های قبلی بدون کلید را بررسی می‌کند.

| پوشهٔ سورس | دامنه | API پنل |
| --- | --- | --- |
| `learn/web` | `https://learn.makanapp.org` | `http://94.184.32.84` |
| `management` | `https://management.makanapp.org` | `http://94.184.32.84` |
| `testlearn/web` | `https://testlearn.makanapp.org` | `http://94.184.32.84:8090` |
| `testmanagement` | `https://testmanagement.makanapp.org` | `http://94.184.32.84:8090` |
| `landing` | `https://makanapp.org` | API اختصاصی لندینگ داخل Docker |

مسیر `/swagger/index.html` فقط برای مشاهدهٔ مستندات و بررسی اتصال است؛ آدرس پایهٔ تماس برنامه باید origin ستون آخر باشد. آدرس‌های دو محیط در Compose صریحاً جدا شده‌اند. مرورگر به API داخلی همان دامنهٔ HTTPS متصل می‌شود و سرور Next.js با بک‌اند HTTP تماس می‌گیرد؛ بنابراین درخواست HTTP مستقیم از مرورگر و خطای Mixed Content ایجاد نمی‌شود.

این فایل و اسکریپت روی سرور اجرا می‌شوند. آماده‌شدن فایل‌ها در کامپیوتر توسعه، به‌تنهایی تغییری در سرور یا DNS ایجاد نمی‌کند.

## ۱. پیش‌نیازها و DNS

سرور Ubuntu یا Debian با معماری پشتیبانی‌شدهٔ imageها و دسترسی اینترنت به registryها و مخازن npm/Python لازم است. برای ساخت ترتیبی این پروژه‌ها، ۸ گیگابایت RAM و حداقل ۲۰ گیگابایت فضای آزاد، نقطهٔ شروع پیشنهادی است؛ مصرف نهایی با بار واقعی سنجیده شود. نصب اولیه با root یا sudo انجام می‌شود.

Docker Engine نسخهٔ ۲۵ یا جدیدتر و Compose نسخهٔ ۲٫۲۴ یا جدیدتر لازم است. بررسی سلامت در زمان شروع هر ۲ ثانیه انجام می‌شود و پس از آماده‌شدن، به فاصلهٔ عادی خود برمی‌گردد؛ این کار انتظار راه‌اندازی را کاهش می‌دهد. راه‌انداز پیش از `up` و `check` سازگاری API موتور را بررسی می‌کند. [گزینهٔ start_interval در Docker](https://docs.docker.com/reference/dockerfile/#healthcheck)

بررسی سلامت `learn` و `testlearn` از مسیر سبک `/api/health` استفاده می‌کند و هویت `makan-client` را در پاسخ JSON می‌سنجد. این مسیر صفحهٔ ورود را رندر نمی‌کند، نشست نمی‌سازد و بک‌اند را فراخوانی نمی‌کند. `check` اتصال به هر دو بک‌اند را از میزبان می‌سنجد. `verify` پاسخ HTTPS دامنه‌ها و دسترسی به بک‌اند را از چهار کانتینر برنامه بررسی می‌کند.

برای نصب تازه، مقدار جدول را با IPv4 عمومی همان سرور جایگزین کنید. رکوردهای زیر به سرور فرانت‌اند اشاره می‌کنند و بک‌اند روی `94.184.32.84` می‌ماند.

| نوع | نام | مقدار |
| --- | --- | --- |
| A | `@` | `NEW_SERVER_IP` |
| A | `www` | `NEW_SERVER_IP` |
| A | `learn` | `NEW_SERVER_IP` |
| A | `management` | `NEW_SERVER_IP` |
| A | `testlearn` | `NEW_SERVER_IP` |
| A | `testmanagement` | `NEW_SERVER_IP` |

در نصب تازه، `--server-ip` مقدار `MAKAN_SERVER_IP` را در فایل محیط تعیین می‌کند. هنگام جابه‌جایی نصب موجود، رکوردها و همان فیلد در فایل محیط قبلی را به‌روز کنید.

برای این راه‌انداز، رکوردها باید **DNS only** باشند؛ همین وضعیت در تصویر دیده می‌شود. اسکریپت انطباق DNS را قبل از ساخت بررسی می‌کند. فعال‌کردن پراکسی CDN بعداً به تنظیم درست HTTPS بین CDN و origin، عدم cache پاسخ‌های API/ورود و تنظیم IP واقعی کاربران نیاز دارد؛ تنظیم فعلی عمداً به هدرهای IP ارسال‌شده از اینترنت اعتماد نمی‌کند.

پورت‌های ورودی TCP `80` و `443` را در فایروال سرور و پنل ارائه‌دهنده باز کنید. دسترسی SSH را حفظ کنید. از سرور فرانت‌اند، خروجی TCP به `94.184.32.84:80` و `94.184.32.84:8090` نیز باید باز باشد. API، PostgreSQL و پورت‌های داخلی پنل‌ها روی IP عمومی منتشر نمی‌شوند.

صدور و تمدید گواهی با ایمیل `rastinaxoffice@gmail.com` و Let's Encrypt انجام می‌شود. Caddy مسیر اعتبارسنجی ACME را مدیریت می‌کند؛ Certbot یا cron تمدید جداگانه لازم نیست. برای صدور گواهی، DNS و دسترسی عمومی ۸۰/۴۴۳ باید درست باشند. [مستندات HTTPS خودکار Caddy](https://caddyserver.com/docs/automatic-https)

پراکسی از image رسمی Caddy نسخهٔ `2.11.9` با digest ثابت استفاده می‌کند. این نسخه در ۵ نوامبر ۲۰۲۶ منتشر شده و اصلاحات نگهداری و امنیتی دارد. [یادداشت انتشار رسمی](https://github.com/caddyserver/caddy/releases/tag/v2.11.9)

## ۲. انتقال سورس

پنج پوشه و فایل‌های جدید را با همین ساختار، مثلاً در `/opt/makanapp` قرار دهید:

```text
/opt/makanapp/
├── learn/web/
├── testlearn/web/
├── management/
├── testmanagement/
├── landing/
├── deployment/
├── compose.production.yaml
├── .env.production.example
├── deploy.sh
└── DEPLOYMENT.fa.md
```

نیازی به انتقال `node_modules`، `.next`، `.git`، فایل‌های session و رمزهای محیط توسعه نیست. همهٔ فایل‌های سورس، lockfileها، فایل‌های public و Dockerfileهای پروژه را نگه دارید. `.env.production.example` فایل ساختار تنظیمات است و باید منتقل شود؛ فایل محیط واقعی با آن متفاوت است.

نمونهٔ انتقال از پوشهٔ مادر روی کامپیوتر توسعه:

```bash
cd /home/omidreza-bagheriyan/Desktop/MakanApp
rsync -az --no-owner --no-group \
  --exclude=node_modules --exclude=.next --exclude='.next-*' \
  --exclude=.git --exclude=.venv --exclude=__pycache__ \
  --exclude=.deployment --exclude=.makan-sessions \
  --exclude='.makan-*-sessions' --exclude=.ops --exclude=.tools --exclude=.preview \
  --exclude=.backups --exclude=.media --exclude=tmp --exclude=release \
  --exclude='**/maintenance/generated/' --exclude='**/docs/quality/' \
  --exclude='**/docs/screenshots/' --exclude='**/docs/design/' \
  --exclude='**/design/reference-v5/' --exclude='**/design/figma-expansion/' \
  --include=.env.production.example --exclude='.env*' \
  --exclude=test-results --exclude=playwright-report --exclude=output \
  ./ root@89.46.217.168:/opt/makanapp/
```

این دستور فایل‌های مقصد را حذف نمی‌کند و فایل محیط موجود سرور را جایگزین نمی‌کند.

در به‌روزرسانی ۱۱ نوامبر، تعدادی از فایل‌های قدیمی سورس دو کلاینت حذف شده‌اند. باقی‌ماندن آن‌ها روی سرور می‌تواند build نسخهٔ جدید را خراب کند. پس از انتقال بالا، دو شاخهٔ **سورس برنامه** را دقیقاً همگام کنید؛ حذف‌ها در همین دو شاخه اعمال می‌شوند:

```bash
rsync -az --delete-delay --no-owner --no-group --exclude='.env*' \
  ./learn/web/src/ root@89.46.217.168:/opt/makanapp/learn/web/src/
rsync -az --delete-delay --no-owner --no-group --exclude='.env*' \
  ./testlearn/web/src/ root@89.46.217.168:/opt/makanapp/testlearn/web/src/
```

فایل محیط تولید، volumeها، نشست‌ها و backupها خارج از این دو شاخه نگهداری می‌شوند. برای نسخهٔ جدید، `bash ./deploy.sh up` را روی سرور اجرا کنید تا imageهای برنامهٔ جدید ساخته شوند؛ گزینهٔ استفاده از imageهای قبلی فقط برای ادامهٔ نصب با همان نسخهٔ برنامه است.

## ۳. نصب تازه

اگر روی این سرور نسخهٔ production قبلی لندینگ ندارید:

```bash
cd /opt/makanapp
sudo bash ./deploy.sh init --server-ip NEW_SERVER_IP
sudo bash ./deploy.sh up
```

فرمان اول وابستگی‌ها و Docker/Compose را آماده و کلیدها را ایجاد می‌کند. فرمان دوم DNS را بررسی می‌کند، imageها را ترتیبی می‌سازد، migration و ورود محتوای لندینگ را اجرا می‌کند و HTTPS هر شش نام شامل `www` را آزمایش می‌کند. سپس نتیجهٔ دسترسی به بک‌اند هر چهار برنامه را گزارش می‌دهد. [نصب رسمی Ubuntu](https://docs.docker.com/engine/install/ubuntu/) · [نصب رسمی Debian](https://docs.docker.com/engine/install/debian/)

برای ساخت فایل محیط و بازبینی آن پیش از انتشار:

```bash
sudo bash ./deploy.sh init --server-ip NEW_SERVER_IP
sudoedit /opt/makanapp/.env.production
sudo bash ./deploy.sh check
sudo bash ./deploy.sh up
```

فایل `.env.production` با دسترسی `600` ساخته می‌شود و در اجراهای بعدی تغییر نمی‌کند. کلیدهای session چهار پنل و کلیدها/رمزهای لندینگ همگی مستقل‌اند. این فایل را در Git، فایل اشتراکی یا خروجی لاگ قرار ندهید و یک نسخهٔ خصوصی خارج از سرور نگه دارید. اگر volumeهای قبلی وجود داشته باشند ولی فایل کلیدها گم شده باشد، اسکریپت از تولید رمز جدید خودداری می‌کند.

برای نگهداری فایل محیط خارج از سورس، از اولین نصب مسیر ثابتی انتخاب کنید و در **همهٔ فرمان‌های بعدی** همان مسیر را بدهید:

```bash
sudo env MAKAN_ENV_FILE=/etc/makan-platform/production.env bash ./deploy.sh up
```

کلید `PlatformOwner` در دو پنل مدیریت از قبل مطابق تنظیم فعلی پروژه در نظر گرفته شده است. اگر بک‌اند اصلی یا تست کلید نقش دیگری دارد، فقط `MAKAN_MANAGEMENT_OWNER_ROLE_KEYS` یا `MAKAN_TESTMANAGEMENT_OWNER_ROLE_KEYS` را با آرایهٔ JSON دقیق همان بک‌اند تنظیم کنید؛ کنترل مجوزهای برنامه فعال می‌ماند.

## ۴. انتقال نسخهٔ production قبلی لندینگ

این بخش فقط برای نصب قدیمی با فایل تنظیمات و volumeهای موجود است و پس از نصب تازه اجرا نمی‌شود. اگر `init` موفق شده و فایل‌های قدیمی وجود ندارند، به فرمان‌های `check` و `up` در ابتدای راهنما ادامه دهید.

اگر قبلاً `landing/setup.sh` با Nginx اجرا شده و داده‌های production موجود دارید، **نصب تازه انجام ندهید**. این انتقال باید همان کلیدها، دیتابیس و رسانه‌ها را استفاده کند. پیش از اجرای فرمان‌های این بخش، وجود فایل‌های قدیمی در مسیر واقعی نصب قبلی را تأیید کنید؛ فایل خالی به‌جای تنظیمات قبلی نسازید.

ابتدا محل تنظیمات و نام volumeهای فعلی را ببینید؛ مقادیر رمزها را چاپ نکنید:

```bash
sudo docker --host unix:///var/run/docker.sock compose \
  -f /etc/makanapp/compose.nginx.json ps
sudo docker --host unix:///var/run/docker.sock volume ls \
  --filter label=com.docker.compose.project=makan-landing-prod
```

از نسخهٔ قبلی، فایل محیط، دیتابیس و رسانه‌ها را قبل از انتقال پشتیبان بگیرید. نمونهٔ dump از stack قبلی، در پوشهٔ خصوصی:

```bash
sudo install -d -m 700 /root/makan-before-unified
sudo bash -c 'umask 077; docker --host unix:///var/run/docker.sock compose -f /etc/makanapp/compose.nginx.json exec -T db sh -c '\''exec pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc'\'' > /root/makan-before-unified/landing-db.dump'
sudo cp --preserve=mode /etc/makanapp/production.env /root/makan-before-unified/production.env
```

برای آرشیو رسانه‌ها، از ابزار backup نسخهٔ قبلی یا volume `makan-landing-prod_media_data` استفاده کنید. dump دیتابیس به‌تنهایی شامل فایل‌های بارگذاری‌شده نیست.

کلیدها را وارد تنظیمات جدید کنید:

```bash
cd /opt/makanapp
sudo bash ./deploy.sh init \
  --import-landing-env /etc/makanapp/production.env \
  --landing-project makan-landing-prod
```

اگر مسیر قبلی `/etc/makan-landing/production.env` بوده، همان مسیر را بدهید. دستور import فقط پیش از ساخته‌شدن فایل محیط جدید مجاز است. نام‌های پیش‌فرض volumeهای قبلی عبارت‌اند از `makan-landing-prod_postgres_data`، `makan-landing-prod_media_data` و `makan-landing-prod_operations_data`. اگر نام واقعی متفاوت است، سه مقدار `MAKAN_LANDING_*_VOLUME` را در فایل جدید اصلاح کنید. volumeهای واردشده باید وجود داشته باشند؛ راه‌انداز به‌جای آن‌ها volume خالی نمی‌سازد.

در زمان انتقال، stack قبلی را کاملاً متوقف کنید تا دو PostgreSQL روی یک volume اجرا نشوند:

```bash
sudo docker --host unix:///var/run/docker.sock compose \
  -f /etc/makanapp/compose.nginx.json stop
sudo systemctl stop nginx
sudo bash ./deploy.sh up
```

توقف Nginx مربوط به سروری است که این سایت‌ها را سرو می‌کند؛ اگر میزبان سایت‌های دیگری نیز هست، ابتدا مسیریابی آن‌ها را در طرح انتقال لحاظ کنید. اسکریپت سرویس‌های ناشناس سرور را خودکار متوقف نمی‌کند. پس از موفقیت کامل HTTPS، می‌توانید Nginx قدیمی را غیرفعال کنید تا پس از reboot پورت‌ها را اشغال نکند:

```bash
sudo systemctl disable nginx
```

دیگر `setup.sh`های داخل پنج پوشه را برای این استقرار اجرا نکنید؛ راه‌اندازهای قدیمی می‌توانند با پورت‌ها و تنظیمات مشترک جدید تداخل داشته باشند. فایل‌های قبلی برای مراجعه و بازیابی باقی می‌مانند.

## ۵. وضعیت، لاگ و به‌روزرسانی

```bash
cd /opt/makanapp
sudo bash ./deploy.sh status
sudo bash ./deploy.sh logs edge
sudo bash ./deploy.sh logs learn
sudo bash ./deploy.sh logs landing-api
sudo bash ./deploy.sh verify
```

پس از انتقال سورس جدید، `sudo bash ./deploy.sh update` را اجرا کنید. پیش از migration، از داده‌های موجود لندینگ نسخهٔ پشتیبان گرفته می‌شود. هنگام backup و migration، وب/API و نگهداری لندینگ موقتاً متوقف می‌شوند. چهار پنل تا مرحلهٔ جایگزینی کانتینرهای خودشان کار می‌کنند. این روش استقرار، زمان کوتاه توقف دارد.

اگر imageها همین حالا از **همین نسخهٔ برنامه و Dockerfileها** ساخته شده‌اند و فقط ادامهٔ مرحلهٔ ناموفق نصب لازم است:

```bash
sudo env MAKAN_SKIP_BUILD=1 bash ./deploy.sh up
```

بعد از تغییر سورس برنامه یا Dockerfileها از این گزینه استفاده نکنید. تغییر راه‌انداز میزبان به‌تنهایی نیازمند ساخت دوبارهٔ imageها نیست. اسکریپت قفل اجرای هم‌زمان دارد؛ migration و ورود محتوا هرکدام مهلت ۳۰۰ ثانیه دارند، ورودی تعاملی ندارند و پس از موفقیت، پیام `completed` و مدت اجرا چاپ می‌شود. اگر خطای migration رخ دهد، ادامهٔ انتشار متوقف می‌شود و لازم است قبل از فعال‌کردن دوبارهٔ لندینگ، خطا بررسی شود.

Compose منتظر سلامت کانتینرها می‌ماند. سپس راه‌انداز گواهی HTTPS، ریدایرکت HTTP و هویت سرویس هر دامنه را بررسی می‌کند و پاسخ Swagger و `/health/ready` را از داخل هر چهار کانتینر می‌سنجد. در خطای بک‌اند، سایت‌ها بالا می‌مانند و `verify` خطا را گزارش می‌کند. [ترتیب راه‌اندازی و سلامت سرویس‌ها در Docker Compose](https://docs.docker.com/compose/how-tos/startup-order/)

## ۶. مدیریت لندینگ

صفحهٔ مدیریت لندینگ در `https://makanapp.org/admin` است و از دو پنل `management` و `testmanagement` مستقل است. محتوای نوشته‌شدهٔ پروژه وارد می‌شود؛ حساب مدیر یا رمز پیش‌فرض عمومی ساخته نمی‌شود.

اگر لندینگ نصب تازه است، برای ایجاد مالک با شمارهٔ تلفن و تنظیم سرویس پیامک، در ترمینال تعاملی سرور اجرا کنید:

```bash
sudo bash ./deploy.sh admin
sudo bash ./deploy.sh sms
```

اطلاعات سرویس پیامک در ورودی پنهان درخواست می‌شوند. اگر حساب و پیامک از نصب قبلی وارد شده‌اند، دوباره bootstrap نکنید. ایمیل TLS به‌خودی‌خود حساب مدیریت ایجاد نمی‌کند. OTP ثابت و ورود آزمایشی در تنظیمات production غیرفعال‌اند.

برای روش «رمز یک‌بارمصرف» کنسول ملی‌پیامک، `sudo bash ./deploy.sh sms-otp` را اجرا کنید و کلید یا آدرس کامل سرویس را در ورودی مخفی بدهید. این فرمان کلید را در دیتابیس فعلی رمزگذاری و سرویس را فعال می‌کند. فرمان `sms` برای روش قدیمی نام کاربری/رمز/Body ID باقی است. خطای `SMS_NOT_CONFIGURED` با ثبت تنظیمات کامل و فعال همان سرور برطرف می‌شود؛ انتقال سورس شامل کلیدهای پیامکی دیتابیس محیط توسعه نیست. مراحل انتقال راه‌انداز و اجرای تنظیم در `UPGRADE.fa.md` آمده‌اند.

برای آماده‌سازی شمارهٔ مدیر و کنسول OTP با هم، پس از آپدیت imageها `sudo bash ./deploy.sh landing-login` را اجرا کنید. شماره مخفی پرسیده می‌شود؛ Enter در ورودی کلید، کلید ذخیره‌شده و قابل‌خواندن همان دیتابیس را حفظ می‌کند. این فرمان فقط روی رجیستری خالی مدیر ایجاد می‌کند یا شماره را به Owner فعالِ یکتای بدون شماره وصل می‌کند؛ حساب‌ها و شماره‌های دیگر حفظ می‌شوند. خطای انتخاب حساب یا کلید نامعتبر، کل تراکنش را برمی‌گرداند. این آماده‌سازی هیچ پیامکی نمی‌فرستد؛ درخواست کد از صفحهٔ ورود انجام می‌شود.

## ۷. پشتیبان‌گیری و بازیابی

```bash
sudo bash ./deploy.sh backup
```

مسیر پیش‌فرض `.deployment/backups/<UTC timestamp>` است. برای مقصد دیگری:

```bash
sudo env MAKAN_BACKUP_DIR=/srv/private-backups/makanapp bash ./deploy.sh backup
```

پشتیبان کامل این فرمان شامل فایل محیط، dump دیتابیس لندینگ، آرشیو رسانه‌های موجود، آرشیو گواهی‌های Caddy در صورت وجود و فایل `SHA256SUMS` است. فقط پوشه‌هایی که `.complete` دارند کامل محسوب می‌شوند. برای سازگاری دیتابیس و فایل‌ها، نویسنده‌های لندینگ در طول backup متوقف و سپس دوباره اجرا می‌شوند. پوشه‌ها `700` و فایل‌ها `600` هستند. این نسخه‌ها رمزگذاری‌شده نیستند؛ در مقصد خصوصی نگه دارید و از مسیر امن به خارج سرور منتقل کنید. اسکریپت backupها را خودکار حذف نمی‌کند و زمان‌بندی دوره‌ای نصب نمی‌کند.

sessionهای چهار پنل در volumeهای مستقل باقی می‌مانند ولی در این backup آرشیو نمی‌شوند؛ پس از بازیابی روی سرور تازه کاربران آن پنل‌ها دوباره وارد می‌شوند. اطلاعات اصلی چهار پنل روی بک‌اندهای `94.184.32.84` هستند و باید روی همان سرورها جداگانه پشتیبان‌گیری شوند.

برای بازیابی اضطراری، ابتدا در محیط جداگانه صحت آرشیوها را با `sha256sum -c SHA256SUMS` و یک restore آزمایشی بررسی کنید. سپس کلیدهای **همان backup** را با دسترسی ۶۰۰ برگردانید، تمام نویسنده‌های لندینگ را متوقف کنید، PostgreSQL را با همان رمزها اجرا کنید و dump را با `pg_restore` داخل دیتابیس خالی بازیابی کنید. `media/` داخل آرشیو باید به ریشهٔ volume رسانه برگردد؛ مالک فایل‌های API و Caddy باید `10001:10001` باشد. هنگام بازگرداندن dump، migrationهای نسخهٔ سورس انتخاب‌شده و نسخهٔ داده باید با هم سازگار باشند. بازیابی production، جایگزینی داده است و نباید روی دیتابیس در حال استفاده آزمایش شود.

توقف عادی سرویس‌ها و نگهداری داده‌ها:

```bash
sudo bash ./deploy.sh down
```

از `docker compose down -v`، `docker volume prune` یا حذف `.env.production` برای به‌روزرسانی استفاده نکنید.

## ۸. رفع خطا

- **پس از init موفق، فایل `/etc/makanapp/production.env` پیدا نمی‌شود:** نصب جدید از `/opt/makanapp/.env.production` استفاده می‌کند. اگر تنظیمات قدیمی ندارید، وارد بخش انتقال نشوید؛ `bash ./deploy.sh check` و سپس `bash ./deploy.sh up` را اجرا کنید. پیام `Existing platform credentials were preserved` یعنی کلیدهای ساخته‌شده بازنویسی نشده‌اند؛ فایل محیط فعلی را حذف نکنید.
- **پورت ۸۰ یا ۴۴۳ اشغال است:** با `sudo ss -ltnup` سرویس را پیدا کنید. Nginx/Apache/Caddy قدیمی یا Compose مستقل داخل پوشه‌ها نباید هم‌زمان این پورت‌ها را بگیرند. اگر نسخهٔ قبلی لندینگ دارید، بخش انتقال را انجام دهید.
- **خطای Docker Desktop یا Podman socket:** این راه‌انداز به‌طور صریح از `unix:///var/run/docker.sock` استفاده می‌کند و context ذخیره‌شدهٔ کاربر را تغییر نمی‌دهد. `sudo systemctl status docker` و `sudo docker --host unix:///var/run/docker.sock info` را بررسی کنید.
- **DNS یا AAAA اشتباه:** هر شش نام باید به IP فرانت‌اند برسند. انتشار DNS را کامل کنید و دوباره `check` بزنید؛ IP API را در این رکوردها قرار ندهید.
- **صدور گواهی ناموفق:** ابتدا DNS، فایروال عمومی، CAA مجاز برای `letsencrypt.org` و دسترسی خروجی HTTPS را بررسی کنید. لاگ `edge` علت ACME را نشان می‌دهد. volume گواهی‌ها را برای تلاش مجدد پاک نکنید. اگر `MAKAN_ACME_CA` را به staging عوض کرده‌اید، گواهی آزمایشی مورد اعتماد مرورگر نیست و `verify` عمداً موفق نمی‌شود؛ برای انتشار به URL production برگردانید.
- **ظاهر سایت بالا آمده ولی API کار نمی‌کند:** `verify` باید اتصال از داخل هر چهار کانتینر را تأیید کند. فایروال بک‌اند باید IP سرور فرانت‌اند را روی پورت درست بپذیرد. `management` و `app` از پورت ۸۰ و دو نسخهٔ تست از ۸۰۹۰ استفاده می‌کنند.
- **ورود مدیر پنل رد می‌شود:** کلید نقش مالک در فایل محیط باید با همان بک‌اند منطبق باشد. مجوز مالک را برای عبور از این خطا غیرفعال نکنید.
- **Build به registry نمی‌رسد.** برای خطای `403 Forbidden` در `registry-1.docker.io` می‌توانید از imageهای آمادهٔ همان نسخه استفاده کنید.

### بررسی کد پیگیری ورود testlearn

برای خطای «پاسخ سرویس ورود طول کشید»، از ترمینال کامپیوتر توسعه فرمان زیر را اجرا کنید. `TRACE_ID` را با شناسهٔ نمایش‌داده‌شده در صفحه جایگزین کنید. خروجی، درخواست مربوط به آن شناسه و نتیجه و زمان اتصال از میزبان فرانت‌اند و کانتینر `testlearn` را نشان می‌دهد. در نسخهٔ جدید کلاینت شناسهٔ درخواست در هدر `X-Correlation-ID` به بک‌اند می‌رسد و لاگ هر دو سرویس را می‌توان با همان شناسه بررسی کرد. [بخش ثبت شناسه در بک‌اند](https://github.com/RastinaxAI/MakanApp/blob/main/MakanApp.Api/Hosting/CorrelationIdMiddleware.cs)

```bash
ssh root@89.46.217.168 'bash -s -- TRACE_ID' \
  < /home/omidreza-bagheriyan/Desktop/MakanApp/deployment/check-login.sh
```

`TCP_TIMEOUT` یعنی اتصال به پورت برقرار نشده است. `HTTP_TIMEOUT` یعنی اتصال برقرار شده و پاسخ HTTP در مهلت مقرر نرسیده است. بررسی‌های `/health/live` و `/health/ready` به‌ترتیب وضعیت اجرای API و آمادگی سرویس را گزارش می‌کنند. پاسخ `HTTP 401` برای درخواست بدون نشست به `/api/v1/me` نشان می‌دهد مسیر HTTP پاسخ می‌دهد. [راهنمای انتشار بک‌اند](https://github.com/RastinaxAI/MakanApp/blob/main/docs/production/PUBLISH_GUIDE_FA.md)

برای بررسی محلی روی بک‌اند Linux، فایل را با `bash check-login.sh --backend` اجرا کنید. اگر بک‌اند روی Windows/IIS است، در PowerShell همان سرور این دو فرمان را اجرا کنید. [مستند دستور بررسی پورت در ویندوز](https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection)

```powershell
Get-NetTCPConnection -State Listen -LocalPort 8090 -ErrorAction SilentlyContinue | Select-Object LocalAddress, LocalPort
curl.exe --disable --noproxy "*" -sS -o NUL --max-time 8 -w "HTTP %{http_code}`n" -H "Host: 94.184.32.84:8090" http://127.0.0.1:8090/health/ready
```

اگر بررسی محلی `HTTP 200` می‌دهد و فرانت‌اند `TCP_TIMEOUT` گزارش می‌کند، Binding و مسیر شبکه و فایروال بین `89.46.217.168` و پورت `8090` بک‌اند را بررسی کنید. اگر پورت محلی شنونده ندارد، ابتدا وضعیت سایت تست و سرویس میزبان را بررسی کنید. اگر `/health/live` پاسخ `200` می‌دهد و `/health/ready` با خطا یا تأخیر پاسخ می‌دهد، وضعیت SQL Server و Storage بک‌اند را با لاگ همان محیط بررسی کنید. [پیاده‌سازی بررسی آمادگی بک‌اند](https://github.com/RastinaxAI/MakanApp/blob/main/MakanApp.Api/Hosting/CoreReadinessHealthCheck.cs)

### ادامهٔ نصب با imageهای آماده پس از خطای 403 در Docker Hub

برای ارتقای نصب موجود، فرمان `makanapp-upgrade.sh --images` در [راهنمای آپدیت](UPGRADE.fa.md) سورس و آرشیو همان نسخه را با هم اعمال می‌کند. مراحل زیر برای ادامهٔ نصب تازه با سورس همان نسخه‌اند.

اگر Docker نصب شده، کلیدهای تولید ساخته شده‌اند و خطا روی `load metadata` از `registry-1.docker.io` است، آرشیو `makanapp-images-amd64.tar.zst` را از کامپیوتر توسعه منتقل کنید. این آرشیو هشت image نسخهٔ نصب‌شده برای `linux/amd64` را دارد. سرور imageها را از فایل محلی می‌خواند و مراحل migration، اجرای سرویس‌ها و بررسی HTTPS را انجام می‌دهد. [راهنمای بارگذاری image در Docker](https://docs.docker.com/reference/cli/docker/image/load/)

روی **کامپیوتر توسعه** اجرا کنید.

```bash
cd /home/omidreza-bagheriyan/Desktop/MakanApp/release
scp makanapp-images-amd64.tar.zst makanapp-images-amd64.tar.zst.sha256 root@89.46.217.168:/root/
ssh -t root@89.46.217.168
```

در ترمینال **سرور** اجرا کنید.

```bash
cd /root &&
sha256sum --check makanapp-images-amd64.tar.zst.sha256 &&
docker image load -i makanapp-images-amd64.tar.zst &&
cd /opt/makanapp &&
MAKAN_SKIP_BUILD=1 bash ./deploy.sh up
```

این مسیر برای ادامهٔ همان نصب است و از فایل محیط ساخته‌شده استفاده می‌کند. برای هر تغییر سورس، imageهای آن نسخه را بسازید و آرشیو همان نسخه را منتقل کنید. پس از پیام `Deployment verified` می‌توانید `bash ./deploy.sh landing-login` را برای تنظیم شمارهٔ مدیر و OTP اجرا کنید.

### توقف روی `Running migration` و پیام `Container ... Created`

در لاگ گزارش‌شده، ساخت هر هشت image، اعتبارسنجی Caddy و backup موفق بودند. توقف در اجرای migration رخ داد. رفتار نسخهٔ قبلی در یک ترمینال واقعی شبیه SSH بازتولید شد: `docker compose run -T` همچنان stdin باز دارد و اجرای آن زیر `timeout` بدون `--foreground` می‌تواند کلاینت را هنگام خواندن ترمینال با `SIGTTIN` معلق کند. حتی تمام‌شدن برنامهٔ داخل کانتینر الزاماً کلاینت متوقف‌شده را آزاد نمی‌کند. [گزینهٔ interactive در Compose](https://docs.docker.com/reference/cli/docker/compose/run/)، [رفتار foreground در timeout](https://manpages.debian.org/trixie/coreutils/timeout.1.en.html)

نسخهٔ اصلاح‌شده، migration و ورود محتوا را با `timeout --foreground`، `--interactive=false` و stdin متصل به `/dev/null` اجرا می‌کند. تابع مشترک `deployment/jobs.sh` همان کدی است که در آزمون ترمینال هم اجرا می‌شود؛ خطا و timeout همچنان استقرار را متوقف و کانتینر همان کار را پاک می‌کنند.

اگر اجرای قبلی هنوز معلق است، اتصال SSH گیرکرده را ببندید و از اتصال تازه ادامه دهید. فایل قفل را حذف نکنید؛ نسخهٔ پشتیبان، کلیدها و دیتابیس باید حفظ شوند. روی **کامپیوتر توسعه** بستهٔ جدید را بفرستید:

```bash
scp /home/omidreza-bagheriyan/Desktop/MakanApp/output/deployment/makan-migration-fix.tar.gz root@89.46.217.168:/root/
```

سپس در اتصال SSH تازهٔ سرور:

```bash
cd /opt/makanapp &&
tar -xzf /root/makan-migration-fix.tar.gz -C /opt/makanapp &&
MAKAN_SKIP_BUILD=1 bash ./deploy.sh up
```

گزینهٔ بالا برای همین لاگ است که ساخت **همهٔ imageها** در آن موفق بوده است. اگر دانلود یا build کامل نشده، `bash ./deploy.sh up` را بدون `MAKAN_SKIP_BUILD` اجرا کنید. این بسته، اصلاحات قبلی APT و PyPI را هم دارد و فایل محیط یا داده در آن نیست.

### خطای `apt-get update`، timeout یا `404` روی `deb.debian.org`

اگر مرحلهٔ Python کامل شد ولی `runtime` با کد ۱۰۰ متوقف شد، دریافت فهرست یا بسته‌های Debian شکست خورده است. Dockerfileهای **هر دو سرویس API و وب لندینگ** اکنون از `https://mirrors.aliyun.com` برای `debian` و `debian-security` استفاده می‌کنند. اسکریپت `configure_apt.sh` فقط میزبان دریافت را تغییر می‌دهد؛ suiteهای `trixie`، `trixie-updates` و `trixie-security`، مؤلفه‌ها و `Signed-By` اصلی حفظ می‌شوند. APT همچنان امضا و اعتبار metadata و TLS را بررسی می‌کند و در خطای دانلود متوقف می‌شود. [احراز اصالت مخازن در APT](https://manpages.debian.org/trixie/apt/apt-secure.8.en.html)، [mirror عمومی Aliyun](https://developer.aliyun.com/mirror/debian)

image پایهٔ Node slim، CA سیستم‌عامل ندارد. پیش از اولین اتصال HTTPS، [ریشه‌های عمومی تعبیه‌شده در Node](https://nodejs.org/api/tls.html#tlsrootcertificates) از همان image قفل‌شده به یک PEM نوشته و مسیر آن با `Acquire::https::CaInfo` صریحاً به APT داده می‌شود؛ سپس بستهٔ رسمی `ca-certificates` نصب می‌شود. مرحلهٔ به‌روزرسانی بسته‌های سیستم‌عامل در هر دو image اجرا می‌شود.

بستهٔ `makan-migration-fix.tar.gz` که در این راهنما معرفی شده، اصلاح APT، PyPI و اجرای migration را با هم دارد. آن را روی سورس موجود باز کنید و `up` بزنید؛ به اجرای دوبارهٔ `init` یا حذف cache نیاز نیست. فایل `.env.production` و داده‌ها در این بسته نیستند.

برای انتخاب منبع دیگر در زمان build، از یکی از میزبان‌های HTTPS پشتیبانی‌شده استفاده کنید: `https://deb.debian.org`، `https://mirrors.aliyun.com`، `https://mirrors.tuna.tsinghua.edu.cn` یا `https://mirrors.ustc.edu.cn`. نمونهٔ بازگشت به منبع رسمی روی HTTPS:

```bash
MAKAN_DEBIAN_MIRROR_URL=https://deb.debian.org bash ./deploy.sh up
```

این متغیر فقط هنگام build به هر دو سرویس لندینگ داده می‌شود؛ آن را به `.env.production` اضافه نکنید. در صورت نیاز می‌توان آن را همراه با `MAKAN_PYPI_MIRROR_URL` در همان فرمان تعیین کرد.

### خطای `Failed to download nh3` یا timeout روی `files.pythonhosted.org`

این خطا در مرحلهٔ دانلود وابستگی‌های Python است. خط `CANCELED` در مرحلهٔ موازی OS، به‌تنهایی خطای apt را نشان نمی‌دهد؛ Docker با شکست مرحلهٔ دانلود، کارهای موازی را لغو می‌کند.

Dockerfile API اکنون از mirror HTTPS عمومی `https://mirrors.aliyun.com/pypi` استفاده می‌کند. فایل `install_locked.py` فقط URL دریافت توزیع‌ها را در نسخهٔ داخل build تغییر می‌دهد؛ `uv sync --frozen` همان نسخه‌ها و hashهای `uv.lock` را بررسی می‌کند و در پایان، بایت‌های lockfile اصلی بازگردانده می‌شوند. TLS و بررسی hash فعال می‌مانند. نام، نسخه و گراف وابستگی‌ها تغییر نکرده‌اند.

برای سروری که سورس نسخهٔ قبلی را دارد، بستهٔ اصلاح دانلودهای APT و PyPI را از کامپیوتر توسعه بفرستید:

```bash
scp /home/omidreza-bagheriyan/Desktop/MakanApp/output/deployment/makan-migration-fix.tar.gz root@89.46.217.168:/root/
```

سپس در ترمینال root سرور:

```bash
cd /opt/makanapp
tar -xzf /root/makan-migration-fix.tar.gz -C /opt/makanapp
bash ./deploy.sh up
```

این بسته شامل فایل محیط یا داده نیست. فایل `.env.production`، volumeها و کش ساخت موجود حفظ می‌شوند. پس از این خطا از `MAKAN_SKIP_BUILD=1` استفاده نکنید؛ image API هنوز باید کامل ساخته شود.

برای انتخاب mirror HTTPS دیگری، فقط در خط فرمان مقدار اختیاری زیر را بدهید؛ آن را به `.env.production` اضافه نکنید:

```bash
MAKAN_PYPI_MIRROR_URL=https://pypi.tuna.tsinghua.edu.cn bash ./deploy.sh up
```

برای بازگشت صریح به PyPI اصلی، مقدار این متغیر را خالی قرار دهید. روی سرور تازه، `bash ./deploy.sh up` به‌صورت پیش‌فرض از mirror تنظیم‌شده در Dockerfile استفاده می‌کند. [تنظیم indexهای uv](https://docs.astral.sh/uv/concepts/indexes/)

## ۹. اعتبارسنجی این بسته — ۷ نوامبر ۲۰۲۶

بررسی نحو Bash و sh، مدل نهایی Compose و ۲۴ آزمون تنظیمات، دانلودها و اجرای کارها موفق بودند. این آزمون‌ها حفظ کلیدها، جلوگیری از حذف volume، واردکردن تنظیمات قدیمی، جداسازی محیط‌ها، نسخه‌ها و hashهای قفل‌شدهٔ Python، حفظ تنظیمات امضای Debian و نپذیرفتن mirror نامعتبر را بررسی می‌کنند. سه آزمون جدید، پایان عادی، خروج ناموفق و timeout را در ترمینال دارای controlling TTY و با همان تابع تولید بررسی می‌کنند؛ stdin بسته است و کانتینر متعلق به هر کار پاک می‌شود. نبودن فایل قدیمی کلید جدید نمی‌سازد و کلید فعلی را تغییر نمی‌دهد. خطای CSS Modules موجود در `shell.module.css` هر دو کلاینت که build production را متوقف می‌کرد نیز اصلاح شده است.

پس از اصلاح mirror، مرحلهٔ واقعی Docker builder API، نصب ۳۵ وابستگی و ساخت پروژهٔ `makan-landing-api==0.10.0` موفق شد. `nh3==0.3.7` در محیط ساخته‌شده موجود است و SHA-256 فایل `uv.lock` داخل image با فایل اصلی برابر است. آزمون واقعی با uv نیز دریافت wheel معتبر را پذیرفت و همان دریافت را با hash قفل‌شدهٔ نادرست رد کرد.

پس از اصلاح APT، ساخت کامل imageهای اصلی `makan-platform-landing-api:local` و `makan-platform-landing-web:local` از Dockerfileهای تولید موفق شد. فهرست‌های امضاشدهٔ Debian روی HTTPS دریافت شدند، بستهٔ CA در وب نصب شد و ارتقای OS در API و وب کامل شد؛ هر دو image نسخهٔ `apt 3.0.4`، `liblzma5 5.8.1-1+deb13u2` و `ca-certificates 20250419+deb13u1` دارند و با کاربر `10001:10001` اجرا می‌شوند.

آزمون یکپارچهٔ جدید از imageهای اصلی تولید، بدون override یا حذف مرحلهٔ APT، استفاده کرد. هر ۹ سرویس در شبکه‌ها و volumeهای موقت و فقط روی پورت‌های loopback اجرا شدند. HTTPS با CA خصوصی آزمایشی، مسیریابی هر پنج سایت، ریدایرکت HTTP و `www`، اتصال هر چهار پنل به API درست، ورود دوبارهٔ بدون تکرار ۲۶ رکورد محتوا، dump/restore دیتابیس، آرشیو رسانه و گواهی‌ها با کاربر غیرریشه و حفظ داده پس از حذف و ساخت مجدد کانتینرها موفق بودند. منابع موقت آزمون پاک شدند و سرویس‌های قبلی کامپیوتر تغییر نکردند.

در آزمون یکپارچهٔ ترمینال، migration واقعی از همان تابع `run_job` راه‌انداز در ۳ ثانیه تمام شد؛ ورود ۲۶ رکورد در ۳ ثانیه و اجرای دوبارهٔ بدون ایجاد رکورد تکراری در ۲ ثانیه کامل شدند. کنترل‌کنندهٔ ترمینال در این آزمون حفظ شد تا حالت معلق‌ماندن نسخهٔ قبلی پوشش داده شود.

**محدودیت بررسی:** این اعتبارسنجی در محیط محلی انجام شد. استقرار روی `89.46.217.168` و صدور گواهی عمومی نیازمند اجرای `deploy.sh up` روی همان سرور است؛ آزمون محلی از CA خصوصی استفاده کرد. راه‌انداز تولید پس از ساخت و اجرا، اتصال بک‌اندها و HTTPS عمومی هر دامنه را بررسی می‌کند.

اجرای دوبارهٔ آزمون‌های تنظیمات:

```bash
python3 -m unittest discover -s deployment/tests -v
```

پس از ساخته‌شدن imageهای تولید، آزمون runtime محلی زیر از volumeهای تصادفی خودش استفاده می‌کند و به DNS یا گواهی عمومی دست نمی‌زند:

```bash
python3 deployment/tests/smoke.py
```

## ۱۰. اعتبارسنجی نسخهٔ به‌روز — ۱۱ نوامبر ۲۰۲۶

تغییرات جدید کلاینت‌ها و پنل‌های مدیریت بررسی شدند. علاوه بر مقادیر صریح Compose مشترک، پیش‌فرض بک‌اند خود `app` و `management` نیز روی `http://94.184.32.84` قرار گرفت. `testapp` و `testmanagement` از پورت `8090` استفاده می‌کنند؛ مبدأ production و تنظیمات مستقل `testapp` هم به `https://testapp.makanapp.org` هماهنگ شد. ایمیل HTTPS همچنان `rastinaxoffice@gmail.com` است.

در مجموع **۱۴۰۲ آزمون** موفق بودند: ۴۹۴ آزمون برای هر کلاینت، ۱۹۵ آزمون برای هر پنل مدیریت و ۲۴ آزمون استقرار. هر چهار image جدید پنل‌ها از Dockerfile تولید، با نصب وابستگی‌های قفل‌شده و build همراه با بررسی TypeScript ساخته شدند.

smoke test جدید با همان imageهای اصلی `:local`، ۹ سرویس را در شبکه‌ها و volumeهای موقت اجرا کرد. migration واقعی در ترمینال ۴ ثانیه‌ای کامل شد؛ ورود محتوا، ورود دوبارهٔ بدون تکرار، HTTPS خصوصی محلی برای هر پنج دامنه، ریدایرکت HTTP و `www`، اتصال هر چهار پنل به بک‌اند درست، dump/restore دیتابیس، آرشیو رسانه و TLS و حفظ داده پس از ساخت مجدد کانتینرها موفق بودند. منابع موقت آزمون پاک شدند و سرویس‌های دیگر کامپیوتر تغییر نکردند. DNS هر شش نام روی IP مورد انتظار و GET مستندات هر دو بک‌اند نیز بررسی و تأیید شد.

برای این تغییرات، سورس و حذف‌های `src` را طبق بخش انتقال همگام و سپس `bash ./deploy.sh up` را روی سرور اجرا کنید. اعتبارسنجی بالا محلی است؛ احراز هویت SSH به `89.46.217.168` از این محیط برقرار نیست، بنابراین اجرای این نسخه روی سرور و صدور گواهی عمومی این نسخه هنوز تأیید نشده است. اسکریپت، HTTPS عمومی و اتصال بک‌اندها را پس از اجرای واقعی بررسی می‌کند.

## ۱۱. پاکسازی و کاهش حجم — ۱۱ نوامبر ۲۰۲۶

فرمان `clean` مسیرهای خروجی تولیدشده مانند `artifacts`، `tmp`، گزارش تست و پوشش کد را در ریشهٔ مخزن و پوشه‌های برنامه بررسی می‌کند. `output/review` کلاینت‌ها و `maintenance/generated` پنل‌های مدیریت نیز در محدودهٔ پاکسازی هستند. این فرمان از قفل اجرای مشترک استفاده می‌کند و پیش‌نمایش مسیرها و حجم قابل حذف را نمایش می‌دهد.

```bash
cd /opt/makanapp
bash ./deploy.sh clean --dry-run
```

برای پاکسازی واقعی و ساخت و اجرای نسخهٔ سبک‌شده:

```bash
bash ./deploy.sh clean && bash ./deploy.sh up
```

سورس برنامه، مراجع طراحی مصرف‌شده توسط ابزارها، PDF/Wordهای تحویلی، `node_modules`، فایل‌های محیط و کلیدها، دیتابیس، رسانه‌ها، sessionها، backupها و metadata گیت حفظ می‌شوند. مسیرهای symlink و خروجی‌های مرتبط با پردازش فعال بازبینی/تست یا checkout فعال حفظ می‌شوند. پاکسازی به Docker API دسترسی ندارد و هیچ volume یا سرویس دیگری را تغییر نمی‌دهد. روی سروری که صرفاً سورس تولید دارد، طبیعی است تعداد فایل قابل حذف کم یا صفر باشد.

فیلتر Docker چهار پنل اصلاح شد: بازکردن پوشهٔ `design/` دیگر کل PDF/HTML و فایل‌های مرجع را وارد build نمی‌کند؛ تنها ورودی‌های لازم کپی می‌شوند. npm، Corepack و Yarn در مرحلهٔ آماده‌سازی runtime حذف و filesystem نهایی در یک لایهٔ تازه کپی می‌شود، بنابراین بایت ابزارهای حذف‌شده در لایه‌های image منتشرشده باقی نمی‌مانند. Node، کتابخانه‌های سیستم، مالکیت فایل‌ها و UID اجرای برنامه حفظ شدند؛ بسته‌های ساخت همچنان در مرحلهٔ builder موجودند.

| معیار اندازه‌گیری محلی | قبل | بعد |
| --- | --- | --- |
| فایل‌های خروجی تولیدشدهٔ حذف‌شده | — | ۳۱٬۴۳۹ فایل؛ ۱٬۳۴۵٬۴۰۱٬۰۱۱ بایت |
| محتوای واقعی ورودی Docker کلاینت | ۶۷٬۸۶۶٬۷۴۴ بایت | ۷٬۳۸۶٬۲۰۱ بایت؛ ۸۹٫۱٪ کمتر |
| اندازهٔ هر image کلاینت | حدود ۴۱۲ مگابایت | حدود ۳۸۰ مگابایت |
| اندازهٔ هر image مدیریت | حدود ۴۰۵ مگابایت | حدود ۳۷۳ مگابایت |
| آماده‌شدن ۹ سرویس پس از migration | ۱۹٫۰۳ ثانیه | ۱۲٫۸۶ ثانیه |
| آماده‌شدن پس از حذف و بازسازی کانتینرها | ۲۵٫۱۵ ثانیه | ۱۵٫۹۷ ثانیه |

خروجی بازبینی `testapp` هنگام پاکسازی در استفادهٔ یک پیش‌نمایش فعال بود و حفظ شد. ورودی Docker با export واقعی `COPY` و اندازهٔ image با Docker Engine اندازه‌گیری شد؛ اعداد image جمع مستقل لایه‌ها هستند و صرفه‌جویی تجمعی دیسک Docker نیستند. زمان‌ها یک نمونهٔ محلی روی همین کامپیوترند و سرعت پاسخ API بیرونی را اندازه نمی‌گیرند.

هر چهار image تولید دوباره ساخته و **۱۴۱۰ آزمون** موفق شدند: ۱۳۷۸ آزمون پنل‌ها و ۳۲ آزمون استقرار/پاکسازی. آزمون کامل runtime، HTTPS محلی پنج دامنه، hash فونت/لوگو/راهنما، اجرای غیرریشه و نبود ابزارهای بسته‌بندی در runtime، اتصال بک‌اندها، migration، dump/restore و حفظ داده را تأیید کرد. پورت‌های عمومی همان ۸۰/۴۴۳ هستند. اعمال تغییرات و بررسی گواهی عمومی روی سرور مقصد نیازمند انتقال سورس و اجرای فرمان بالاست؛ دسترسی SSH این محیط احراز هویت ندارد.
