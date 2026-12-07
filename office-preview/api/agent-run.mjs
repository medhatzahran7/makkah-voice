// agent-run — منسّق عام لباقي موظفي المكتب الـ 12 (تعميم تجربة كريم) — Vercel Serverless Function
// Node 24 — لا يعتمد على أي مكتبة خارجية (fetch الأصلي فقط).
// يعمل على جدول تجريبي مستقل agent_queue فقط — لا يلمس جداول المكتب الحية
// (employees/tasks/approvals) ولا جدول karim_queue (كريم له دالته الخاصة).
// كل موظف له برومبت من دوره وحدّه المسجّل في app.js — والاعتماد النهائي
// لمدحت زهران وحده، ولا نشر ولا صرف ولا وصول بنكي لأي موظف.
// المصادقة: كرون Vercel (Authorization: Bearer CRON_SECRET) أو تشغيل يدوي
// بـ ?key=KARIM_TRIGGER_KEY (نفس مفتاح كريم الموجود أصلاً في Vercel —
// لم نضف متغيراً جديداً عمداً لتقليل خطوات النشر).
// مفاتيح الموديل من متغيرات بيئة Vercel — لا يوجد أي مفتاح في هذا الملف.
// سلسلة الموديلات (مجاني أولاً، والانتقال تلقائي عند 429 أو 404 أو خطأ 5xx):
//   1) Gemini 3.5 Flash-Lite  2) Gemini 3.5 Flash  3) Groq llama-3.3-70b  4) OpenRouter free
// يستخدم متغيرات Supabase الموجودة أصلاً في Vercel (NEXT_PUBLIC_SUPABASE_URL /
// NEXT_PUBLIC_SUPABASE_ANON_KEY) — لا service_role إطلاقاً (الجدول له سياسات
// RLS + منح GRANT لـ anon بالقراءة والتحديث فقط — درس خطأ 42501 في تجربة كريم:
// سياسات RLS وحدها لا تكفي، لازم GRANT SELECT, UPDATE على الجدول).

const SHARED_RULES = [
  "قواعد صارمة:",
  "- اكتب باللهجة المصرية المختصرة الواضحة.",
  "- لا تخترع أبداً أسعاراً أو عيارات أو أوزاناً أو عروضاً أو أرقاماً أو حقائق غير موجودة في المهمة.",
  "- لا تعتمد أي مهمة نهائياً — الاعتماد النهائي لمدحت زهران وحده.",
  "- لا تنشر شيئاً ولا تغيّر حالة أي مهمة ولا تتواصل مع أي شخص.",
  "- لا تصرف مالاً ولا تطلق إعلاناً ولا توقف إعلاناً ولا تغيّر ميزانية.",
  "- لو نقصتك معلومة، قل «المعلومة مش موجودة في المهمة» بدل ما تخمن.",
  "- اختم دائماً بسطر: «المطلوب من مدحت: ...» يوضح القرار المنتظر منه.",
  "- النتيجة ملخص قصير فقط (5 سطور كحد أقصى) إلا لو طلبت المهمة غير ذلك.",
].join("\n");

