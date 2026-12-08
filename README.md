<div align="center">

# حل مراجعة فلاتر العملي — Flutter Practical Revision

**صفحة مراجعة واحدة فيها حل سؤالين من امتحان فلاتر العملي، بكود Dart كامل ومقسّم خطوة خطوة، ومعاها ملف الأسئلة الأصلي.**

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![HTML](https://img.shields.io/badge/HTML5-e34f26)
![Dart](https://img.shields.io/badge/Dart-Flutter-0175c2)

<img src="docs/screenshots/home.png" alt="صفحة المراجعة: عنوان مراجعة لفلاتر، وأول سؤال شاشة تسجيل الدخول بكود Dart ملوّن" width="860">

</div>

## إيه ده؟

مراجعة سريعة قبل امتحان العملي في فلاتر. فيها سؤالين من الامتحان:

1. **شاشة تسجيل الدخول (Login Form)** — `AppBar` بعنوان، صورة خلفية مالِية الشاشة، و`Card` في النص جواها `TextField` للإيميل وكلمة السر وزر دخول.
2. **شاشة الملف الشخصي (Profile Page)** — بناء صفحة بيانات المستخدم من `Column` و`Card` و`CircleAvatar`، مع تنسيق وتوزيع صح.

كل سؤال محلول بكود Dart كامل جوه الصفحة، ومكتوب بنفس ترتيب الخطوات اللي بيطلبها السؤال.

الأسئلة نفسها موجودة في `Flutter Practical Revision.pdf` (8 صفحات)، فتقدر تقرا السؤال في الـPDF وتشوف الحل في الصفحة.

## اللي هتتعلمه منها

- **الفرق بين الـwidgets اللي بتتسأل في الامتحانات.** `Scaffold` و`AppBar` و`Card` و`Column` و`TextField` و`CircleAvatar` كل واحدة ليها دور محدد، والصفحة بتوضح مين بيحتوي مين، لأن ده بالظبط اللي بيتلخبط في العملي.
- **إزاي تحل السؤال بالخطوات اللي مكتوبة.** كل متطلب في السؤال (غيّر لون الـAppBar، حط صورة خلفية، اعمل Card في النص...) واخد سطر كود أو بلوك واضح، فتقدر تربط المطلوب بالتنفيذ.
- **إزاي تقرا كود Dart من غير IDE.** الكود ملوّن (Prism) وبنفس تنسيق المحرر، فتفرّق بين الـclass والـwidget بسهولة.
- **المراجعة السريعة قبل الامتحان.** الصفحة مبنية تتقرا في دقايق: عنوان لكل سؤال، وبعده الكود، ومفيش حشو.

## الميزات

- صفحة واحدة، من غير أي build step
- تلوين كود Dart بخط مونوسبيس
- وضع ليلي ونهاري، والاختيار محفوظ
- واجهة عربية RTL، والكود LTR جوه الصفحة
- ملف الأسئلة PDF مرفق مع الصفحة

## التقنيات

HTML5 وCSS3 وJavaScript بسيط، Prism لتلوين الكود، وخطوط Cairo وFira Code من Google Fonts.

## التشغيل

```bash
git clone https://github.com/youssef50505/flutter_exam_sol.git
cd flutter_exam_sol
```

افتح `index.html` في المتصفح. لو حبيت تشغّل سيرفر محلي:

```bash
python3 -m http.server 8000
# افتح http://localhost:8000
```

الـPDF جنب `index.html` في نفس المجلد، وبيتفتح من المتصفح على طول.

## بنية المشروع

```
index.html                        صفحة المراجعة (الحلول كاملة)
Flutter Practical Revision.pdf    ملف الأسئلة الأصلي، 8 صفحات
docs/screenshots/                 الصورة اللي فوق
```

## الترخيص

MIT — راجع [LICENSE](LICENSE).

المؤلف: Youssef Hassan.
