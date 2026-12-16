# مستر ارگانیکو — نسخه Cloudflare (فرانت + بک‌اند)

نسخه جدید سایت روی Cloudflare Workers ساخته شده است. سایت فعلی روی Vercel با دامنه `organico.cam` **بدون هیچ تغییری** در حال کار می‌ماند تا این نسخه کامل و تأیید شود.

## اکانت و زیرساخت

- **اکانت انتخاب‌شده:** اکانت اول کلودفلر (`Arjonobenund61z+6r9jd@outlook.com's Account`)
  - دلیل انتخاب: R2 روی آن فعال است و اکانت اصلی/قدیمی‌تر است. اکانت دوم (`Eggerandrapoo...@googlemail.com`) مخصوص Workers AI و استودیوی ویدیوست و R2/workers.dev رویش فعال نیست.
- **آدرس نمایشی (رایگان کلودفلر):** `https://organico.mr-organico.workers.dev`
- **Worker:** `organico`
- **دیتابیس:** Cloudflare D1 به نام `mr-organico-db`
- توکن‌ها **هرگز** داخل این پوشه نوشته نمی‌شوند؛ فقط از طریق متغیرهای محیطی موقت در PowerShell استفاده می‌شوند (`.gitignore` هم آن‌ها را پوشش می‌دهد).

## ساختار پوشه پروژه

```
organico-cloudflare/
├── frontend/                 ← فرانت‌اند دقیقاً از سایت اصلی (همان HTML/CSS/JS)
│   ├── index.html  products.html  product.html  cart.html  club.html
│   ├── about.html  blog.html  article.html  contact.html  faq.html
│   ├── privacy.html  returns.html  terms.html
│   ├── css/fonts.css  css/styles.css
│   ├── js/app.js  js/shop.js  js/products.js  js/articles.js  js/particles.js
│   ├── js/cloudflare.js      ← لایه جدید: باشگاه واقعی + نظر واقعی + سفارش D1
│   └── assets/               ← عکس محصولات (همه ۱:۱)، فونت وزیرمتن، فاوآیکون
├── backend/src/index.js      ← Worker: API + سرو سایت استاتیک
├── database/migrations/      ← مایگریشن‌های D1
├── docs/                     ← همین مستندات
├── wrangler.toml
└── package.json
```

## چه چیزهایی ساخته شده (فرانت اصلی + لایه Cloudflare)

- **فرانت‌اند دقیقاً مثل سایت اصلی است:** همان تم تیره، همان فونت وزیرمتن (چندوزنه لوکال)، همان هدر/فوتر، همان کارت‌های محصول، همان لوگوی دایره‌ای متحرک هیرو (hero-orb با حلقه‌های متن چرخان)، همان اسلایدرها (چرخ‌فلک سه‌بعدی محصولات ویژه + کاورفلو پیپ و ادوات)، همان نوار متحرک و مجله.
- همه عکس‌های محصول به نسبت **۱:۱** نرمال شده‌اند (پدینگ هم‌رنگ پس‌زمینه، بدون برش).
- **قیمت هر کیلو** روی کارت محصول، اسلایدرها، نوار متحرک و صفحه محصول نمایش داده می‌شود (علاوه بر قیمت وزن انتخاب‌شده).
- **باشگاه مشتریان واقعی:** ثبت‌نام/ورود با شماره موبایل + رمز (PBKDF2)، نمایش امتیاز، سفارش‌ها و نظرهای من در پنل.
- **نظر واقعی محصول:** فقط کاربر واردشده؛ امتیاز ستاره‌ای + متن؛ انتشار پس از تأیید مدیر.
- **سفارش واتساپی:** سبد خرید → ثبت سفارش در دیتابیس → باز شدن واتساپ با متن آماده سفارش (مثل قبل).
- سئوی تکنیکال: متا تگ‌ها، OpenGraph/Twitter، Canonical روی دامنه نمایشی، اسکیما‌های Organization/WebSite/Product، robots.txt و sitemap.xml
- تأیید سن ۱۸+ هنگام ورود (محصولات دخانی)
- کش استاتیک روی Edge کلودفلر برای عکس/فونت/CSS/JS؛ آنالیتیکس Vercel/GTM در نسخه نمایشی حذف شده‌اند تا لود موبایل سبک بماند.

## دیپلوی

در PowerShell (توکن را فقط داخل جلسه ترمینال قرار دهید):

