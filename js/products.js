/* =========================================================
   Mr Organico — داده محصولات
   💡 برای تغییر قیمت/موجودی/توضیحات فقط همین فایل را ویرایش کنید.
   price و oldPrice به تومان هستند. img مسیر عکس محصول است.
   ========================================================= */

const CATEGORIES = {
  tobacco:    { name: 'توتون و برگ ارگانیک', icon: 'leaf' },
  tube:       { name: 'پوکه و فیلتر',        icon: 'filter' },
  accessory:  { name: 'پیپ و ادوات',         icon: 'pipe' },
};

const PRODUCTS = [
  /* ---------- توتون و برگ ارگانیک (15) ---------- */
  { id: 't01', cat: 'tobacco', img: 'assets/images/t01.webp', name: 'توتون چاپمن آلمانی وارداتی (سیگار)', kiloPrice: 6500000, badge: 'جدید', origin: 'آلمان',
    desc: 'برش یکدست و عطر اصیل آلمانی؛ تخمیر طبیعی بدون هیچ افزودنی شیمیایی. انتخابی بی‌نقص برای عاشقان سیگار دست‌ساز.' },
  { id: 't02', cat: 'tobacco', img: 'assets/images/t02.webp', name: 'توتون مالت کوبایی اصل (پیپ و سیگار)', kiloPrice: 6000000, origin: 'کوبا',
    desc: 'مایلتی غنی و دودی از مزارع کوبا؛ تعادل کمنظیری میان قدرت و نرمی برای مصرف پیپ و سیگار.' },
  { id: 't03', cat: 'tobacco', img: 'assets/images/t03.webp', name: 'توتون اشنویه ایرانی (اصیل)', searchTitle: 'قیمت توتون اشنویه ایرانی و خرید بر اساس وزن', kiloPrice: 3500000, badge: 'پیشنهاد ویژه', origin: 'ایران — اشنویه',
    desc: 'برگ اصیل اشنویه با خشک‌سازی سنتی و تخمیر کامل؛ رایحه خاکی و نوستالژیک توتون ایرانی قدیمی.' },
  { id: 't04', cat: 'tobacco', img: 'assets/images/t04.webp', name: 'شاه‌توتون ترکیه (اورجینال)', kiloPrice: 6000000, origin: 'ترکیه',
    desc: 'توتون شرقی معروف ترکیه با برگ‌های خوش‌عطر و رطوبت متعادل؛ مناسب مصرف‌کننده حرفه‌ای.' },
  { id: 't05', cat: 'tobacco', img: 'assets/images/t05.webp', name: 'توتون موش ترکیه طلایی (اورجینال)', kiloPrice: 4000000, badge: 'پیشنهاد ویژه', origin: 'ترکیه — موش',
    desc: 'از منطقه موش ترکیه؛ طعمی ملایم و شیرین با عطر طبیعی که به هیچ مواد افزودنی نیاز ندارد.' },
  { id: 't06', cat: 'tobacco', img: 'assets/images/t06.webp', name: 'توتون کاپیتان چرچیل وارداتی (سیگار و پیپ)', kiloPrice: 5000000, origin: 'وارداتی',
    desc: 'بلند ترکیبی با بدنه‌ای غنی و عطر وانیلی طبیعی؛ هم برای سیگار و هم برای پیپ عالی است.' },
  { id: 't07', cat: 'tobacco', img: 'assets/images/t07.webp', name: 'توتون کوبایی رشته‌ای (اورجینال)', kiloPrice: 4500000, badge: 'پیشنهاد ویژه', origin: 'کوبا',
    desc: 'برش رشته‌ای دستی با برگ‌های بلند؛ سوخت یکنواخت و طعمی اصیل از دل کوبا.' },
  { id: 't08', cat: 'tobacco', img: 'assets/images/t08.webp', name: 'توتون مارلبرو آمریکایی (اورجینال)', kiloPrice: 4000000, prices: { 100:400000, 200:800000, 300:1200000 }, origin: 'آمریکا', strength: 'سنگین', aroma: 'خاکی و قوی', taste: 'بدنه قوی خاکی با عمق دودی', cut: 'متوسط', suitable: 'سیگار / پیپ',
    desc: 'پروفایل طعمی قوی و خاکی مشهور آمریکایی؛ برای کسانی که قدرت و عمق را می‌خواهند.' },
  { id: 't10', cat: 'tobacco', img: 'assets/images/t10.webp', name: 'توتون شمزین ترکیه (اورجینال)', kiloPrice: 4000000, origin: 'ترکیه',
    desc: 'توتون اصیل منطقه شمزین؛ خشک‌سازی آفتابی و طعمی متعادل که هرگز کهنه نمی‌شود.' },
  { id: 't11', cat: 'tobacco', img: 'assets/images/t11.webp', name: 'توتون دیویدوف (اورجینال)', kiloPrice: 5000000, origin: 'سوئیس',
    desc: 'لوکس‌ترین برند توتون دنیا؛ ظرافت سوئیسی، عطر ملایم و کیفیتی که نیاز به توصیف ندارد.' },
  { id: 't12', cat: 'tobacco', img: 'assets/images/t12.webp', name: 'توتون دانهیل وارداتی (سیگار و پیپ)', kiloPrice: 5500000, origin: 'وارداتی',
    desc: 'ترکیبی از ویرجینیا و برلی با تخمیر سرد؛ عمق و پیچیدگی‌ای که دانهیل را متمایز می‌کند.' },
  { id: 't13', cat: 'tobacco', img: 'assets/images/t13.webp', name: 'توتون تفلیس گرجستان (اورجینال)', kiloPrice: 4000000, origin: 'گرجستان',
    desc: 'برگ قوی و معطر از تپه‌های تفلیس؛ انتخابی اقتصادی با کیفیت شگفت‌زن‌کننده.' },
  { id: 't14', cat: 'tobacco', img: 'assets/images/t14.webp', name: 'توتون بی‌شمه ترکیه (وارداتی)', kiloPrice: 4500000, origin: 'ترکیه',
    desc: 'توتون شرقی با برش متوسط و رایحه گیاهی؛ ماندگاری عطر فوق‌العاده در بسته‌بندی زیپ‌دار.' },
  { id: 't15', cat: 'tobacco', img: 'assets/images/t15.webp', name: 'توتون خاص‌برگ برش ریز پولکی (اورجینال)', price: 5000000, oldPrice: 6020000, weight: '۱۰۰ گرم', origin: 'برگزیده',
    desc: 'برش پولکی ظریف از برگ‌های دست‌انتخاب؛ فرآیند سرد تخمیر، عطری عمیق و ماندگار می‌سازد.' },
  { id: 't16', cat: 'tobacco', img: 'assets/images/t16.webp', name: 'توتون اولیا اصل (Mac Baren)', kiloPrice: 4500000, origin: 'آلمان — Mac Baren',
    desc: 'از کارخانه افسانه‌ای Mac Baren آلمان؛ تعادل بی‌نظیر شیرینی و قدرت با بسته‌بندی اورجینال.' },

  /* ---------- پوکه و فیلتر (12) ---------- */
  { id: 'p01', cat: 'tube', img: 'assets/images/p01.webp', name: 'پوکه سیگار WRB کینگ‌سایز', price: 450000, badge: 'پرفروش', unit: 'بسته',
    desc: 'پوکه WRB کینگ‌سایز با کاغذ صاف و سوخت یکنواخت؛ انتخاب اول پیچ‌کارهای حرفه‌ای.' },
  { id: 'p02', cat: 'tube', img: 'assets/images/p02.webp', name: 'پوکه سیگار کارتل بلو کینگ‌سایز — بسته ۲۰۰ عددی', price: 550000, unit: 'بسته ۲۰۰ عددی',
    desc: 'کینگ‌سایز با فیلتر یکپارچه و مقاوم؛ مناسب پرکن‌های رومیزی و پرینت یکدست.' },
  { id: 'p03', cat: 'tube', img: 'assets/images/p03.webp', name: 'پوکه سیگار قهوه‌ای کینگ‌سایز برند استارت — بسته ۲۰۰ عددی', price: 1200000, unit: 'بسته ۲۰۰ عددی',
    desc: 'پوکه قهوه‌ای استارت سوپر براون با کاغذ مات و فیلتر استاندارد؛ تجربه‌ای ثابت و اصیل در هر سیگار.' },
  { id: 'p04', cat: 'tube', img: 'assets/images/p04.webp', name: 'پوکه سیگار قرمز ۱۵ میل پریستون — بسته ۲۰۰ عددی', price: 350000, unit: 'بسته ۲۰۰ عددی',
    desc: 'پوکه ۱۵ میل پریستون با کاغذ نازک و فیلتر متراکم؛ بهترین نسبت کیفیت به قیمت.' },
  { id: 'p05', cat: 'tube', img: 'assets/images/p05.webp', name: 'پوکه سیگار پریستون فیلتر سفید ۱۵ میل', price: 350000, unit: 'بسته',
    desc: 'نسخه فیلتر سفید پریستون؛ ظاهری تمیز و کشش نرم برای مصرف روزانه.' },
  { id: 'p06', cat: 'tube', img: 'assets/images/p06.webp', name: 'پوکه سیگار پریستون ۲۲ میل فیلتر سفید کینگ‌سایز — بسته ۲۰۰ عددی', price: 380000, unit: 'بسته ۲۰۰ عددی',
    desc: 'فیلتر بلند ۲۲ میل برای عبور بیشتر دود از لایه فیلتر؛ تجربه‌ای ملایم‌تر با کاغذ سفید درخشان.' },
  { id: 'p07', cat: 'tube', img: 'assets/images/p07.webp', name: 'پوکه سیگار فیلتر قرمز ۱۵ میل استادیوم — بسته ۲۰۰ عددی (اورجینال)', price: 500000, unit: 'بسته ۲۰۰ عددی',
    desc: 'استادیوم اورجینال با مهر ضمانت؛ استانداردترین پوکه بازار از نظر یکنواختی برش.' },
  { id: 'p08', cat: 'tube', img: 'assets/images/p08.webp', name: 'پوکه سیگار اسلیم برند استارت — بسته ۲۰۰ عددی', price: 500000, unit: 'بسته ۲۰۰ عددی',
    desc: 'پوکه اسلیم ظریف برند استارت با فیلتر نارنجی کلاسیک؛ کششی نرم و یکنواخت.' },
  { id: 'p09', cat: 'tube', img: 'assets/images/p09.webp', name: 'پوکه سیگار مشکی کینگ‌سایز برند استارت — بسته ۲۰۰ عددی', badge: 'جدید', price: 950000, unit: 'بسته ۲۰۰ عددی',
    desc: 'پوکه مشکی استارت سوپر بلک با حلقه طلایی؛ ظاهری لاکچری و کاغذی با سوخت یکنواخت.' },
  { id: 'p10', cat: 'tube', img: 'assets/images/p10.webp', name: 'پوکه سیگار کارتل اسلیم — بسته ۲۰۰ عددی', badge: 'جدید', price: 600000, unit: 'بسته ۲۰۰ عددی',
    desc: 'پوکه اسلیم کارتل با فیلتر استاندارد و کاغذ نازک؛ برای عاشقان نخ‌های ظریف و کشش نرم.' },
  { id: 'p11', cat: 'tube', img: 'assets/images/p11.webp', name: 'پوکه سیگار مک کینگ‌سایز — بسته ۲۰۰ عددی', badge: 'جدید', price: 650000, unit: 'بسته ۲۰۰ عددی',
    desc: 'پوکه مک ۸۴ میل با فیلتر یکپارچه و کیفیت ساخت بالا؛ انتخابی اقتصادی و مطمئن برای پرکن‌های رومیزی.' },
  { id: 'p12', cat: 'tube', img: 'assets/images/p12.webp', name: 'پوکه سیگار استارت کینگ‌سایز — بسته ۲۰۰ عددی', badge: 'جدید', price: 450000, unit: 'بسته ۲۰۰ عددی',
    desc: 'پوکه استارت کینگ‌سایز با فیلتر نارنجی و کاغذ بنفش برند؛ کیفیت ثابت و سوخت یکنواخت.' },

  /* ---------- پیپ و ادوات (16) ---------- */
  { id: 'a01', cat: 'accessory', img: 'assets/images/a01.webp', name: 'رول پیچ فلزی', price: 450000, unit: 'عدد',
    desc: 'رول پیچ فلزی دستی با غلتک‌های مقاوم؛ پیچیدن یکدست و بی‌دردسر در چند ثانیه.' },
  { id: 'a03', cat: 'accessory', img: 'assets/images/a03.webp', name: 'کیف سیگار چرمی ۲۰ نخی', price: 700000, unit: 'عدد',
    desc: 'چرم طبیعی دوخت‌دستی با ظرفیت ۲۰ نخ؛ محافظت کامل از رطوبت و له‌شدگی.' },
  { id: 'a07', cat: 'accessory', sub: 'holder', img: 'assets/images/a07.webp', name: 'چوب سیگار مگنتی (اورجینال)', price: 600000, unit: 'عدد',
    desc: 'اتصال مگنتی هوشمند برای جداسازی سریع؛ طراحی اورجینال و پرداخت آینه‌ای.' },
  { id: 'a10', cat: 'accessory', sub: 'holder', img: 'assets/images/a10.webp', name: 'چوب سیگار طرح سورنا', price: 450000, unit: 'عدد',
    desc: 'چوب سیگار سورنا با بدنه چوبی چندتکه و اتصال برنجی؛ الهام از نقش‌مایه‌های ایرانی.' },
  { id: 'a12', cat: 'accessory', sub: 'holder', img: 'assets/images/a12.webp', name: 'چوب سیگار دوسر برنجی چوب گردو', price: 350000, unit: 'عدد',
    desc: 'دو سر قابل استفاده در یک چوب از چوب گردو با اتصال برنجی؛ مقرون‌به‌صرفه و کاربردی.' },
  { id: 'a14', cat: 'accessory', sub: 'pipe', img: 'assets/images/a14.webp', name: 'پیپ پریستون مدل بلک‌وود (وارداتی)', price: 4000000, unit: 'عدد',
    desc: 'پیپ پریستون با بدنه چوبی مشکی مات و جعبه چرمی اختصاصی؛ استاندارد طلایی پیپ.' },
  { id: 'a15', cat: 'accessory', sub: 'pipe', img: 'assets/images/a15.webp', name: 'پیپ پریستون مدل دارک‌وود (وارداتی)', price: 3600000, unit: 'عدد',
    desc: 'بدنه چوبی با رگه‌های گرم و رویه تیره براق؛ تعادل وزن و دست‌فرم بی‌نظیر.' },
  { id: 'a16', cat: 'accessory', sub: 'pipe', img: 'assets/images/a16.webp', name: 'پیپ پریستون مدل سایرس', price: 3700000, unit: 'عدد',
    desc: 'یکی از محبوب‌ترین مدل‌های پریستون؛ کاسه متوسط و کششی روان و خنک.' },
  { id: 'a21', cat: 'accessory', img: 'assets/images/a21.webp', name: 'کاغذ سیگار الشام بدون چسب', badge: 'جدید', price: 80000, unit: 'بسته',
    desc: 'کاغذ سنتی الشام بدون چسب و بدون هیچ ماده افزوده؛ تجربه‌ای اصیل برای پیچ دستی طبیعی.' },
  { id: 'a22', cat: 'accessory', img: 'assets/images/a22.webp', name: 'کاغذ سیگار الشراء پاکتی', badge: 'جدید', price: 50000, unit: 'بسته',
    desc: 'کاغذ سیگار پاکتی برند الشراء با برش یکدست و سوخت آرام؛ مناسب مصرف روزانه و پیچ دستی.' },
  { id: 'a23', cat: 'accessory', sub: 'holder', img: 'assets/images/a23.webp', name: 'چوب سیگار فیلتردار ساندا', badge: 'جدید', price: 380000, unit: 'عدد',
    desc: 'چوب سیگار فیلتردار برند ساندا با بدنه فلزی و پرداخت تمیز؛ خنکی بیشتر دود در هر پک.' },
  { id: 'a24', cat: 'accessory', sub: 'holder', img: 'assets/images/a24.webp', name: 'چوب سیگار طرح کلاسیک دوتیکه', badge: 'جدید', price: 550000, unit: 'عدد',
    desc: 'چوب سیگار کلاسیک دوتیکه با بدنه چوبی پرداخت‌شده و اتصال برنجی؛ ظاهری شیک و تجربه‌ای لذت‌بخش.' },
  { id: 'a25', cat: 'accessory', img: 'assets/images/a25.webp', name: 'خشابی دستی اسلیم (پوکه‌پرکن دستی)', badge: 'جدید', price: 450000, unit: 'دستگاه',
    desc: 'پوکه‌پرکن دستی مخصوص پوکه‌های اسلیم با بدنه مقاوم؛ پر کردن سریع و تمیز بدون چروک کاغذ.' },
  { id: 'a26', cat: 'accessory', img: 'assets/images/a26.webp', name: 'خشابی دستی کینگ‌سایز', badge: 'جدید', price: 400000, unit: 'دستگاه',
    desc: 'پوکه‌پرکن دستی کینگ‌سایز با فشار یکنواخت؛ پر کردن حرفه‌ای پوکه در خانه.' },
  { id: 'a27', cat: 'accessory', sub: 'pipe', img: 'assets/images/a27.webp', name: 'فیلتر پیپ اورجینال (Dr. Perl Junior)', badge: 'جدید', price: 300000, unit: 'بسته',
    desc: 'فیلتر پیپ Dr. Perl Junior برند VAUEN آلمان با ذغال فعال؛ دودی خنک‌تر و تمیزتر برای پیپ شما.' },
  { id: 'a28', cat: 'accessory', img: 'assets/images/a28.webp', name: 'کیف سیگار چرمی ۱۶ تایی', badge: 'جدید', price: 600000, unit: 'عدد',
    desc: 'کیف سیگار چرمی ظرفیت ۱۶ نخ با بدنه استیل محکم؛ محافظت کامل در جیب یا کیف.' },
  { id: 'a29', cat: 'accessory', img: 'assets/images/a29.jpg', name: 'رول‌پیچ فلزی گیزه بزرگ (تنظیم‌شونده ۶ و ۸ میل)', badge: 'جدید', price: 750000, unit: 'دستگاه',
    desc: 'رول‌پیچ فلزی گیزه بزرگ (Gizeh) با بدنه استیل مقاوم و مکانیسم تنظیم‌شونده، امکان پیچیدن سیگار در دو سایز ۶ میل (اسلیم) و ۸ میل (کینگ‌سایز) را فراهم می‌کند. دارای محفظه نگهداری توتون و کاغذ، جنس فلزی با دوام و طراحی ارگونومیک. ساخت آلمان (تحت لیسانس)، کیفیت ساخت عالی، مناسب برای استفاده روزانه. با این دستگاه به‌راحتی و با دقت بالا سیگارهای یکنواخت و حرفه‌ای بپیچید.',
    origin: 'آلمان (تحت لیسانس)' },
];