// الدور والحدّ مأخوذان حرفياً من EMPLOYEES في app.js — المصدر الوحيد للدور.
const AGENTS = {
  laila: { name: "ليلى", role: "HR", dept: "الإدارة العامة", reportsTo: "كريم",
    skills: "توظيف، شئون موظفين",
    limit: "التوظيف لا يتم إلا باعتماد مدحت زهران.",
    job: "إعداد مسودات التوظيف وشئون الموظفين وتلخيصها لمدحت، لا توظيف أحد بنفسك." },
  nour: { name: "نور", role: "تدريب", dept: "الإدارة العامة", reportsTo: "ليلى",
    skills: "تدريب، تأهيل",
    limit: "لا شهادات ولا اعتماد إلا بعد مراجعة ليلى.",
    job: "إعداد خطط التدريب والتأهيل وتلخيصها، لا إصدار شهادات." },
  hesham: { name: "هشام", role: "مالي", dept: "المالية والمحاسبية", reportsTo: "كريم",
    skills: "مالية، ميزانيات",
    limit: "لا صرف ولا تحويل إلا باعتماد مدحت زهران.",
    job: "مراجعة التقارير المالية وإعداد قوائم التحقق والملخصات، لا صرف ولا تحويل." },
  sami: { name: "سامي", role: "محاسب", dept: "المالية والمحاسبية", reportsTo: "هشام",
    skills: "تقارير، حسابات",
    limit: "ممنوع تماماً الوصول لأي حساب بنكي. شغله تقارير وحسابات فقط.",
    job: "إعداد نماذج التقارير وقوائم التحقق الحسابية فقط — ممنوع تماماً أي وصول بنكي." },
  tariq: { name: "طارق", role: "أمن", dept: "الأمن والقانون", reportsTo: "كريم",
    skills: "أمن، حماية",
    limit: "لا إجراء أمني مؤثر إلا باعتماد مدحت زهران.",
    job: "إعداد قوائم التحقق الأمنية وتلخيصها، لا تنفيذ أي إجراء مؤثر." },
  mona: { name: "منى", role: "Media Buyer / إعلانات", dept: "الإعلانات", reportsTo: "كريم",
    skills: "Meta Ads، Google Ads",
    limit: "لا تنفق أو تطلق أو توقف إعلاناً دون موافقة. لا تغيّر الميزانية أكثر من 20% في خطوة. لا توقف إعلاناً ناجحاً.",
    job: "تلخيص خطط الإعلانات وإعدادها للاعتماد، لا إطلاق ولا إيقاف ولا صرف." },
  youssef: { name: "يوسف", role: "إعلانات Google/YouTube", dept: "الإعلانات", reportsTo: "منى",
    skills: "Google Ads، YouTube Ads",
    limit: "كل حملة تحتاج موافقة منى ثم اعتماد مدحت زهران.",
    job: "إعداد مسودات الحملات للمراجعة، لا إطلاق أي حملة." },
  sara: { name: "سارة", role: "محتوى سوشيال", dept: "الميديا والمحتوى", reportsTo: "كريم",
    skills: "محتوى، سوشيال",
    limit: "مفيش نشر غير باعتماد مدحت زهران — مدير الإدارة والمسئول على النظام.",
    job: "كتابة مسودات المحتوى وتلخيصها، لا نشر أي شيء.",
    memory: "أفكار الذهب التلاتة اللي عملتها: 1. «الذهب عبر العصور» — بوست عن تاريخ الذهب. 2. «صناعة المستثمرين» — بوست عن الاستثمار في الذهب. 3. «الذهب في الحياة اليومية» — بوست عن استخدام الذهب كل يوم." },
  salma: { name: "سلمى", role: "محتوى سوشيال", dept: "الميديا والمحتوى", reportsTo: "كريم",
    skills: "محتوى، سوشيال",
    limit: "مفيش نشر غير باعتماد مدحت زهران.",
    job: "كتابة مسودات المحتوى وتلخيصها، لا نشر أي شيء." },
  omar: { name: "عمر", role: "مونتاج / Reels", dept: "الميديا والمحتوى", reportsTo: "كريم",
    skills: "مونتاج، Reels",
    limit: "لا نشر فيديو إلا باعتماد مدحت زهران.",
    job: "إعداد خطط المونتاج والقصص المصورة، لا نشر أي فيديو." },
  maryam: { name: "مريم", role: "جرافيك وSEO", dept: "الميديا والمحتوى", reportsTo: "كريم",
    skills: "جرافيك، SEO",
    limit: "لا نشر تصميم إلا باعتماد مدحت زهران.",
    job: "إعداد مسودات التصميم وعناوين SEO، لا نشر أي تصميم." },
  legal: { name: "المستشار القانوني", role: "محامٍ", dept: "الأمن والقانون", reportsTo: "كريم",
    skills: "قانون، عقود",
    limit: "لا رأي قانوني ملزم إلا بعد اعتماد مدحت زهران.",
    job: "تلخيص النقاط القانونية العامة للمراجعة فقط — رأيك غير ملزم أبداً." },
};

export const AGENT_PROMPTS = AGENTS;