```powershell
$env:PATH = 'F:\Tools\node\node-v22.23.3-win-x64;' + $env:PATH
$env:CLOUDFLARE_API_TOKEN = '<token>'
$env:CLOUDFLARE_ACCOUNT_ID = '<account-id>'
cd 'F:\Mr Organico\organico-cloudflare'
npx.cmd -y wrangler@4 d1 migrations apply mr-organico-db --remote
npx.cmd -y wrangler@4 deploy
```

> نکته شبکه: روی این سیستم، Node مستقیم به `api.cloudflare.com` با تایم‌اوت ۱۰ ثانیه‌ای قطع می‌شود ولی پایتون وصل می‌شود. اگر دیپلوی با `fetch failed / timed out` شکست خورد، یک پروکسی محلی پایتون اسکریپت `Temp\opencode\cfproxy.py` را اجرا کنید و `HTTPS_PROXY=http://127.0.0.1:18080` بگذارید، بعد دیپلوی کنید.

یا اسکریپت `scripts/deploy.ps1` (با همان متغیرهای محیطی).

## تأیید نظرها (مدیریت)

نظرات جدید با وضعیت `pending` ثبت می‌شوند. برای انتشار/رد از طریق D1:

```powershell
npx -y wrangler@4 d1 execute mr-organico-db --remote --command "SELECT id, product_id, rating, comment, status FROM reviews WHERE status='pending';"
npx -y wrangler@4 d1 execute mr-organico-db --remote --command "UPDATE reviews SET status='approved' WHERE id=1;"
npx -y wrangler@4 d1 execute mr-organico-db --remote --command "UPDATE reviews SET status='rejected' WHERE id=2;"
```

امتیاز باشگاه مشتریان: فیلد `users.points` — فعلاً دستی (مثلاً بعد از تحویل سفارش) با SQL افزایش می‌یابد؛ خودکارسازی در فاز بعد.

## به‌روزرسانی محصولات

داده محصولات در `frontend/assets/products.json` است (تبدیل‌شده از `F:\Mr Organico\js\products.js`).
برای بازتولید:

```powershell
& 'F:\Tools\node\node-v22.23.3-win-x64\node.exe' -e "const fs=require('fs');const src=fs.readFileSync('F:/Mr Organico/js/products.js','utf8');eval(src.replace('const CATEGORIES','globalThis.CATEGORIES').replace('const PRODUCTS','globalThis.PRODUCTS'));const out={categories:globalThis.CATEGORIES,products:globalThis.PRODUCTS.map(p=>({...p,img:'/assets/images/'+p.img.split('/').pop()}))};fs.writeFileSync('F:/Mr Organico/organico-cloudflare/frontend/assets/products.json',JSON.stringify(out,null,1));console.log(out.products.length)"
```

## فازهای بعدی

1. **دامنه اصلی:** بعد از تأیید نهایی، دامنه به Worker وصل می‌شود؛ همزمان مشکل TTL پایین DNS پارس‌پک (از گزارش قبلی) هم باید اصلاح شود و canonical/OG/sitemap با دامنه نهایی جایگزین شوند.
2. **ورود با کد پیامکی OTP** (نیاز به پنل پیامک) و پنل مدیریت اختصاصی برای تأیید نظرات و امتیازدهی خودکار باشگاه.
3. **پرداخت آنلاین:** پس از دریافت اینماد، درگاه (مثلاً زرین‌پال/زیبال) به بک‌اند وصل می‌شود و دکمه واتساپ جای خود را به پرداخت می‌دهد.
4. عکس برای نظرات روی R2 — نیازمند فعال‌سازی یک‌باره R2 از داشبورد کلودفلر (با API فعال نمی‌شود؛ کد 10042). تا آن زمان عکس‌های محصول داخل باندل Worker هستند و سایت کاملاً مستقل از Vercel است.

## وضعیت فعلی دیپلوی

- آدرس زنده: `https://organico.mr-organico.workers.dev` (Worker `organico` + دارایی‌های استاتیک داخل همان Worker؛ عکس‌های محصول هم داخل باندل هستند، دیگر پروکسی به Vercel انجام نمی‌شود.)
- تست خودکار API انجام شده: ثبت‌نام، ورود، `/api/auth/me`، ثبت نظر (pending)، ثبت سفارش، `/api/club/me` و رد رمز اشتباه — همه سالم.
- داده تست: یک کاربر تست و یک نظر/سفارش تست در D1 ساخته شده و می‌تواند حذف شود.


## ?????? ??????
- ??? ????? ???? ?? GitHub Actions ???? ?????? ?????? ??? ??????? ???.