/* 👑 ویژه‌های صفحه اصلی (شناسه‌ها) */
const FEATURED = ['t03', 't02', 'a14', 't01', 'a01', 'p07'];

/* 🌀 گروه‌های تصاویر شناور هیرو — ۷ دسته × ۷ تصویر */
const PARTICLE_GROUPS = {
  group1: { name: 'توتون پریمیوم', imgs: [
    'assets/images/t01.webp', 'assets/images/t02.webp', 'assets/images/t04.webp',
    'assets/images/t06.webp', 'assets/images/t11.webp', 'assets/images/t12.webp', 'assets/images/t16.webp'
  ]},
  group2: { name: 'توتون سنتی و ایرانی', imgs: [
    'assets/images/t03.webp', 'assets/images/t05.webp', 'assets/images/t07.webp',
    'assets/images/t08.webp', 'assets/images/t10.webp', 'assets/images/t13.webp', 'assets/images/t15.webp'
  ]},
  group3: { name: 'توتون ترکیه و شرقی', imgs: [
    'assets/images/t14.webp', 'assets/images/hero-tobacco.webp', 'assets/images/leaf-cigars.webp',
    'assets/images/leaf-hanging.webp', 'assets/images/tobacco-pile.webp', 'assets/images/cartel-big.webp', 'assets/images/cut-tobacco.webp'
  ]},
  group4: { name: 'پوکه و فیلتر', imgs: [
    'assets/images/p01.webp', 'assets/images/p02.webp', 'assets/images/p04.webp',
    'assets/images/p07.webp', 'assets/images/p09.webp', 'assets/images/p10.webp', 'assets/images/p12.webp'
  ]},
  group5: { name: 'پیپ و ادوات چوبی', imgs: [
    'assets/images/a14.webp', 'assets/images/a15.webp', 'assets/images/a16.webp',
    'assets/images/a27.webp', 'assets/images/p05.webp', 'assets/images/p08.webp', 'assets/images/p11.webp'
  ]},
  group6: { name: 'ادوات برنجی و فلزی', imgs: [
    'assets/images/a10.webp', 'assets/images/a12.webp', 'assets/images/a23.webp',
    'assets/images/a24.webp', 'assets/images/a01.webp', 'assets/images/a25.webp', 'assets/images/a26.webp'
  ]},
  group7: { name: 'کاغذ، کیس و لوازم جانبی', imgs: [
    'assets/images/a21.webp', 'assets/images/a22.webp', 'assets/images/a28.webp',
    'assets/images/a03.webp', 'assets/images/p03.webp', 'assets/images/p06.webp', 'assets/images/a07.webp'
  ]}
};