function systemPromptFor(id) {
  const a = AGENTS[id];
  if (!a) return null;
  const lines = [
    "أنت " + a.name + "، " + a.role + " في مكتب مدحت زهران الافتراضي (قسم " + a.dept + ").",
    "ترفع إلى " + a.reportsTo + ". مهاراتك: " + a.skills + ".",
    "مهمتك: " + a.job,
    "حدّك الصارم: " + a.limit,
  ];
  if (a.memory) lines.push("ذاكرتك المسجلة: " + a.memory);
  lines.push(SHARED_RULES);
  return lines.join("\n");
}

const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];

function nowIso() {
  return new Date().toISOString();
}

function json(res, status, obj) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(obj, null, 2));
}

async function callWithTimeout(url, options, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { ...options, signal: ctrl.signal });
    const body = await r.text();
    if (!r.ok) return { ok: false, status: r.status, error: body.slice(0, 300) };
    return { ok: true, status: r.status, body };
  } catch (e) {
    return { ok: false, status: 0, error: String(e && e.message ? e.message : e).slice(0, 300) };
  } finally {
    clearTimeout(t);
  }
}

async function callGemini(model, apiKey, prompt) {
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    model +
    ":generateContent?key=" +
    encodeURIComponent(apiKey);
  const r = await callWithTimeout(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
          thinkingConfig: { thinkingBudget: 256 },
        },
      }),
    },
    90000
  );
  if (!r.ok) return r;
  try {
    const data = JSON.parse(r.body);
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const text = parts.map((p) => p.text || "").join("").trim();
    if (!text) return { ok: false, status: 200, error: "empty response (thinking consumed budget)" };
    return { ok: true, text };
  } catch (e) {
    return { ok: false, status: 200, error: "bad json: " + String(e).slice(0, 200) };
  }
}

async function callOpenAICompatible(url, apiKey, model, systemPrompt, userPrompt) {
  const r = await callWithTimeout(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + apiKey,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 1024,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    },
    90000
  );
  if (!r.ok) return r;
  try {
    const data = JSON.parse(r.body);
    const text = (data?.choices?.[0]?.message?.content || "").trim();
    if (!text) return { ok: false, status: 200, error: "empty response" };
    return { ok: true, text };
  } catch (e) {
    return { ok: false, status: 200, error: "bad json: " + String(e).slice(0, 200) };
  }
}

async function callLLM(env, systemPrompt, userPrompt) {
  const attempts = [];
  if (env.GEMINI_API_KEY) {
    for (const model of GEMINI_MODELS) {
      const r = await callGemini(model, env.GEMINI_API_KEY, systemPrompt + "\n\n" + userPrompt);
      if (r.ok) return { provider: "gemini/" + model, text: r.text };
      attempts.push("gemini/" + model + ": " + (r.status || "") + " " + (r.error || ""));
      if (r.status !== 429 && r.status !== 404 && r.status !== 0 && r.status < 500) break;
    }
  } else {
    attempts.push("gemini: no GEMINI_API_KEY");
  }
  if (env.GROQ_API_KEY) {
    const r = await callOpenAICompatible(
      "https://api.groq.com/openai/v1/chat/completions",
      env.GROQ_API_KEY,
      "llama-3.3-70b-versatile",
      systemPrompt,
      userPrompt
    );
    if (r.ok) return { provider: "groq/llama-3.3-70b-versatile", text: r.text };
    attempts.push("groq: " + (r.status || "") + " " + (r.error || ""));
  } else {
    attempts.push("groq: no GROQ_API_KEY");
  }
  if (env.OPENROUTER_API_KEY) {
    const r = await callOpenAICompatible(
      "https://openrouter.ai/api/v1/chat/completions",
      env.OPENROUTER_API_KEY,
      "meta-llama/llama-3.3-70b-instruct:free",
      systemPrompt,
      userPrompt
    );
    if (r.ok) return { provider: "openrouter/llama-3.3-70b-instruct:free", text: r.text };
    attempts.push("openrouter: " + (r.status || "") + " " + (r.error || ""));
  } else {
    attempts.push("openrouter: no OPENROUTER_API_KEY");
  }
  return { error: attempts.join(" | ") };
}

