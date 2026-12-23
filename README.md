# مملكة الألوان — COLOR KINGDOM v34

نسخة مطوّرة من لعبة المطابقة الأصلية، مع الحفاظ على محرك اللوحة واللمس والسحب.

## ما تم تطويره
- واجهة ملكية حديثة مستديرة بألوان الأزرق والذهبي ولمعان ثلاثي الأبعاد.
- 100 مرحلة موزعة على خمسة عوالم: القرية الملونة، غابة الأسرار، مملكة الجليد، بركان النار، وقلعة الساحر.
- مراحل زعماء كل عشر مراحل مع شريط صحة وهدف ضرر خاص.
- خريطة المملكة وفتح المراحل تدريجياً.
- عملات افتراضية ومكافأة يومية محفوظة محلياً.
- نافذة البطولة العالمية كتصميم أولي.
- حفظ التقدم والعملات والمكافأة اليومية في المتصفح.
- أدوات المطرقة والقنبلة وإعادة الترتيب وإعادة المرحلة.

## التشغيل
1. فك ضغط الملف.
2. ارفع جميع الملفات التالية إلى المجلد نفسه على الاستضافة: `index.html`, `style.css`, `game.js`, `levels.js`, `board.js`, `boosters.js`.
3. افتح `index.html` أو رابط الموقع بعد رفع الملفات.

## ما لم يتم تفعيله بعد
- البطولة المعروضة حالياً نموذج واجهة محلي؛ الترتيب العالمي الحقيقي يحتاج خادم حسابات وقاعدة بيانات وواجهات API للتحقق من النتائج ومكافحة الغش.
- لا توجد إعلانات حقيقية في نسخة الويب؛ دمج Google AdMob يحتاج نسخة Android وربط حساب AdMob وإعدادات التطبيق.
- حفظ التقدم الحالي محلي على الجهاز عبر `localStorage`، وليس مزامنة سحابية.
- الرسوم الحالية تستخدم CSS وSVG ورموزاً تعبيرية؛ لم تتم إضافة نماذج شخصيات ثلاثية الأبعاد متحركة بعد.

## فحص تقني
- تم فحص بناء JavaScript باستخدام `node --check`.
- تم إنشاء 100 مرحلة وخمسة عوالم و10 مراحل زعماء.
- تم اختبار إنشاء لوحات المراحل: لا تظهر تطابقات أولية تلقائية في الفحص.


## V18 – Swipe movement update
- Tiles track the player's finger continuously during a swipe.
- Neighbor tile moves in the opposite direction for a live swap preview.
- A valid swipe commits on release; short/invalid swipes return smoothly.
- Swap easing and drag feedback refined for a classic match-3 feel.


## V19 – Competition & Kingdom Update
- Added a local trophy/league progression system that awards points and XP for completed levels.
- Added a magical companion panel with locally saved levels and XP-based upgrades.
- Added a crystal-gate event that grants a local in-game reward after five completed levels.
- Expanded the main navigation to include creatures and events.
- Kept the existing match-3 board, boosters, drag/swipe behavior, levels, and local progress.
- The tournament panel now shows the player's locally accumulated league points and tier.

## V19 limitations
- League points, companion progression, and event progress are stored locally in the browser.
- No real global leaderboard, multiplayer matchmaking, accounts, server validation, or anti-cheat backend is included.
- No real-time PvP or cash prizes are implemented.


## V20 – Brighter tiles and soft empty slots
- Replaced dark-looking empty edge cells with subtle blue glass slots.
- Increased tile brightness, saturation, glossy highlights, depth, and colored glow.
- Preserved the existing board logic, swipe movement, matching, and competition features.


## V21 – All Levels Preview
- Added a dedicated "كل المراحل" menu with all 100 stages grouped into the five worlds.
- Every stage can be opened for preview, including locked stages.
- Preview mode does not award coins, trophies, XP, event progress, or unlock campaign stages.
- Added distinct board-frame color scenes for village, forest, ice, volcano, and wizard worlds.
- Normal campaign progression remains sequential and unchanged.


