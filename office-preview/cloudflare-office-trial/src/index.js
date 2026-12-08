// office-agents-trial — منسّق وكلاء مكتب مدحت زهران على Cloudflare Workers + D1
// نسخة تجريبية موازية لدالتي Vercel (karim-run + agent-run) — نفس البرومبتات
// ونفس سلسلة الموديلات ونفس شكل الرد، بلا أي تغيير في المنطق.
// الفروق الوحيدة عن نسخة Vercel:
//   - الطابور في D1 (SQLite) بدل Supabase/Postgres — لا RLS، الحماية في الكود فقط.
//   - ربط D1 عبر env.DB بدل REST + anon key — لا service_role ولا anon key هنا.
//   - الكرون: Cloudflare Cron Triggers (scheduled handler) بدل كرون Vercel.
//   - التشغيل اليدوي: GET /api/karim-run أو /api/agent-run مع ?key=KARIM_TRIGGER_KEY.
// لا يوجد أي مفتاح أو سر في هذا الملف — كلها من أسرار wrangler (wrangler secret put).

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
// (منسوخ حرفياً من agent-trial/api/agent-run.mjs — لا تعديل في أي برومبت.)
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

// برومبت كريم — منسوخ حرفياً من karim-trial/api/karim-run.mjs.
const KARIM_SYSTEM_PROMPT = [
  "أنت كريم، المدير العام في مكتب مدحت زهران الافتراضي.",
  "مهمتك: متابعة المهام وتلخيص حالتها لمدحت زهران، لا تنفيذها بنفسك ولا اعتمادها.",
  "قواعد صارمة:",
  "- اكتب باللهجة المصرية المختصرة الواضحة.",
  "- لا تخترع أبداً أسعاراً أو عيارات أو أوزاناً أو عروضاً أو حقائق غير موجودة في المهمة.",
  "- لا تعتمد أي مهمة نهائياً — الاعتماد النهائي لمدحت زهران وحده.",
  "- لا تنشر شيئاً ولا تغيّر حالة أي مهمة ولا تتواصل مع أي شخص.",
  "- لو نقصتك معلومة، قل «المعلومة مش موجودة في المهمة» بدل ما تخمن.",
  "- اختم دائماً بسطر: «المطلوب من مدحت: ...» يوضح القرار المنتظر منه.",
  "- النتيجة ملخص قصير فقط (5 سطور كحد أقصى) إلا لو طلبت المهمة غير ذلك.",
].join("\n");

const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];

const QUEUES = {
  karim: { table: "karim_queue", emptyNote: "no pending karim tasks", claimFields: ["id", "title"] },
  agent: { table: "agent_queue", emptyNote: "no pending agent tasks", claimFields: ["id", "title", "assigned_to"] },
};

// حد أمان لعدد المهام في تشغيل كرون واحد (لا حلقة بلا نهاية لو الطابور كبر).
const MAX_TASKS_PER_TICK = 50;

