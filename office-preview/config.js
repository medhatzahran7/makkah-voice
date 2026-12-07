// إعدادات الاتصال بـ Supabase — مشروع "AI Employees Office"
// لا يوجد مفتاح anon محفوظ في مساحة العمل، فالمفتاح هنا خانة فارغة عمداً.
// ضع مفتاح anon العام (Public anon key) من لوحة Supabase:
// Dashboard → Project Settings → API → anon public
// ولا تضع أبداً مفتاح service_role هنا — هذا تطبيق ويب عام.
// بدون مفتاح يعمل التطبيق كاملاً بالبيانات المدمجة في app.js،
// وزرار "مزامنة من Supabase" يوضح أن المزامنة الحية معلّقة على إدخال المفتاح.
window.OFFICE_CONFIG = {
  SUPABASE_URL: "https://dkkpqstfnnkfxeaxyigc.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRra3Bxc3Rmbm5rZnhlYXh5aWdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4OTcyNjksImV4cCI6MjExMTQ3MzI2OX0.bYdl0PqHb2lj_8y3y34i46C6hsAi-R4nNDTkv-PQSjM"
};
