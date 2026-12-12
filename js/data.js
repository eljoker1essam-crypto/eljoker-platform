// ===== كتالوج الملفات المنشورة لكل الطلاب =====
// دي قائمة الملفات اللي كل زائر يقدر ينزّلها من الموقع.
// عشان تنشر ملف جديد لكل الطلاب على GitHub Pages:
//   1) ارفع الملف نفسه في مجلد files/ على GitHub.
//   2) انسخ أي بلوك { ... } من اللي تحت، والصقه قبل قوس الإغلاق ]،
//      وغيّر العنوان والمادة والنوع ومسار الملف.
// المادة (subjectId أو section القديم — الاتنين شغالين): معرف المادة اللي الملف تابع لها.
//   المواد الافتراضية في «كلية العلوم»: math رياضة | zoology علم حيوان | botany علم نبات
//   chemistry كيميا | food صناعة وأغذية | weather طبيعة وأرصاد جوية | society قضايا مجتمعية
//   لو ضفت كلية/مادة دائمة في بذرة js/store.js (SEED_FACULTIES/SEED_SUBJECTS)
//   استخدم معرف المادة الجديد هنا في subjectId.
// النوع (category): sections ملخصات سكاشن | lectures ملخصات محاضرات | mindmaps خرائط ذهنية
window.JOKER_CATALOG = [
  {
    title: 'ملخص تجريبي — رياضة (سكشن 1)',
    section: 'math',
    category: 'sections',
    description: 'ملف تجريبي لعرض شكل المنصة. استبدله بملخصك الحقيقي من GitHub.',
    path: 'files/sample-math.pdf',
    date: '2026-12-12',
    size: 860,
    isSample: true
  },
  {
    title: 'ملخص تجريبي — كيميا (محاضرة 1)',
    section: 'chemistry',
    category: 'lectures',
    description: 'ملف تجريبي لعرض شكل المنصة. استبدله بملخصك الحقيقي من GitHub.',
    path: 'files/sample-chemistry.pdf',
    date: '2026-12-12',
    size: 870,
    isSample: true
  },
  {
    title: 'ملخص تجريبي — علم حيوان (محاضرة 1)',
    section: 'zoology',
    category: 'lectures',
    description: 'ملف تجريبي لعرض شكل المنصة. استبدله بملخصك الحقيقي من GitHub.',
    path: 'files/sample-zoology.pdf',
    date: '2026-12-12',
    size: 866,
    isSample: true
  },
  {
    title: 'خريطة ذهنية تجريبية — رياضة',
    section: 'math',
    category: 'mindmaps',
    description: 'ملف تجريبي لعرض قسم الخرائط الذهنية. استبدله بخريطتك الحقيقية من GitHub.',
    path: 'files/sample-math.pdf',
    date: '2026-12-12',
    size: 860,
    isSample: true
  }
];