/* 🔍 کلیدواژه‌های SEO انگلیسی — زیر توضیحات توتون‌ها نمایش داده می‌شود */
const SEO_TXT = {
  t01: 'Mr Organico — Organic German Tobacco • Additive-Free Cigarette Blend',
  t02: 'Mr Organico — Organic Cuban Malt Tobacco • Natural Pipe & Cigarette Blend',
  t03: 'Mr Organico — Iranian Organic Tobacco (Oshnavieh) • Traditional Fermentation',
  t04: 'Mr Organico — Turkish Oriental Tobacco • Premium Organic Blend',
  t05: 'Mr Organico — Mus Turkish Organic Tobacco • Sun-Cured, Additive-Free',
  t06: 'Mr Organico — Captain Churchill Blend • Organic Tobacco for Pipe & Cigarette',
  t07: 'Mr Organico — Cuban Whole-Leaf String Tobacco • Hand-Processed',
  t08: 'Mr Organico — American Style Blend • Strong Organic Tobacco',
  t10: 'Mr Organico — Shemshin Turkish Tobacco • Sun-Dried Oriental Leaf',
  t11: 'Mr Organico — Virginia Davidoff Style • Premium Organic Pipe Tobacco',
  t12: 'Mr Organico — Dunhill Style Virginia & Burley • Cold Fermented Blend',
  t13: 'Mr Organico — Tbilisi Georgian Leaf • Strong Aromatic Organic Tobacco',
  t14: 'Mr Organico — Bishme Turkish Oriental Tobacco • Zip-Fresh Packaging',
  t15: 'Mr Organico — Fine Flake Cut Tobacco • Cold-Fermented Organic Leaf',
  t16: 'Mr Organico — Mac Baren Style Virginia • Premium Organic Blend',
  n01: 'Mr Organico — Captain Black Cuba Red • Chocolate Aroma Pipe Tobacco',
  n02: 'Mr Organico — Captain Black Cuba Gold • Mild Pipe & Cigarette Tobacco',
  n03: 'Mr Organico — Winston Churchill Blend • Classic Balanced Organic Tobacco',
  n04: 'Mr Organico — Dutch Style Blend • Sweet Aromatic Organic Tobacco',
  n05: 'Mr Organico — Russian Style Blend • Light & Cool Organic Tobacco',
  n07: 'Mr Organico — Colombia Gold • 100% Natural Organic Leaf Tobacco',
  n08: 'Mr Organico — Colombia Black • Bold Organic Blend for Long Sessions',
  n09: 'Mr Organico — Ecuador Malt Tobacco • Sweet & Mild Luxury Cigarette Blend',
  n10: 'Mr Organico — Ecuador Malt Gold • Warm & Light Organic Blend',
  n11: 'Mr Organico — Gold Russian Style • Smooth Light Organic Blend',
  n12: 'Mr Organico — Winston American Style • Classic Balanced Organic Tobacco',
};

