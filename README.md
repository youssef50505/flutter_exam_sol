<div align="center">

# مراجعة فلاتر العملي · Flutter Practical Revision

[![CI](https://github.com/youssef50505/flutter_exam_sol/actions/workflows/ci.yml/badge.svg)](https://github.com/youssef50505/flutter_exam_sol/actions/workflows/ci.yml)

**مراجعة عربية لعملي فلاتر: كل شاشة بشرح سطر بسطر، والكود نفسه ملوّن ومقروء.**

</div>

## إيه ده؟

صفحة واحدة بتجمع مراجعة أسئلة فلاتر العملية: كود Dart كامل لكل شاشة، وتحته شرح بالعربي لكل خاصية مهمة، مع ملاحظات على الأخطاء اللي بتتكرر. مفيدة قبل الامتحان العملي مباشرة: تقرا الكود، تفهم ليه مكتوب كده، وتفتكر التفاصيل اللي بتتنسي.

## الميزات

- **كود Dart ملوّن:** Prism مع قواعد اللغة، فالكلمات المفتاحية والأسماء واضحة في لمحة.
- **شرح لكل خاصية:** كل بلوك كود جنبه الكلام اللي يفهمك ليه استخدمنا `foregroundColor` أو `BoxFit.cover` أو `MainAxisSize.min`.
- **وضع ليلي ونهاري:** زر واحد، والاختيار محفوظ في المتصفح.
- **واجهة عربية RTL** بخط Cairo والكود بخط Fira Code.
- **بدون أي طلب لسيرفر خارجي:** الخطوط ومكتبة تلوين الكود كلهم جوه الموقع.

## لقطات الشاشة (Screenshots)

<img src="docs/screenshots/home.png" alt="الصفحة الرئيسية: عنوان المراجعة وأول قسم بشرحه" width="860">

*على الديسكتوب بعرض 1350 بكسل: الوضع الليلي، أول سؤال في المراجعة مع كود شاشة الدخول.*

<img src="docs/screenshots/light.png" alt="الوضع النهاري" width="520">

*نفس الصفحة بعد الضغط على زر الثيم: الوضع النهاري.*

<img src="docs/screenshots/mobile.png" alt="الشكل على الموبايل" width="240">

*على الموبايل بعرض 390 بكسل: نفس القسم بدون تمرير أفقي.*

## التشغيل

```bash
npm install     # مرة واحدة (أدوات البناء فقط)
npm run serve   # يبني dist/ ويخدمه على http://localhost:8080
```

## النشر في الإنتاج (Production)

```bash
npm ci
npm run build          # يكتب dist/
PORT=8080 npm start    # يخدم dist/ مع gzip وETag و/healthz
curl -s localhost:8080/healthz   # {"status":"ok","uptime":1}
```

البناء بيصغّر الصفحة بـ`html-minifier-terser` (بما فيها الـCSS والسكربت اللي جواها)، وبيبني Prism وقواعد لغة Dart من باكدج npm مثبّت بدل cdnjs، وبينسخ الخطوط. وبيفشل لو الصفحة فيها إيموجي أو أي أصل من سيرفر خارجي أو بلوكات الكود ضاعت أثناء التصغير.

نتيجة البناء الحالية:

| الملف | قبل | بعد | بعد gzip |
|---|---|---|---|
| `index.html` | 37,166 | 28,831 | 8,491 |
| `assets/prism.js` | 60,531 | 21,080 | 7,836 |
| `assets/prism.css` | 1,313 | 1,310 | 574 |
| `fonts/` (3 ملفات woff2) | 100,992 | 100,992 | — |
| **الإجمالي** | **200,002** | **152,213 (−24%)** | **16,901** |

### Docker

```bash
docker build -t flutter-revision .
docker run --rm -p 8080:8080 flutter-revision
```

صورة متعددة المراحل: `node:22-alpine` للبناء ثم `nginx:1.27-alpine` للتشغيل، وفيها `HEALTHCHECK` على `/healthz`.

### إعدادات

| المتغير | الافتراضي | الاستخدام |
|---|---|---|
| `PORT` | `8080` | بورت السيرفر (وسيرفر nginx داخل الصورة) |
| `HOST` | `0.0.0.0` | عنوان الاستماع |

انسخ `.env.example` إلى `.env`. الملف فيه أسماء المتغيرات فقط، بدون أي أسرار.

## الاختبارات

```bash
npm test
```

15 اختبار على البناء والسيرفر: إن البلوكين بتوع كود Dart موجودين بعد التصغير، مفيش أي رابط خارجي في الصفحة، Prism مبني من `prismjs@1.29.0` وجواه قواعد Dart والـ`highlightAll`، مفيش إيموجي، زر الثيم أيقونات SVG بتتبع الوضع، الصفحة المبنية أصغر من المصدر والتعليقات اتشالت، والخطوط مستضافة محليًا. وعلى السيرفر: `/healthz`، ضغط gzip، 304 مع `If-None-Match`، كاش طويل للأصول، ورفض المسارات الغلط والـPOST.

## البنية

```
index.html            الصفحة (الـCSS والسكربت بتاع الثيم جواها)
src/prism-entry.js    مدخل Prism: المكتبة + قواعد Dart من npm
fonts/                Cairo وFira Code مستضافة محليًا + fonts.css
build.mjs             تصغير الصفحة + بناء Prism + نسخ الخطوط + فحوصات
server.mjs            سيرفر ستاتيك للإنتاج مع gzip وETag و/healthz
nginx.conf            إعداد nginx داخل صورة Docker
tests/                اختبارات البناء والسيرفر
docs/screenshots/     صور الموقع اللي فوق
```

## لو عايز تعدّل

عدّل `index.html` مباشرة (الـCSS جوه `<style>` والسكربت في آخر الصفحة)، وبعدين:

```bash
npm run build
```

لو ضفت لغة تانية غير Dart في بلوكات الكود، ضيف قواعدها في `src/prism-entry.js` بنفس الطريقة.

## الترخيص

MIT، راجع [LICENSE](LICENSE).

المؤلف: Youssef Hassan.
