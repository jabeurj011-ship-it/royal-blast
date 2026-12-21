# Royal Blast — Candy Swipe v11

إصلاحات هذه النسخة:
- اعتماد Pointer Events مع `setPointerCapture` لحساب الصف والعمود مباشرة من إحداثيات اللوحة (`getBoundingClientRect`) بدل `elementFromPoint` الذي كان يتعطل أحياناً على الشاشات اللمسية.
- إضافة `animateSwapAndCommit()` لتحريك المربعين المتجاورين فعلياً عبر `translate3d` قبل إتمام التبديل والتحقق من التطابق.
- رفع `z-index` للمربع المسحوب والمجاور لمنع اختفائهما تحت الخلايا المجاورة وتحديث الكاش إلى `?v=11`.
