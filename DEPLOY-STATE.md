# حالة النشر — المحقق هان

- الموقع: https://detective-han.onrender.com
- الريبو: https://github.com/kamelhany36/detective-han (public)
- Render service: srv-dcev06q9lscs73f68iog (خطة Free، $0) — auto-deploy من main
- مفتاح النشر: ~/.ssh/id_han (deploy key «han-deploy» على الريبو، write access)
- قاعدة البيانات: SQLite في data/han.db — على Free بتتمسح مع كل deploy

## اللي شغال
- الرئيسية + قائمة المراحل (1 مفتوحة، الباقي مقفول)
- صفحة القضية: أوض، فحص، كلام، ملف أدلة، أدوات، اتهام، نهاية
- لوحة المالك /owner (كود أول مرة) — قواعد + مراحل + محتوى
- 18/18 تست

## اللي لسه
1. نهاية الاتهام متجربتش لايف (محتاجة 6 أدلة).
2. صور المشاهد (من تاسك الشخصيات) — تتحط في public/img وتتظبط من `hero` و`image` في المحتوى.
3. واجهة إنجليزي.
4. دومين is-a.dev: PR على is-a-dev/register بمحتوى domains/detective-han.json يشاور على detective-han.onrender.com.
5. القصة والأحداث والإرشادات: من المالك بكرة (content/cases.json أو /owner).