/* ---------- نظرات نمونه (برای صفحه محصول) ---------- */
const REVIEW_POOL = [
  { n: 'سهیل شریفی',   t: 'کیفیت واقعاً عالی بود و بسته‌بندی خیلی مرتب انجام شده بود. ارسال هم سریع به دستم رسید.', r: 5 },
  { n: 'کامران حسینی', t: 'برای اولین بار سفارش دادم؛ تنوع محصولات ارگانیک خیلی خوبه و مشخصه که اصل هستن. خرید راحت و مطمئن.', r: 5 },
  { n: 'آرمان مولائی',  t: 'چند بار خرید کردم و همیشه کیفیت عالی بوده. قیمت‌ها منطقیه و ارسال به موقع انجام میشه.', r: 4 },
  { n: 'سهند فیضی',     t: 'محصولی که گرفتم واقعاً تازه و باکیفیت بود. پک تست کنار سفارش خیلی جالب بود. قطعاً دوباره خرید می‌کنم.', r: 5 },
  { n: 'شهناز فرحمند',  t: 'از نظر قیمت خیلی رقابتیه و اصالت کالا مشخصه. پشتیبانی هم پاسخگو بود و سفارش سریع ارسال شد.', r: 5 },
  { n: 'بهراد کاظمی',   t: 'عطر و طعم دقیقاً همون چیزی بود که توضیح داده بودن. بسته‌بندی زیپ‌دار واقعاً عطر رو حفظ می‌کنه.', r: 5 },
  { n: 'مینا رضایی',    t: 'برای هدیه خریدم و خیلی ذوق‌زده شد. مشاوره تلفنی قبل خرید کمکم کرد درست انتخاب کنم.', r: 4 },
  { n: 'پویا صادقی',    t: 'نسبت به فروشگاه‌های دیگه تفاوت کیفیت کاملاً محسوسه. تجربه خرید حرفه‌ای بود.', r: 4 },
  { n: 'نگار احمدی',    t: 'ارسال به شهرستان کمتر از دو روز طول کشید و کالا سالم و بی‌نقص بود. ممنون از تیم پشتیبانی.', r: 5 },
  { n: 'کیوان مرادی',   t: 'مشخصات محصول روی سایت دقیق بود؛ همون چیزی بود که انتظار داشتم. پیشنهاد می‌کنم.', r: 4 },
];