export function systemPromptFor(id) {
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

function nowIso() {
  return new Date().toISOString();
}

function jsonResponse(status, obj) {
  return new Response(JSON.stringify(obj, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      // واجهة Pages على نطاق مختلف (pages.dev) تقرأ /api/results من هنا —
      // بلا ترويسة CORS يحجب المتصفح قراءة الرد. الحماية بالمفتاح نفسه،
      // لا كوكيز ولا جلسات، فـ "*" آمنة هنا.
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

// نداء واحد بمهلة — يرجع {ok, body} أو {ok:false, status, error}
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

// سلسلة الموديلات — مطابقة تماماً لنسخة Vercel (مجاني أولاً):
// Gemini 3.5 Flash-Lite → Gemini 3.5 Flash → Groq llama-3.3-70b → OpenRouter free.
// الانتقال للموديل التالي عند 404 أو 429 أو خطأ شبكة (0) أو 5xx فقط.
export async function callLLM(env, systemPrompt, userPrompt) {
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

// --- D1 helpers ---
// الحجز الذري: UPDATE بشرط status='pending' — لو رجع changes = 0 فالمهمة
// محجوزة من تشغيل آخر، ولا نلمسها. (بديل RLS + GRANT في Supabase.)

export async function claimOne(db, table) {
  const row = await db
    .prepare(
      `SELECT id, title, instructions, assigned_to FROM ${table} WHERE status = 'pending' ORDER BY created_at ASC, id ASC LIMIT 1`
    )
    .bind()
    .first();
  if (!row) return null;
  const claimed = await db
    .prepare(
      `UPDATE ${table} SET status = 'processing', started_at = ? WHERE id = ? AND status = 'pending'`
    )
    .bind(nowIso(), row.id)
    .run();
  if (!claimed || !claimed.meta || claimed.meta.changes !== 1) return { alreadyClaimed: true };
  return row;
}

async function writeBack(db, table, id, patch) {
  if (patch.status === "done") {
    await db
      .prepare(
        `UPDATE ${table} SET status = 'done', result = ?, provider = ?, completed_at = ? WHERE id = ?`
      )
      .bind(patch.result, patch.provider, nowIso(), id)
      .run();
  } else {
    await db
      .prepare(`UPDATE ${table} SET status = 'failed', error = ?, completed_at = ? WHERE id = ?`)
      .bind(patch.error, nowIso(), id)
      .run();
  }
}

function claimedShape(queueKey, task) {
  if (queueKey === "karim") return { id: task.id, title: task.title };
  return { id: task.id, title: task.title, assigned_to: task.assigned_to };
}

// نفّذ مهمة واحدة محجوزة: برومبت → موديل → كتابة النتيجة. يرجع كائن الرد
// بنفس شكل نسخة Vercel (ok, claimed, provider, status, error, result_chars).
export async function runOneTask(env, queueKey, task) {
  const q = QUEUES[queueKey];
  const systemPrompt =
    queueKey === "karim" ? KARIM_SYSTEM_PROMPT : systemPromptFor(task.assigned_to);
  if (!systemPrompt) {
    const error = "unknown employee: " + String(task.assigned_to).slice(0, 100);
    await writeBack(env.DB, q.table, task.id, { status: "failed", error });
    return {
      ok: true,
      claimed: claimedShape(queueKey, task),
      provider: null,
      status: "failed",
      error,
      result_chars: 0,
    };
  }
  const userPrompt =
    "المهمة: " + task.title + "\n\nالتعليمات:\n" + (task.instructions || task.title);
  const llm = await callLLM(env, systemPrompt, userPrompt);
  const patch = llm.error
    ? { status: "failed", error: String(llm.error).slice(0, 1000) }
    : { status: "done", result: llm.text.slice(0, 8000), provider: llm.provider };
  await writeBack(env.DB, q.table, task.id, patch);
  return {
    ok: true,
    claimed: claimedShape(queueKey, task),
    provider: llm.provider || null,
    status: llm.error ? "failed" : "done",
    error: llm.error || null,
    result_chars: llm.text ? llm.text.length : 0,
  };
}

// تشغيل يدوي (مهمة واحدة) — نفس سلوك Vercel.
async function runOnce(env, queueKey) {
  const q = QUEUES[queueKey];
  const task = await claimOne(env.DB, q.table);
  if (!task) return { ok: true, claimed: null, note: q.emptyNote };
  if (task.alreadyClaimed) {
    return { ok: true, claimed: null, note: "task already claimed by another run" };
  }
  return runOneTask(env, queueKey, task);
}

// تشغيل الكرون: كل المهام الـ pending في الطابور، واحدة ورا واحدة.
async function runAllPending(env, queueKey) {
  const results = [];
  for (let i = 0; i < MAX_TASKS_PER_TICK; i++) {
    const task = await claimOne(env.DB, QUEUES[queueKey].table);
    if (!task) break;
    if (task.alreadyClaimed) break;
    results.push(await runOneTask(env, queueKey, task));
  }
  return results;
}

// جمل إنشاء الطابورين + المهام التجريبية — مولّدة برمجياً من schema.sql (نفس النص حرفياً).
// تُنفَّذ مرة واحدة عبر GET /api/setup?key=... (بعدها يرجع already seeded).
const SETUP_STATEMENTS = [
  "CREATE TABLE IF NOT EXISTS karim_queue (\n  id           INTEGER PRIMARY KEY AUTOINCREMENT,\n  title        TEXT NOT NULL,\n  instructions TEXT NOT NULL,\n  assigned_to  TEXT NOT NULL DEFAULT 'karim',\n  status       TEXT NOT NULL DEFAULT 'pending'\n               CHECK (status IN ('pending','processing','done','failed')),\n  result       TEXT,\n  provider     TEXT,\n  error        TEXT,\n  created_at   TEXT NOT NULL DEFAULT (datetime('now')),\n  started_at   TEXT,\n  completed_at TEXT\n)",
  "CREATE TABLE IF NOT EXISTS agent_queue (\n  id           INTEGER PRIMARY KEY AUTOINCREMENT,\n  title        TEXT NOT NULL,\n  instructions TEXT NOT NULL,\n  assigned_to  TEXT NOT NULL,\n  status       TEXT NOT NULL DEFAULT 'pending'\n               CHECK (status IN ('pending','processing','done','failed')),\n  result       TEXT,\n  provider     TEXT,\n  error        TEXT,\n  created_at   TEXT NOT NULL DEFAULT (datetime('now')),\n  started_at   TEXT,\n  completed_at TEXT\n)",
  "INSERT INTO karim_queue (title, instructions) VALUES (\n  'ملخص اعتماد لمهمتي سارة المسلّمتين',\n  'مهمتان مسلّمتان من سارة (محتوى سوشيال) بانتظار اعتماد مدحت زهران: 1) «مسودة مخطط محتوى تجريبي (3 أفكار)» 2) «أفكار بوستات عن الدهب (3 أفكار)». جهّز ملخص اعتماد من 5 سطور كحد أقصى باللهجة المصرية المختصرة: اسم كل مهمة، وحالتها، وما المطلوب من مدحت بالضبط (اعتماد / تعديل / رفض). لا تخترع أسعاراً ولا عروضاً ولا تفاصيل غير موجودة. لا تنشر شيئاً ولا تغيّر حالة أي مهمة — النتيجة ملخص فقط.'\n)",
  "INSERT INTO agent_queue (title, instructions, assigned_to) VALUES\n(\n  'ملخص أفكار سارة التلاتة عن الدهب',\n  'أفكار سارة المسجلة: 1) «الذهب عبر العصور» — بوست عن تاريخ الذهب. 2) «صناعة المستثمرين» — بوست عن الاستثمار في الذهب. 3) «الذهب في الحياة اليومية» — بوست عن استخدام الذهب كل يوم. جهّز ملخصاً من 5 سطور كحد أقصى باللهجة المصرية: كل فكرة في سطر، وما المطلوب من مدحت (اعتماد / تعديل / رفض). لا تنشر شيئاً.',\n  'sara'\n),\n(\n  'مسودة 3 أفكار بوستات سوشيال عن الدهب',\n  'اكتب مسودة 3 أفكار بوستات سوشيال عن الدهب (فكرة + سطر وصف لكل واحدة)، باللهجة المصرية، من غير أسعار ولا عيارات ولا أوزان ولا عروض مخترعة. هذه مسودة للمراجعة فقط — لا تنشر شيئاً، والاعتماد لمدحت وحده.',\n  'salma'\n),\n(\n  'خطة مونتاج ريلز قصير عن الدهب (30 ثانية)',\n  'جهّز خطة مونتاج من 5 سطور كحد أقصى لريلز 30 ثانية عن الدهب: الافتتاحية، 3 لقطات، والختام — نصاً فقط، من غير نشر ولا إنتاج فعلي. لا تخترع أسعاراً ولا عروضاً. الاعتماد لمدحت وحده.',\n  'omar'\n),\n(\n  'مسودة تصميم + عنوان SEO لمقال عن الدهب',\n  'جهّز مسودة من 5 سطور كحد أقصى: عنوان مقال عن الدهب صديق لمحركات البحث، ووصف تصميم مصاحب (ألوان وعناصر) نصاً فقط، من غير نشر أي تصميم. لا تخترع أسعاراً ولا عروضاً. الاعتماد لمدحت وحده.',\n  'maryam'\n),\n(\n  'ملخص خطة الإعلانات التجريبية بانتظار الاعتماد',\n  'مهمة حقيقية من مهام المكتب: «خطة إعلانات تجريبية» بانتظار الاعتماد. لا توجد تفاصيل الخطة نفسها في هذه المهمة. جهّز ملخص اعتماد من 5 سطور كحد أقصى: ما المطلوب من مدحت بالضبط (اعتماد / تعديل / رفض)، وما الأسئلة التي تحتاج إجابته قبل أي صرف. لا تنفق ولا تطلق ولا توقف أي إعلان، ولا تغيّر أي ميزانية. لو نقصتك معلومة قل إنها مش موجودة.',\n  'mona'\n),\n(\n  'مسودة خطة حملة Google/YouTube تجريبية',\n  'جهّز مسودة خطة حملة إعلانية تجريبية (Google/YouTube) من 5 سطور كحد أقصى: الهدف، الجمهور، ونوع المحتوى — نصاً فقط للمراجعة. لا تطلق أي حملة، ولا تنفق شيئاً. الحملة تحتاج موافقة منى ثم اعتماد مدحت زهران.',\n  'youssef'\n),\n(\n  'مراجعة تقرير مالي — قائمة تحقق',\n  'مهمة حقيقية من مهام المكتب: «مراجعة تقرير مالي» قيد التنفيذ. بيانات التقرير نفسه غير موجودة في هذه المهمة. جهّز قائمة تحقق من 5 سطور كحد أقصى لما يجب مراجعته في أي تقرير مالي (بنود وأرقام يجب مطابقتها)، من غير اختراع أي رقم. لا تصرف ولا تحوّل أي مال. الاعتماد لمدحت وحده.',\n  'hesham'\n),\n(\n  'نموذج تقرير حسابات شهري — قالب فارغ + قائمة تحقق',\n  'جهّز قالب تقرير حسابات شهري من 5 سطور كحد أقصى: عناوين البنود فقط (إيرادات، مصروفات، أرصدة) + قائمة تحقق للمراجعة — بلا أي أرقام حقيقية وبلا أي وصول لأي حساب بنكي إطلاقاً. تقارير وحسابات فقط.',\n  'sami'\n),\n(\n  'مسودة إعلان توظيف + قائمة تحقق شئون موظفين',\n  'جهّز مسودة إعلان توظيف من 5 سطور كحد أقصى (الدور والمهارات المطلوبة بشكل عام) + سطر بقائمة تحقق شئون موظفين — نصاً فقط للمراجعة. لا توظّف أحداً بنفسك: التوظيف لا يتم إلا باعتماد مدحت زهران.',\n  'laila'\n),\n(\n  'خطة تدريب تأهيلية قصيرة لموظف جديد',\n  'جهّز خطة تدريب تأهيلية قصيرة من 5 سطور كحد أقصى لموظف جديد: المواضيع والترتيب والمدة — نصاً فقط للمراجعة. لا تصدر أي شهادة، ولا اعتماد إلا بعد مراجعة ليلى.',\n  'nour'\n),\n(\n  'قائمة تحقق أمنية للمكتب',\n  'جهّز قائمة تحقق أمنية من 5 سطور كحد أقصى للمكتب (كلمات مرور، أجهزة، وصول) — نصاً فقط للمراجعة. لا تنفّذ أي إجراء أمني مؤثر بنفسك: أي إجراء مؤثر يحتاج اعتماد مدحت زهران.',\n  'tariq'\n),\n(\n  'ملخص نقاط قانونية عامة لعقد تجريبي',\n  'جهّز ملخص نقاط قانونية عامة من 5 سطور كحد أقصى لعقد تجريبي: البنود التي يجب الانتباه لها — معلومات عامة للمراجعة فقط، وليست رأياً قانونياً ملزماً إطلاقاً. أي رأي ملزم يحتاج اعتماد مدحت زهران.',\n  'legal'\n)"
];

function isAuthorized(request, env) {
  const authHeader = request.headers.get("authorization") || "";
  if (env.CRON_SECRET && authHeader === "Bearer " + env.CRON_SECRET) return true;
  const url = new URL(request.url);
  if (env.KARIM_TRIGGER_KEY && url.searchParams.get("key") === env.KARIM_TRIGGER_KEY) return true;
  return false;
}

export default {
  // GET /api/karim-run أو /api/agent-run (تشغيل يدوي — مهمة واحدة).
  async fetch(request, env, ctx) {
    // فحص CORS التمهيدي من واجهة Pages — رد فوري بالترويسات، بلا مفتاح.
    if (request.method === "OPTIONS") {
      return jsonResponse(200, { ok: true });
    }
    if (request.method !== "GET") {
      return jsonResponse(405, { ok: false, error: "GET only" });
    }
    if (!env.DB) return jsonResponse(500, { ok: false, error: "missing D1 binding DB" });
    if (!isAuthorized(request, env)) {
      return jsonResponse(401, { ok: false, error: "unauthorized: cron secret or trigger key required" });
    }
    const url = new URL(request.url);
    if (url.pathname === "/api/setup") {
      try {
        // 1) أنشئ الجدولين أولاً — قبل أي قراءة منهما: قاعدة D1 جديدة لا جداول فيها
        // أصلاً، وأي SELECT قبل الـ CREATE يفشل بـ "no such table" (خطأ حصل فعلاً
        // في أول نشر 2026-12-08). الـ CREATE بـ IF NOT EXISTS آمن عند إعادة الاستدعاء.
        await env.DB.batch(SETUP_STATEMENTS.slice(0, 2).map((s) => env.DB.prepare(s)));
        const existing = await env.DB.prepare("SELECT COUNT(*) AS n FROM karim_queue").bind().first();
        const existingA = await env.DB.prepare("SELECT COUNT(*) AS n FROM agent_queue").bind().first();
        if (existing && existing.n > 0 && existingA && existingA.n > 0) {
          return jsonResponse(200, { ok: true, note: "already seeded", karim_rows: existing.n, agent_rows: existingA.n });
        }
        // 2) أدخل الصفوف التجريبية فقط في الجداول الفاضية — بلا تكرار عند إعادة الاستدعاء.
        const inserts = [];
        if (!existing || existing.n === 0) inserts.push(SETUP_STATEMENTS[2]);
        if (!existingA || existingA.n === 0) inserts.push(SETUP_STATEMENTS[3]);
        if (inserts.length > 0) await env.DB.batch(inserts.map((s) => env.DB.prepare(s)));
        const k = await env.DB.prepare("SELECT COUNT(*) AS n FROM karim_queue").bind().first();
        const a = await env.DB.prepare("SELECT COUNT(*) AS n FROM agent_queue").bind().first();
        return jsonResponse(200, { ok: true, seeded: true, karim_rows: k.n, agent_rows: a.n });
      } catch (e) {
        return jsonResponse(502, { ok: false, error: "setup failed", detail: String(e).slice(0, 300) });
      }
    }
    // GET /api/results — قراءة فقط لنتائج الوكلاء (تعرضها واجهة Pages).
    // نفس حماية المفتاح: ?key=KARIM_TRIGGER_KEY — المفتاح لا يُحفظ في أي ملف،
    // والواجهة تطلبه مرة وتحتفظ به في sessionStorage في متصفح مدحت فقط.
    if (url.pathname === "/api/results") {
      try {
        const k = await env.DB.prepare(
          "SELECT id, title, assigned_to, status, provider, result, error, completed_at FROM karim_queue ORDER BY id"
        ).bind().all();
        const a = await env.DB.prepare(
          "SELECT id, title, assigned_to, status, provider, result, error, completed_at FROM agent_queue ORDER BY id"
        ).bind().all();
        const rows = (r) => (r && r.results ? r.results : []);
        return jsonResponse(200, { ok: true, karim: rows(k), agents: rows(a) });
      } catch (e) {
        return jsonResponse(502, { ok: false, error: "results failed", detail: String(e).slice(0, 300) });
      }
    }
    const queueKey = url.pathname === "/api/karim-run" ? "karim" : url.pathname === "/api/agent-run" ? "agent" : null;
    if (!queueKey) return jsonResponse(404, { ok: false, error: "unknown route" });
    try {
      return jsonResponse(200, await runOnce(env, queueKey));
    } catch (e) {
      return jsonResponse(502, { ok: false, error: "worker error", detail: String(e).slice(0, 300) });
    }
  },

  // الكرون: "0 6 * * *" → كريم، "15 6 * * *" → باقي الموظفين الـ 12.
  // استدعاءات الكرون موثوقة من Cloudflare نفسه — لا فحص مفتاح هنا.
  async scheduled(controller, env, ctx) {
    if (!env.DB) return;
    if (controller.cron === "0 6 * * *") {
      await runAllPending(env, "karim");
    } else if (controller.cron === "15 6 * * *") {
      await runAllPending(env, "agent");
    }
    // أي تعبير كرون آخر: لا شيء (تُضبط التعبيرات من wrangler.jsonc فقط).
  },
};
