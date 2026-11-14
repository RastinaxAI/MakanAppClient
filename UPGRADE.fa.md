# آپدیت آسان ماکان روی سرور فعلی

برای سرور `89.46.217.168` فقط یک فایل منتقل می‌شود: `release/makanapp-upgrade.sh`. فایل آمادهٔ این نسخه ساخته شده است. این روش برای نصب موجود در `/opt/makanapp` است.

## ۱. ارسال فایل از کامپیوتر خودت

در ترمینال **کامپیوتر خودت** این دستور را بزن:

```bash
scp /home/omidreza-bagheriyan/Desktop/MakanApp/release/makanapp-upgrade.sh root@89.46.217.168:/root/makanapp-upgrade.sh
```

اگر رمز سرور درخواست شد، وارد کن و صبر کن انتقال به ۱۰۰٪ برسد. هنگام تایپ رمز چیزی روی صفحه دیده نمی‌شود.

## ۲. اجرای آپدیت

در همان ترمینال کامپیوترت بزن:

```bash
ssh -t root@89.46.217.168 'bash /root/makanapp-upgrade.sh'
```

این فرمان وارد سرور می‌شود و فایل را اجرا می‌کند. استخراج دستی، انتقال جداگانهٔ پوشه‌ها و اجرای `init` لازم نیست. ترمینال را تا پایان باز نگه دار؛ ساخت imageها و دانلود وابستگی‌ها ممکن است چند دقیقه طول بکشد. در پایان باید پیام `Deployment verified` را ببینی.

آپدیت، کامل‌بودن فایل و تنظیمات موجود را بررسی می‌کند، سورس قبلی را در `.deployment/source-backups/` نگه می‌دارد و سورس جدید را جایگزین می‌کند؛ فایل‌های قدیمی شاخه‌های سورس نیز باقی نمی‌مانند. سپس `deploy.sh update` را برای ساخت Docker، پشتیبان‌گیری داده‌های لندینگ قبل از migration، راه‌اندازی و بررسی HTTPS اجرا می‌کند. فایل محیط، کلیدها، نشست‌ها، رسانه‌ها و volumeهای موجود حفظ می‌شوند. بسته شامل رمزها، `node_modules` و کش‌های توسعه نیست.

## ۳. نتیجه

| پوشه | آدرس | بک‌اند |
| --- | --- | --- |
| `landing` | `https://makanapp.org` | API داخلی لندینگ |
| `app/web` | `https://app.makanapp.org` | `http://94.184.32.84` |
| `management` | `https://management.makanapp.org` | `http://94.184.32.84` |
| `testapp/web` | `https://testapp.makanapp.org` | `http://94.184.32.84:8090` |
| `testmanagement` | `https://testmanagement.makanapp.org` | `http://94.184.32.84:8090` |

HTTPS خودکار با ایمیل `rastinaxoffice@gmail.com` و تنظیمات نصب قبلی ادامه پیدا می‌کند. DNS این نام‌ها باید به `89.46.217.168` اشاره کند و پورت‌های ۸۰ و ۴۴۳ باز باشند.

اگر فرمان متوقف شد، همان خطای آخر را بررسی کن. پس از رفع مشکل، فرمان مرحلهٔ ۲ را دوباره اجرا کن؛ فایل محیط را حذف نکن. برای دیدن وضعیت:

```bash
ssh -t root@89.46.217.168 'cd /opt/makanapp && bash ./deploy.sh status'
```

## آپدیت‌های بعدی

پس از تغییر سورس، روی کامپیوتر خودت بستهٔ جدید را بساز و همان دو مرحله را تکرار کن:

```bash
cd /home/omidreza-bagheriyan/Desktop/MakanApp
bash ./deploy.sh package
```

اگر نصب فعلی در مسیر دیگری است، مثلاً `/srv/makanapp`، در مرحلهٔ ۲ از `bash /root/makanapp-upgrade.sh --directory /srv/makanapp` استفاده کن. اگر فایل محیط خارج از سورس نگهداری می‌شود، همان مسیر قبلی را با `MAKAN_ENV_FILE` بده؛ مثلاً فرمان سرور `MAKAN_ENV_FILE=/etc/makan-platform/production.env bash /root/makanapp-upgrade.sh` است. نبود تنظیمات قبلی باعث توقف می‌شود و کلید تازه‌ای ساخته نمی‌شود.