## V22 — تنويع المراحل
- استبدال نمط التوليد المتكرر بعشرة تخطيطات مختلفة للوحة تتناوب عبر المراحل.
- إضافة لوحات ذات فراغات ثابتة وأشكال هندسية مختلفة، مع اختلاف توزيع العشب والأهداف وعدد الحركات.
- الإبقاء على مراحل الزعماء كل عشر مراحل، مع تصاعد صحة الزعيم ومتطلبات المرحلة.
- إظهار رقم التحديث V22 أسفل عنوان اللعبة، وتحديث أرقام ملفات CSS/JS لمنع تحميل النسخة القديمة من الذاكرة المؤقتة.
- ما زالت آليات الأهداف المدعومة في هذه النسخة هي إزالة العشب ومواجهة الزعيم؛ الأنواع الجديدة مثل الجليد والقنابل المتحركة تحتاج برمجة مستقلة لاحقاً.


## V23 — إصلاح ظهور الصف الأخير
- ضبط أبعاد شبكة اللعب لتناسب ارتفاع مساحة اللوحة المتاحة.
- تثبيت ثمانية صفوف متساوية داخل الشبكة ومنع قص الصف الأخير على شاشات الهاتف.
- تقليل المسافات وبعض أحجام عناصر الواجهة على الشاشات القصيرة.
- تحديث رقم النسخة الظاهر تحت عنوان اللعبة إلى V23.


## V24 — إعادة تصميم بصري ملكي
- إعادة بناء مظهر الصفحة بطبقات بصرية أعمق: خلفية سماوية، إطار ملكي، زينة بيئية، وتوهج محيطي.
- تطوير شريط العنوان والمحفظة ومعلومات المرحلة والأدوات بأطر زجاجية وتدرجات وإضاءات أوضح.
- تحسين مظهر قطع اللعب لتبدو كبلورات لامعة ذات حواف وعمق وانعكاسات.
- إضافة إطار داخلي للوحة مع عنوان يتغير تلقائياً حسب العالم الحالي.
- الحفاظ على محرك المطابقة والسحب والأهداف والمراحل والأدوات دون تغيير منطق اللعب.
- الرسوم الحالية CSS/SVG ورموز؛ لم تُضف نماذج شخصيات ثلاثية الأبعاد أو رسومات بيئية مرسومة مستقلة.


## V24 movement hotfix
- Preserves the V24 layout, board width, tile size, colors, and level logic.
- Uses an independent floating visual copy while dragging; the actual tile remains in its grid slot.
- Finds the exact touched cell from the browser hit target rather than dividing the board rectangle, which can be inaccurate with grid gaps.
- Measures the actual center-to-center distance between neighboring cells for swap animation.
- Removes the enlarged drag/swap scaling and uses a smooth non-overshooting easing curve.
- JavaScript syntax checked; touch behavior still requires confirmation on the target Android device.


## V24.1 — tile size restoration
- Keeps the V24 frame width and board aspect ratio unchanged.
- Recovers usable tile area by reducing only internal padding and inter-cell gaps.
- Does not stretch the frame, alter the level layout, or change gameplay rules.


## V25 — حركة المطابقة والتساقط والألوان
- استبدال تقدير مسافة السقوط بقياس FLIP من موضع القطعة الحقيقي قبل تحديث اللوحة إلى موضعها الجديد.
- القطع الجديدة تدخل من أعلى حدود اللوحة، والقطع القديمة تهبط من مواضعها السابقة.
- مدد السقوط متناسبة مع مسافة الحركة مع فروق توقيت طفيفة لإظهار تساقط متتابع.
- تحسين تأثير إزالة القطع مع وميض بلوري قصير وتدرج اختفاء.
- رفع تشبع وتباين ألوان البلورات الأربع مع الحفاظ على أشكالها.
- توسيع إطار اللوحة إلى كامل المساحة المتاحة لاستعادة حجم الخانات.
- لا تغيير على قواعد المطابقة أو الأهداف أو تخطيطات المراحل.
- يلزم اختبار اللمس والرسوم على جهاز Android فعلي؛ فحص الصياغة لا يثبت الأداء البصري على كل هاتف.


## V26 — Compact mobile layout
- Reworked the six mobile navigation buttons into compact horizontal icon-and-label controls.
- Reduced excess vertical padding in the header, HUD, score strip, and booster dock on phone-sized screens.
- The saved vertical space is returned to the play area; board logic, tile dimensions, colors, levels, and matching rules are unchanged.
- Updated cache-busting versions to V26.
- Validation: JavaScript syntax checks passed. This package has not been device-tested on Android; verify on the target phone before treating the layout as final.


