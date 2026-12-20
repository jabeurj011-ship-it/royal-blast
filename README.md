# Royal Blast v7 (Android Touch Swipe Fix)

إصلاحات هذه النسخة:
- إضافة `direction: ltr;` على الشبكة (`.board`) حتى يكون السحب لليمين واليسار مطابقاً لاتجاه إصبعك تماماً (كان `dir="rtl"` يعكس ترتيب الأعمدة).
- استبدال أحداث `pointer` بأحداث اللمس المباشرة (`touchstart` / `touchmove` / `touchend`) مع `{ passive: false }` و`e.preventDefault()` على حاوية اللوحة الثابتة لضمان عمل السحب على Chrome في Android.
- إضافة `?v=7` لروابط CSS/JS داخل `index.html` لتجاوز كاش المتصفح بعد الرفع إلى GitHub Pages.