/* ---------- توتون‌های کاتالوگ رسمی برند (مشخصات از مالک برند) ----------
   کدهای ref مطابق PDF مشتری است. قیمت‌ها پس از اعلام مشتری تنظیم می‌شود
   (callForPrice = نمایش «تماس برای قیمت»). عکس‌ها پس از ارسال مشتری اضافه می‌شود. */
PRODUCTS.push(
  { id: 'n01', ref: 't01', cat: 'tobacco', img: 'assets/images/n01.webp', kiloPrice: 6500000, name: 'توتون کاپیتان بلک کوبا رد (پیپ)',
    aroma: 'شکلاتی، گرم و دلنشین', taste: 'خاص و شکلاتی', strength: 'قوی', cut: 'متوسط', suitable: 'پیپ',
    desc: 'کاپیتان بلک کوبا رد؛ عطری شکلاتی، گرم و دلنشین با طعمی خاص و قدرتی قوی. انتخابی شاخص برای پیپ‌کش‌های اهل عمق و عطر ماندگار.' },
  { id: 'n02', ref: 't02', cat: 'tobacco', img: 'assets/images/n02.webp', kiloPrice: 7000000, name: 'توتون کاپیتان بلک کوبا گلد', searchTitle: 'توتون کاپیتان بلک گلد مدل کوبا؛ قیمت و وزن‌های عرضه',
    aroma: 'ملایم', taste: 'خاص و ملایم', strength: 'ملایم', cut: 'متوسط', suitable: 'سیگار / پیپ',
    desc: 'کاپیتان بلک کوبا گلد؛ عطری ملایم با طعمی خاص؛ نسخه‌ای ریزتر و ملایم‌تر از کاپیتان بلک قرمز — مناسب شروع روز و مصرف دوگانه پیپ و سیگار.' },
  { id: 'n03', ref: 't03', cat: 'tobacco', img: 'assets/images/n03.webp', kiloPrice: 5500000, name: 'توتون وینستون چرچیل',
    aroma: 'کلاسیک و متعادل', taste: 'بدنه‌ای متعادل با پایان‌بندی خاکی', strength: 'نیمه‌سنگین', cut: 'متوسط', suitable: 'سیگار / پیپ',
    desc: 'توتون وینستون چرچیل؛ تعادلی کلاسیک میان عطر و طعم متعادل اما با قدرت نیمه‌سنگین — برای مصرف‌کننده‌ای که بدنه را جدی می‌خواهد.' },
  { id: 'n04', ref: 't04', cat: 'tobacco', img: 'assets/images/n04.webp', kiloPrice: 5000000, name: 'توتون مارلبرو هلندی',
    aroma: 'شیرین', taste: 'شیرینی ملایم روی بدنه سنگین', strength: 'سنگین', cut: 'متوسط', suitable: 'سیگار',
    desc: 'مارلبرو هلندی؛ با عطر شیرین متمایز و قدرت سنگین — انتخابی برای عاشقان بدنه‌های قوی با پس‌زمینه شیرین.' },
  { id: 'n05', ref: 't05', cat: 'tobacco', img: 'assets/images/n05.webp', kiloPrice: 6000000, name: 'توتون مارلبرو روسی',
    aroma: 'خنک و گیاهی', taste: 'سبک و تمیز با پایان‌بندی خنک', strength: 'سبک', cut: 'ریز', suitable: 'سیگار',
    desc: 'مارلبرو روسی؛ سبک و با طبعی سرد — گزینه‌ای مناسب برای مصرف روزانه و کسانی که بدنه‌های خنک و سبک می‌پسندند.' },
  { id: 'n07', ref: 't07', cat: 'tobacco', img: 'assets/images/n07.webp', kiloPrice: 9500000, name: 'توتون کلمبیا گلد',
    aroma: 'طبیعی', taste: 'طبیعی', strength: 'ملایم رو به نیمه‌سنگین', cut: 'متوسط', suitable: 'سیگار / پیپ',
    desc: 'کلمبیا گلد؛ عطر و طعم کاملاً طبیعی بدون هیچ افزودنی؛ قدرتی ملایم رو به نیمه‌سنگین — نمونه‌ای خالص از برگ کلمبیا.' },
  { id: 'n08', ref: 't08', cat: 'tobacco', img: 'assets/images/n08.webp', kiloPrice: 10000000, name: 'توتون کلمبیا بلک',
    aroma: 'معمولی', taste: 'معمولی', strength: 'ملایم رو به سنگین', cut: 'معمولی', suitable: 'سیگار / پیپ',
    desc: 'کلمبیا بلک؛ برادر جدی‌تر کلمبیا گلد — عطر و طعم متعادل با قدرتی ملایم رو به سنگین برای نشست‌های طولانی.' },
  { id: 'n09', ref: 't09', cat: 'tobacco', img: 'assets/images/n09.webp', kiloPrice: 8500000, name: 'توتون مالت اکوادوری ساده',
    aroma: 'ملایم و بسیار خوشایند', taste: 'شیرین و ملایم', strength: 'ملایم', cut: 'رشته‌ای', suitable: 'سیگار',
    desc: 'مالت اکوادوری ساده؛ عطر ملایم و بسیار خوشایند با طعم شیرین و ملایم؛ برش رشته‌ای — انتخابی خاص برای سیگار لاکچری.' },
  { id: 'n10', ref: 't10', cat: 'tobacco', img: 'assets/images/n10.webp', kiloPrice: 9500000, name: 'توتون مالت اکوادوری گلد',
    aroma: 'گرم', taste: 'نرم و گرم با شیرینی ظریف', strength: 'سبک', cut: 'رشته‌ای', suitable: 'سیگار / پیپ',
    desc: 'مالت اکوادوری گلد؛ عطر گرم، بدنه سبک و برش رشته‌ای — با طبعی گرم که برای ساعات آرامش ساخته شده.' },
  { id: 'n11', ref: 't11', cat: 'tobacco', img: 'assets/images/n11.webp', kiloPrice: 5500000, name: 'توتون مارلبرو گلد روسی',
    aroma: 'ملایم و متعادل', taste: 'نرم و روان با شیرینی ظریف', strength: 'سبک', cut: 'متوسط', suitable: 'سیگار',
    desc: 'مارلبرو گلد روسی؛ نسخه سبک خانواده مارلبرو با طبعی گرم — نرم، روان و مناسب مصرف پیوسته.' },
  { id: 'n12', ref: 't03', cat: 'tobacco', img: 'assets/images/n12.webp', kiloPrice: 5000000, name: 'توتون وینستون آمریکایی',
    aroma: 'کلاسیک و متعادل', taste: 'بدنه‌ای متعادل با پایان‌بندی خاکی', strength: 'نیمه‌سنگین', cut: 'متوسط', suitable: 'سیگار / پیپ',
    desc: 'توتون وینستون آمریکایی؛ عطر و طعم کلاسیک با بدنه‌ای متعادل و قدرت نیمه‌سنگین — انتخابی مطمئن برای مصرف روزانه.' }
);