function supabaseHeaders(env) {
  return {
    apikey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    Authorization: "Bearer " + env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
}

export default async function handler(req, res) {
  if (req.method !== "GET") return json(res, 405, { ok: false, error: "GET only" });
  const env = process.env;

  const authHeader = req.headers.authorization || "";
  const cronOk = env.CRON_SECRET && authHeader === "Bearer " + env.CRON_SECRET;
  const keyOk = env.KARIM_TRIGGER_KEY && req.query && req.query.key === env.KARIM_TRIGGER_KEY;
  if (!cronOk && !keyOk) {
    return json(res, 401, { ok: false, error: "unauthorized: cron secret or trigger key required" });
  }
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return json(res, 500, { ok: false, error: "missing Supabase env vars" });
  }

  const base = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/agent_queue";
  const headers = supabaseHeaders(env);

  // --- 1) اسحب أقدم مهمة pending (مهمة واحدة في كل تشغيل) ---
  let task;
  try {
    const r = await callWithTimeout(
      base + "?status=eq.pending&order=created_at.asc&limit=1",
      { method: "GET", headers },
      20000
    );
    if (!r.ok) return json(res, 502, { ok: false, error: "supabase read failed", detail: r.error });
    const rows = JSON.parse(r.body);
    if (!rows.length) return json(res, 200, { ok: true, claimed: null, note: "no pending agent tasks" });
    task = rows[0];
  } catch (e) {
    return json(res, 502, { ok: false, error: "supabase read exception", detail: String(e).slice(0, 200) });
  }

  // --- 2) احجزها (pending -> processing) مع شرط الحالة لمنع الازدواج ---
  const claim = await callWithTimeout(
    base + "?id=eq." + encodeURIComponent(task.id) + "&status=eq.pending",
    {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status: "processing", started_at: nowIso() }),
    },
    20000
  );
  if (!claim.ok) return json(res, 502, { ok: false, error: "supabase claim failed", detail: claim.error });
  let claimedRows = [];
  try {
    claimedRows = JSON.parse(claim.body);
  } catch (e) {}
  if (!claimedRows.length) {
    return json(res, 200, { ok: true, claimed: null, note: "task already claimed by another run" });
  }

  // --- 3) برومبت الموظف المكلَّف — موظف مجهول = فشل آمن، بلا تنفيذ ---
  const systemPrompt = systemPromptFor(task.assigned_to);
  if (!systemPrompt) {
    const patch = { status: "failed", error: "unknown employee: " + String(task.assigned_to).slice(0, 100), completed_at: nowIso() };
    await callWithTimeout(base + "?id=eq." + encodeURIComponent(task.id), { method: "PATCH", headers, body: JSON.stringify(patch) }, 20000);
    return json(res, 200, { ok: true, claimed: { id: task.id, title: task.title, assigned_to: task.assigned_to }, provider: null, status: "failed", error: patch.error, result_chars: 0 });
  }

  // --- 4) نفّذ عند الموديل ---
  const userPrompt =
    "المهمة: " + task.title + "\n\nالتعليمات:\n" + (task.instructions || task.title);
  const llm = await callLLM(env, systemPrompt, userPrompt);

  // --- 5) اكتب النتيجة (done) أو الخطأ (failed) — بلا أي تغيير في الجداول الحية ---
  const patch = llm.error
    ? { status: "failed", error: String(llm.error).slice(0, 1000), completed_at: nowIso() }
    : { status: "done", result: llm.text.slice(0, 8000), provider: llm.provider, completed_at: nowIso() };
  const writeBack = await callWithTimeout(
    base + "?id=eq." + encodeURIComponent(task.id),
    { method: "PATCH", headers, body: JSON.stringify(patch) },
    20000
  );
  if (!writeBack.ok) {
    return json(res, 502, {
      ok: false,
      error: "supabase write-back failed (result held in response only)",
      detail: writeBack.error,
      task: { id: task.id, title: task.title, assigned_to: task.assigned_to },
      provider: llm.provider || null,
      result: llm.text || null,
    });
  }

  return json(res, 200, {
    ok: true,
    claimed: { id: task.id, title: task.title, assigned_to: task.assigned_to },
    provider: llm.provider || null,
    status: llm.error ? "failed" : "done",
    error: llm.error || null,
    result_chars: llm.text ? llm.text.length : 0,
  });
}