## V27 — Natural cascades and glowing color bonus
- Fixed falling-piece detection by comparing piece object identity before and after gravity. Newly generated pieces are animated from above even though render() consumes the old `dropped` marker.
- Replaced the abrupt transform transition with a FLIP-style fall animation, distance-based duration, small column stagger, and a restrained landing settle.
- Added exact 2x2 same-color square detection. Matching four pieces arranged as two on top and two directly beneath creates a glowing disco/color-clear bonus in the pivot cell.
- Swapping the glowing bonus with a normal piece clears every piece of the swapped piece's color across the board.
- The 2x2 bonus is separate from straight match-3 runs and five/six-piece cluster rewards.
- Validation: JavaScript syntax checks and focused board-rule tests passed. Real Android touch/animation testing is still required.

## V28 — Faster, more natural tile movement
- Replaced the previous 190–520 ms fall timing with 105–225 ms timing based on fall distance.
- Removed the per-column delay that made the board cascade appear to move slowly from side to side.
- Removed the extra bounce/overshoot keyframe so tiles settle cleanly.
- Disabled the competing CSS drop-in animation; FLIP is the single source of truth for gravity movement.
- Tightened swap transitions to 130 ms.
- Matching, bonus creation, and color-clear rules are unchanged from V27.
- JavaScript syntax validation passed. This is not a device test.


## V31 — Direct Swipe Movement Engine
- Replaced the previous floating drag-ghost / release-threshold input with a dedicated `SwipeMovement` class based on the user-provided interaction pattern.
- The selected tile now follows the finger directly; the adjacent tile moves in the opposite direction.
- A valid adjacent swap commits as soon as the drag reaches 50% of a cell, rather than waiting for pointer release.
- Short touches still call the existing tile-tap / booster behavior. Hammer and bomb tools remain integrated.
- The engine delegates the actual board swap and match resolution to the existing Game methods; gravity and cascade logic are not rewritten in this update.
- JavaScript syntax and ZIP integrity checks are required; real-device touch feel still needs user verification.


## V32 — Gravity + Cascade Engine
- Integrated `gravity-cascade.js` to run clear → gravity → match scan repeatedly until the board settles.
- Connected both normal matches and tool/booster clears to the same cascade resolver.
- Preserved the existing 2×2 disco bonus and the 5/6+ cluster boosters.
- Added `Board.applyGravity(sanitize = true)`; cascade resolution calls `applyGravity(false)` so newly formed matches are not erased before detection.
- Cascade checks begin after the actual fall animation duration; no extra artificial pause is inserted between cascade steps.
- JavaScript syntax and focused cascade logic tests passed; Android touch/visual testing remains required.


## V33 — Animation Synchronization Fix
- Replaced estimated cascade timers with Promise-based sequencing that waits for the actual clear and gravity animations to finish.
- Removed the competing `.pop-clear` CSS transition from the Web Animations API path; it previously animated the same transform/opacity properties at the same time.
- Gravity fall now resolves only when all tile animations have completed, before the next cascade scan begins.
- Preserves V32 board logic, swipe input, square 2×2 disco bonus, boosters, and level content.
- JavaScript and cascade logic checks pass; real Android touch/visual testing is still required.


## V34 — إصلاح دقة السحب والسقوط
- إصلاح سلوك رفع الإصبع: لا يتم تبديل القطع عند سحب قصير؛ يجب بلوغ نصف المسافة الفعلية بين مركزي الخانتين، ما لم يكن السحب قد اعتمد مسبقاً أثناء الحركة.
- إصلاح حساب بداية سقوط القطع الجديدة: أصبح محرك FLIP يقيس المسافة الحقيقية بين مركزي صفين متجاورين بعد الرسم، بدلاً من إضافة فجوة ثابتة غير مطابقة لتخطيط CSS.
- الحفاظ على أحجام القطع والألوان وقواعد المطابقة والـ2×2 Disco والـ100 مرحلة دون تغيير.
- الاختبارات: فحص صياغة جميع ملفات JavaScript، واختبار سحب أقل من نصف خانة/أكثر من نصف خانة، وفحص ربط الملفات وسلامة الأرشيف.
- لم يكتمل اختبار بصري في متصفح حقيقي أو على هاتف Android؛ يجب التحقق من الإحساس الحركي على الجهاز المستهدف.