/* ---------- سیستم وزن و قیمت توتون‌های فله ---------- */
const W_OPTIONS = [50, 100, 200, 300, 500, 1000];
const W_LABEL = { 50:'۵۰ گرم', 100:'۱۰۰ گرم', 200:'۲۰۰ گرم', 300:'۳۰۰ گرم', 500:'نیم‌کیلو', 1000:'۱ کیلو' };

/* قیمت هر وزن: اولویت با قیمت دستی PDF، سپس فرمول‌ها.
   قیمت کیلویی: از kiloPrice یا (برای توتون‌های بسته‌ای قدیمی) قیمت × ۱۰ استخراج می‌شود
   فرمول ۵۰ گرمی: قیمت کیلویی تقسیم بر ۲۰ × ۱.۲ (خرده‌فروشی ۲۰٪ بیشتر) */
function kiloOf(p){
  return p.kiloPrice || (p.cat === 'tobacco' && p.price ? p.price * 10 : 0);
}
function priceFor(p, w){
  const kilo = kiloOf(p);
  if(kilo){
    const g = w || 100;
    if(p.prices && p.prices[g] != null) return p.prices[g];
    if(g === 1000) return kilo;
    if(g === 500)  return Math.round(kilo / 2000) * 1000;
    let v = kilo * g / 1000;
    if(g === 50) v *= 1.2;
    return Math.round(v / 1000) * 1000;
  }
  return p.price || 0;
}
const hasWeights = p => !!kiloOf(p);
const minWeightPrice = p => Math.min(...W_OPTIONS.map(g => priceFor(p, g)));

const catalogIds = new Set(PRODUCTS.map(p => p.id));
function productUrl(id){
  return catalogIds.has(id) ? `product-${id}.html` : `product.html?id=${encodeURIComponent(id)}`;
}
function shippingFor(subtotal){
  return subtotal >= 5000000 ? 0 : 80000;
}

if(typeof module !== 'undefined' && module.exports){
  module.exports = { PRODUCTS, CATEGORIES, W_OPTIONS, W_LABEL, priceFor, hasWeights, productUrl, shippingFor };
}
