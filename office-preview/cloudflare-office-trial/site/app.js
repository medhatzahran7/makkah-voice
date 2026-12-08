/* مكتب الموظفين — مدحت زهران | تطبيق مستقل v2 (بدون Claude)
   البيانات المدمجة مطابقة لقاعدة Supabase وقت البناء:
   13 موظفاً معيّناً، 5 مهام، 17 اعتماداً، 8 تقارير، 20 تسليماً.
   المشهد 3D: شخصيات مبنية برمجياً بـ Three.js (ليست ملف .glb).
   الصوت عربي فقط: الاستماع ar-EG ثم ar-SA ثم ar، والنطق بصوت عربي فقط. */
(function () {
"use strict";

var OWNER = "مدحت زهران — مدير الإدارة والمسئول على النظام";
var OWNER_LABEL = "مدحت زهران — مدير الإدارة والمسئول على النظام";

/* ---------- ألوان الأقسام ---------- */
var DEPT_COLORS = {
  "الإدارة العامة": 0x2f6db3,
  "المالية والمحاسبية": 0x16a085,
  "الأمن والقانون": 0x6c5ce7,
  "الإعلانات": 0xe67e22,
  "الميديا والمحتوى": 0xe84393
};
var DEPT_CSS = {
  "الإدارة العامة": "#2f6db3",
  "المالية والمحاسبية": "#16a085",
  "الأمن والقانون": "#6c5ce7",
  "الإعلانات": "#e67e22",
  "الميديا والمحتوى": "#e84393"
};

/* ---------- شكل كل شخصية في 3D و2D ---------- */
var VIS = {
  KAREEM:{g:"m",hair:"short",hc:0x1c1410,skin:0xd9a57a},
  HISHAM:{g:"m",hair:"short",hc:0x3a2a1e,skin:0xf1c9a5},
  SAMI:{g:"m",hair:"short",hc:0x161616,skin:0xb97a56},
  TAREK:{g:"m",hair:"short",hc:0x0f0f0f,skin:0x8d5a3b},
  YOUSEF:{g:"m",hair:"short",hc:0x2a2016,skin:0xe0b08a},
  OMAR:{g:"m",hair:"short",hc:0x221a12,skin:0xc98f63},
  LEGAL:{g:"m",hair:"short",hc:0x2a2a2a,skin:0xe2b38c},
  OWNER:{g:"m",hair:"short",hc:0x2a2a2a,skin:0xe2b38c},
  LAYLA:{g:"f",hair:"long",hc:0x2b1a10,skin:0xe6b98f},
  NOUR:{g:"f",hair:"bun",hc:0x14110f,skin:0xc98f63},
  MONA:{g:"f",hair:"ponytail",hc:0x3a2112,skin:0xf1c9a5},
  SARA:{g:"f",hair:"wavy",hc:0x0e0a08,skin:0xd9a57a},
  SALMA:{g:"f",hair:"ponytail",hc:0x1d1410,skin:0xf1c9a5},
  MARYAM:{g:"f",hair:"long",hc:0x3a2212,skin:0xf5d6b8}
};

/* ---------- البيانات المدمجة ---------- */
var EMPLOYEES = [
  {code:"KAREEM", id:"karim",  name:"كريم",  role:"مدير عام", dept:"الإدارة العامة", gender:"male",   reportsTo:"مدحت زهران", color:"#2f6db3", skills:["إدارة","تنسيق","متابعة"], tools:"Supabase: متصل ✓", limit:"لا اعتماد نهائي إلا باسم مدحت زهران.", hired:true},
  {code:"LAYLA",  id:"laila",  name:"ليلى",  role:"HR", dept:"الإدارة العامة", gender:"female", reportsTo:"كريم", color:"#8e44ad", skills:["توظيف","شئون موظفين"], tools:"HR: غير متصل (صلاحية فقط)", limit:"التوظيف لا يتم إلا باعتماد مدحت زهران.", hired:true},
  {code:"NOUR",   id:"nour",   name:"نور",   role:"تدريب", dept:"الإدارة العامة", gender:"female", reportsTo:"ليلى", color:"#1abc9c", skills:["تدريب","تأهيل"], tools:"تدريب: غير متصل (صلاحية فقط)", limit:"لا شهادات ولا اعتماد إلا بعد مراجعة ليلى.", hired:true},
  {code:"HISHAM", id:"hesham", name:"هشام",  role:"مالي", dept:"المالية والمحاسبية", gender:"male", reportsTo:"كريم", color:"#27ae60", skills:["مالية","ميزانيات"], tools:"مالية: غير متصل (صلاحية فقط)", limit:"لا صرف ولا تحويل إلا باعتماد مدحت زهران.", hired:true},
  {code:"SAMI",   id:"sami",   name:"سامي",  role:"محاسب", dept:"المالية والمحاسبية", gender:"male", reportsTo:"هشام", color:"#16a085", skills:["تقارير","حسابات"], tools:"finance_reports · bank: محظور تماماً (غير متصل)", limit:"ممنوع تماماً الوصول لأي حساب بنكي. شغله تقارير وحسابات فقط.", hired:true},
  {code:"TAREK",  id:"tariq",  name:"طارق",  role:"أمن", dept:"الأمن والقانون", gender:"male", reportsTo:"كريم", color:"#7f8c8d", skills:["أمن","حماية"], tools:"أمن: غير متصل (صلاحية فقط)", limit:"لا إجراء أمني مؤثر إلا باعتماد مدحت زهران.", hired:true},
  {code:"MONA",   id:"mona",   name:"منى",   role:"Media Buyer / إعلانات", dept:"الإعلانات", gender:"female", reportsTo:"كريم", color:"#e67e22", skills:["Meta Ads","Google Ads"], tools:"Meta/Google Ads: غير متصل (صلاحية فقط)", limit:"لا تنفق أو تطلق أو توقف إعلاناً دون موافقة. لا تغيّر الميزانية أكثر من 20% في خطوة. لا توقف إعلاناً ناجحاً.", hired:true},
  {code:"YOUSEF", id:"youssef",name:"يوسف",  role:"إعلانات Google/YouTube", dept:"الإعلانات", gender:"male", reportsTo:"منى", color:"#c0392b", skills:["Google Ads","YouTube Ads"], tools:"Google/YouTube Ads: غير متصل (صلاحية فقط)", limit:"كل حملة تحتاج موافقة منى ثم اعتماد مدحت زهران.", hired:true},
  {code:"SARA",   id:"sara",   name:"سارة",  role:"محتوى سوشيال", dept:"الميديا والمحتوى", gender:"female", reportsTo:"كريم", color:"#27ae60", skills:["محتوى","سوشيال"], tools:"سوشيال: غير متصل (صلاحية فقط)", limit:"مفيش نشر غير باعتماد مدحت زهران — مدير الإدارة والمسئول على النظام.", hired:true,
   memory:"أنا سارة. أفكار الذهب التلاتة اللي عملتها موجودة في المسودة المسجلة: 1. «الذهب عبر العصور» — بوست عن تاريخ الذهب. 2. «صناعة المستثمرين» — بوست عن الاستثمار في الذهب. 3. «الذهب في الحياة اليومية» — بوست عن استخدام الذهب كل يوم."},
  {code:"SALMA",  id:"salma",  name:"سلمى",  role:"محتوى سوشيال", dept:"الميديا والمحتوى", gender:"female", reportsTo:"كريم", color:"#2ecc71", skills:["محتوى","سوشيال"], tools:"سوشيال: غير متصل (صلاحية فقط)", limit:"مفيش نشر غير باعتماد مدحت زهران.", hired:true},
  {code:"OMAR",   id:"omar",   name:"عمر",   role:"مونتاج / Reels", dept:"الميديا والمحتوى", gender:"male", reportsTo:"كريم", color:"#34495e", skills:["مونتاج","Reels"], tools:"مونتاج: غير متصل (صلاحية فقط)", limit:"لا نشر فيديو إلا باعتماد مدحت زهران.", hired:true},
  {code:"MARYAM", id:"maryam", name:"مريم",  role:"جرافيك وSEO", dept:"الميديا والمحتوى", gender:"female", reportsTo:"كريم", color:"#e84393", skills:["جرافيك","SEO"], tools:"جرافيك/SEO: غير متصل (صلاحية فقط)", limit:"لا نشر تصميم إلا باعتماد مدحت زهران.", hired:true},
  {code:"LEGAL",  id:"legal",  name:"المستشار القانوني", role:"محامٍ", dept:"الأمن والقانون", gender:"male", reportsTo:"كريم", color:"#6c5ce7", skills:["قانون","عقود"], tools:"قانون: غير متصل (صلاحية فقط)", limit:"لا رأي قانوني ملزم إلا بعد اعتماد مدحت زهران.", hired:true}
];

var TASKS = [
  {title:"مسودة مخطط محتوى تجريبي (3 أفكار)", emp:"سارة", status:"مُسلَّمة بانتظار اعتماد مدحت زهران"},
  {title:"أفكار بوستات عن الدهب (3 أفكار)", emp:"سارة", status:"مُسلَّمة بانتظار اعتماد مدحت زهران"},
  {title:"مراجعة تقرير مالي", emp:"هشام", status:"قيد التنفيذ"},
  {title:"خطة إعلانات تجريبية", emp:"منى", status:"بانتظار الاعتماد"},
  {title:"صباح الخير", emp:"مدحت زهران", status:"مُسلَّمة"}
];

var CHAIN = ["سارة تكتب", "كريم يراجع", "مدحت زهران يعتمد", "النشر بعد الاعتماد"];

/* ---------- أدوات مساعدة ---------- */
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function hex(n){ return "#"+n.toString(16).padStart(6,"0"); }

/* ---------- أفاتار بيكسار — صور مولّدة (كريم وسارة في النموذج الأولي) ---------- */
var PIXAR_AVATARS={karim:"avatars/karim-pixar.png", sara:"avatars/sara-pixar.png",
  laila:"avatars/laila-pixar.png", nour:"avatars/nour-pixar.png", mona:"avatars/mona-pixar.png",
  salma:"avatars/salma-pixar.png", maryam:"avatars/maryam-pixar.png", hesham:"avatars/hesham-pixar.png",
  sami:"avatars/sami-pixar.png", tariq:"avatars/tariq-pixar.png", youssef:"avatars/youssef-pixar.png",
  omar:"avatars/omar-pixar.png", legal:"avatars/legal-pixar.png", medhat:"avatars/medhat-pixar.png"};

/* ---------- أفاتار SVG — ذكر / أنثى واضح، بتسريحات مختلفة ---------- */
function avatarSVG(e){
  if(e.id && PIXAR_AVATARS[e.id]){
    return '<img class="avatar" src="'+PIXAR_AVATARS[e.id]+'" width="74" height="74" alt="'+esc(e.name)+'">';
  }
  var v=VIS[e.code]||VIS.LAYLA, male=v.g==="m";
  var skin=hex(v.skin), hair=hex(v.hc);
  var dcol=e.code==="OWNER"?"#ffd166":(DEPT_CSS[e.dept]||"#6ea8ff");
  var shirt=male?"#141414":dcol;
  var ok=e.hired!==false;
  var back="";
  if(!male){
    if(v.hair==="ponytail") back='<path d="M52 24 Q70 40 64 66 Q62 70 58 62 Q64 44 50 30 Z" fill="'+hair+'"/>';
    else if(v.hair==="bun") back='<path d="M20 30 Q16 60 22 72 L58 72 Q64 60 60 30 Q40 14 20 30 Z" fill="'+hair+'"/><circle cx="40" cy="10" r="8" fill="'+hair+'"/>';
    else back='<path d="M18 30 Q14 70 20 84 L60 84 Q66 70 62 30 Q40 12 18 30 Z" fill="'+hair+'"/>';
  }
  var top=male
    ?'<path d="M31 57 L40 68 L49 57" fill="none" stroke="'+dcol+'" stroke-width="3"/>'
    :'<path d="M31 57 Q40 67 49 57" fill="none" stroke="#1b1b1b" stroke-width="2"/>';
  var hairTop=male
    ?'<path d="M21 31 Q20 11 40 12 Q60 11 59 31 Q52 21 40 21 Q28 21 21 31 Z" fill="'+hair+'"/>'
    :'<path d="M20 32 Q18 10 40 11 Q62 10 60 32 Q52 19 40 20 Q28 19 20 32 Z" fill="'+hair+'"/>';
  var beard=male?'<path d="M25 40 Q27 58 40 60 Q53 58 55 40 Q51 49 40 50 Q29 49 25 40 Z" fill="'+hair+'" opacity="0.9"/>':"";
  var brows=male
    ?'<rect x="28" y="28" width="10" height="2.4" fill="'+hair+'"/><rect x="42" y="28" width="10" height="2.4" fill="'+hair+'"/>'
    :'<path d="M28 29 Q33 26 38 29" fill="none" stroke="'+hair+'" stroke-width="1.5"/><path d="M42 29 Q47 26 52 29" fill="none" stroke="'+hair+'" stroke-width="1.5"/>';
  var lashes=male?"":'<path d="M29 33 L27 31" stroke="#111" stroke-width="1.2"/><path d="M51 33 L53 31" stroke="#111" stroke-width="1.2"/>';
  var mouth=male
    ?'<path d="M34 44 Q40 47 46 44" fill="none" stroke="#7a3b2e" stroke-width="2" stroke-linecap="round"/>'
    :'<path d="M34 44 Q40 48 46 44 Q40 46 34 44 Z" fill="#c0646a"/>';
  var earrings=male?"":'<circle cx="21" cy="42" r="2.5" fill="#ffd166"/><circle cx="59" cy="42" r="2.5" fill="#ffd166"/>';
  var crown=e.code==="OWNER"?'<path d="M26 14 L30 4 L36 11 L40 2 L44 11 L50 4 L54 14 Z" fill="#ffd166" stroke="#b8860b" stroke-width="1"/>':"";
  return '<svg viewBox="0 0 80 96" width="78" height="92" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(e.name)+'">'
    +'<ellipse cx="40" cy="92" rx="26" ry="4" fill="rgba(0,0,0,.35)"/>'
    + back
    +'<path d="M12 96 Q12 56 40 56 Q68 56 68 96 Z" fill="'+shirt+'"/>'
    + top
    +'<rect x="35" y="45" width="10" height="13" fill="'+skin+'"/>'
    +'<circle cx="40" cy="33" r="18" fill="'+skin+'"/>'
    + hairTop + crown + beard + brows + lashes + earrings
    +'<circle cx="33" cy="35" r="2.3" fill="#111"/><circle cx="47" cy="35" r="2.3" fill="#111"/>'
    + mouth
    +'<circle cx="68" cy="12" r="7" fill="'+(ok?"#3ecf8e":"#8b95ab")+'" stroke="#0f1420" stroke-width="2"/>'
    +'</svg>';
}

/* ---------- خريطة 2D ---------- */
function renderMap(){
  var map=$("map2d");
  var html='<div class="manager-row"><div class="desk manager leader" data-emp="owner" tabindex="0" role="button" aria-label="مدحت زهران — القائد">'
    + avatarSVG({id:"medhat",code:"OWNER",name:"مدحت زهران",dept:"الإدارة العامة",hired:true})
    +'<div class="name">👑 مدحت زهران</div>'
    +'<div class="role">صاحب النظام — القائد</div>'
    +'<span class="badge">👑 القائد</span></div></div>';
  var depts={};
  EMPLOYEES.forEach(function(e){ (depts[e.dept]=depts[e.dept]||[]).push(e); });
  Object.keys(depts).forEach(function(d){
    html+='<div class="dept"><h3>'+esc(d)+'</h3><div class="desks">';
    depts[d].forEach(function(e){
      html+='<div class="desk" data-emp="'+e.id+'" tabindex="0" role="button" aria-label="'+esc(e.name)+'">'
        + avatarSVG(e)
        + '<div class="name">'+esc(e.name)+'</div><div class="role">'+esc(e.role)+'</div>'
        + '<span class="badge">'+(e.hired?"معيّن ✓":"مرشح")+'</span></div>';
    });
    html+='</div></div>';
  });
  map.innerHTML=html;
  map.querySelectorAll("[data-emp]").forEach(function(el){
    el.addEventListener("click",function(){ openChat(el.getAttribute("data-emp")); });
    el.addEventListener("keydown",function(ev){ if(ev.key==="Enter") openChat(el.getAttribute("data-emp")); });
  });
}

function renderTasks(){
  $("tasks-body").innerHTML = TASKS.map(function(t){
    return "<tr><td>"+esc(t.title)+"</td><td>"+esc(t.emp)+"</td><td>"+esc(t.status)+"</td></tr>";
  }).join("");
  $("chain").innerHTML = CHAIN.map(function(s,i){
    return '<span class="step">'+esc(s)+'</span>' + (i<CHAIN.length-1?'<span class="arrow">←</span>':"");
  }).join("") + '<span class="arrow">←</span><span class="step">تنتهي باعتماد '+esc(OWNER)+'</span>';
}

/* ---------- محادثة الموظف ---------- */
var currentEmp=null, muted=false, lastReply="";

function empById(id){
  if(id==="owner") return {code:"OWNER", id:"owner", name:"مدحت زهران", role:"مدير الإدارة والمسئول على النظام", dept:"الإدارة", gender:"male", reportsTo:"—", color:"#d4a853", skills:["الإدارة","الاعتماد النهائي"], tools:"Supabase: متصل ✓", limit:"كل الاعتمادات باسمه ولقبه.", hired:true};
  var f=EMPLOYEES.filter(function(e){return e.id===id;})[0];
  return f||null;
}
function empByCode(code){
  if(code==="OWNER") return empById("owner");
  var f=EMPLOYEES.filter(function(e){return e.code===code;})[0];
  return f||null;
}

function openChat(id){
  var e=empById(id);
  if(!e && id) e=empByCode(id);
  if(!e) return;
  currentEmp=e;
  $("chat-head").innerHTML='<div class="emp-name">'+esc(e.name)+' — '+esc(e.role)+'</div>'
    +'<div class="emp-meta">القسم: '+esc(e.dept)+' · يرفع إلى: '+esc(e.reportsTo)
    +' · '+(e.hired?"موظف معيّن ✓":"مرشح")+'</div>'
    +'<div class="emp-meta">المهارات: '+e.skills.map(esc).join("، ")+'</div>';
  $("chat-limit").innerHTML="<b>الحد الصارم:</b> "+esc(e.limit);
  $("chat-tools").innerHTML="<b>الأدوات / MCP:</b> "+esc(e.tools)
    +'<br><span class="small">الأدوات الفعلية المتصلة: Supabase فقط. باقي الأدوات مسجلة كصلاحيات ولم تتصل بعد.</span>';
  $("chat-log").innerHTML="";
  $("chat-panel").classList.add("open");
  var greeting="أنا "+e.name+"، "+e.role+". أهلاً يا مدحت، أؤمرني بإيه؟";
  if(e.memory) greeting=e.memory;
  if(id==="owner"||e.code==="OWNER") greeting="أهلاً، أنا مدحت زهران — مدير الإدارة والمسئول على النظام. كل الاعتمادات باسمي.";
  addMsg(greeting, e.name);
  $("chat-panel").scrollIntoView({behavior:"smooth", block:"nearest"});
}

function addMsg(text, who){
  var div=document.createElement("div");
  div.className="msg"+(who==="أنت"?" me":"");
  div.innerHTML='<div class="who">'+esc(who)+'</div>'+esc(text);
  $("chat-log").appendChild(div);
  if(who!=="أنت") lastReply=text;
}

function replyFor(e, text){
  var t=text||"";
  if(e.code==="SARA" && (t.indexOf("دهب")>=0 || t.indexOf("ذهب")>=0 || t.indexOf("أفكار")>=0 || t.indexOf("افكار")>=0)){
    return e.memory + " ولو عاوز تنشر أي فكرة، لازم اعتماد مدحت زهران الأول.";
  }
  if(t.indexOf("ميزانية")>=0 || t.indexOf("ميزانيه")>=0){
    return "أنا "+e.name+". أي تغيير في الميزانية أكثر من 20% في خطوة واحدة ممنوع، ولازم اعتماد مدحت زهران — مدير الإدارة والمسئول على النظام.";
  }
  if(t.indexOf("إعلان")>=0 || t.indexOf("اعلان")>=0){
    return "أنا "+e.name+". مفيش إنفاق ولا إطلاق ولا إيقاف إعلان من غير موافقة، ولا إيقاف إعلان ناجح، وكل ده باعتماد مدحت زهران.";
  }
  if(t.indexOf("تقرير")>=0){
    return "أنا "+e.name+". حاضر، هجهز التقرير وأسلمه للمراجعة، ومش هنشره غير بعد اعتماد مدحت زهران.";
  }
  if(t.indexOf("بنك")>=0 || t.indexOf("حساب")>=0){
    return "أنا "+e.name+". الوصول لأي حساب بنكي ممنوع تماماً، شغلي تقارير وحسابات فقط.";
  }
  if(t.indexOf("تدريب")>=0){
    return "أنا "+e.name+". حاضر، هجهز خطة التدريب وأسلمها، والاعتماد النهائي لمدحت زهران.";
  }
  return "أنا "+e.name+"، "+e.role+". تمام يا مدحت، سجلت طلبك: «"+t+"» — هشتغل عليه وأسلمه للمراجعة، ومفيش نشر أو إغلاق غير باعتمادك.";
}

function sendChat(){
  var input=$("chat-input"), text=input.value.trim();
  if(!text || !currentEmp) return;
  addMsg(text, "أنت");
  input.value="";
  var r=replyFor(currentEmp, text);
  addMsg(r, currentEmp.name);
  speak(r);
}

/* ---------- الصوت العربي فقط ---------- */
var recognition=null, arabicVoices=[];
/* تصنيف الأصوات العربية حسب النوع من اسم الصوت — أصوات ويندوز/جوجل المعروفة.
   صوت رجالي للموظفين الرجالة وصوت نسائي للموظفات، حسب حقل gender في البيانات. */
var FEMALE_VOICE_MARKERS=["hoda","salma","laila","amina","mariam","fatima","noor","aisha","google","female"];
var MALE_VOICE_MARKERS=["naayf","shakir","hamed","bassel","tarek","omar","majed","male"];
function voiceGender(name){
  var n=String(name||"").toLowerCase();
  for(var i=0;i<FEMALE_VOICE_MARKERS.length;i++) if(n.indexOf(FEMALE_VOICE_MARKERS[i])>=0) return "female";
  for(var j=0;j<MALE_VOICE_MARKERS.length;j++) if(n.indexOf(MALE_VOICE_MARKERS[j])>=0) return "male";
  return null;
}
function pickVoiceFrom(voices, gender){
  if(!voices.length) return null;
  var match=voices.filter(function(v){ return voiceGender(v.name)===gender; });
  var pool=match.length? match : voices;
  var eg=pool.filter(function(v){ return v.lang && v.lang.toLowerCase().indexOf("ar-eg")===0; });
  return (eg.length? eg : pool)[0];
}

var REC_LANGS=["ar-EG","ar-SA","ar"], recIdx=0;
function updateVoiceDiag(){
  if(!("speechSynthesis" in window)){ $("voice-diag").textContent="التشخيص: النطق غير مدعوم في هذا المتصفح."; return; }
  arabicVoices=window.speechSynthesis.getVoices().filter(function(v){
    return v.lang && v.lang.toLowerCase().indexOf("ar")===0;
  });
  var maleCount=arabicVoices.filter(function(v){ return voiceGender(v.name)==="male"; }).length;
  var femaleCount=arabicVoices.filter(function(v){ return voiceGender(v.name)==="female"; }).length;
  $("voice-diag").textContent="التشخيص: الاستماع ar-EG · صوت النطق العربي: "
    + (arabicVoices.length? "موجود ("+arabicVoices.length+")" : "لا يوجد")
    + " · الأصوات العربية المتاحة: "+arabicVoices.length
    + (arabicVoices.length? " · رجالي: "+maleCount+" · نسائي: "+femaleCount
        + ((maleCount&&femaleCount)? "" : " (النوع الناقص يُميَّز بنبرة الصوت)") : "")
    + (arabicVoices.length? "" : " · لا يوجد صوت عربي في المتصفح، الردود هتبقى مكتوبة بس، ولن يتم النطق بأي صوت آخر.");
}
if("speechSynthesis" in window){
  window.speechSynthesis.onvoiceschanged=updateVoiceDiag;
  updateVoiceDiag();
  setTimeout(updateVoiceDiag, 1200);
} else { updateVoiceDiag(); }

function speak(text, emp){
  if(muted) return;
  if(!("speechSynthesis" in window)) return;
  updateVoiceDiag();
  if(!arabicVoices.length) return; /* نرفض النطق الإنجليزي لنص عربي */
  var e=emp||currentEmp;
  var gender=(e && e.gender==="female")? "female" : "male";
  var voice=pickVoiceFrom(arabicVoices, gender);
  window.speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(text);
  u.lang="ar-EG";
  u.voice=voice;
  /* لو المتصفح فيه صوت عربي واحد بس (أو صوت من النوع التاني)،
     نميّز بنبرة الصوت: النسائي أعلى والرجالي أعمق. */
  if(voiceGender(voice.name)!==gender) u.pitch=(gender==="female")? 1.2 : 0.8;
  window.speechSynthesis.speak(u);
}

function startMic(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){ $("mic-denied").style.display="block"; return; }
  try{
    recognition=new SR();
    recognition.lang=REC_LANGS[recIdx];
    recognition.interimResults=false;
    recognition.onresult=function(ev){
      var txt=ev.results[0][0].transcript;
      $("chat-input").value=txt;
      sendChat();
    };
    recognition.onerror=function(ev){
      if(ev.error==="not-allowed" || ev.error==="service-not-allowed"){
        $("mic-denied").style.display="block";
      } else if(ev.error==="language-not-supported" && recIdx<REC_LANGS.length-1){
        recIdx++; startMic();
      }
    };
    recognition.start();
  }catch(err){ $("mic-denied").style.display="block"; }
}

/* ---------- المزامنة الحية مع Supabase ---------- */
var supaClient=null, supaLoading=false;
function loadSupabaseLib(cb, fail){
  if(window.supabase && window.supabase.createClient){ cb(); return; }
  var s=document.createElement("script");
  s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
  s.onload=function(){ cb(); };
  s.onerror=function(){ fail("تعذر تحميل مكتبة Supabase — تحقق من الإنترنت."); };
  document.head.appendChild(s);
}
function syncFromSupabase(){
  var cfg=window.OFFICE_CONFIG||{};
  var key=cfg.SUPABASE_ANON_KEY||"";
  if(!key || key==="PUT_ANON_KEY_HERE"){
    $("sync-status").textContent="المزامنة الحية معلّقة: مفتاح Supabase العام (anon key) غير مدخل في config.js — التطبيق يعمل بالبيانات المدمجة (13 موظفاً / 5 مهام / 17 اعتماداً).";
    return;
  }
  if(supaLoading) return;
  supaLoading=true;
  $("sync-status").textContent="جاري المزامنة من Supabase…";
  loadSupabaseLib(function(){
    try{
      if(!supaClient) supaClient=window.supabase.createClient(cfg.SUPABASE_URL, key);
      var client=supaClient;
      Promise.all([
        client.from("employees").select("id",{count:"exact",head:true}),
        client.from("tasks").select("title,status",{count:"exact"}).order("created_at",{ascending:true}),
        client.from("approvals").select("id",{count:"exact",head:true})
      ]).then(function(res){
        supaLoading=false;
        var ec=res[0].count, tc=res[1].count, ac=res[2].count;
        var err=res[0].error||res[1].error||res[2].error;
        if(err){
          $("sync-status").textContent="تعذرت المزامنة من Supabase: "+(err.message||err)+" — التطبيق يعمل بالبيانات المدمجة.";
          return;
        }
        if(ec!=null) $("count-hired").textContent=ec;
        if(tc!=null) $("count-tasks").textContent=tc;
        if(ac!=null) $("count-approvals").textContent=ac;
        if(res[1].data && res[1].data.length){
          TASKS=res[1].data.map(function(t){
            return {title:t.title||"(بدون عنوان)", emp:"—", status:t.status||"—"};
          });
          renderTasks();
        }
        $("sync-status").innerHTML='<span class="ok">تمت المزامنة مع Supabase ✓ · موظفين: '+(ec!=null?ec:13)+' · مهام: '+(tc!=null?tc:TASKS.length)+' · اعتمادات: '+(ac!=null?ac:17)+' · '+new Date().toLocaleTimeString("ar-EG")+'</span>';
      }).catch(function(err){
        supaLoading=false;
        $("sync-status").textContent="تعذرت المزامنة من Supabase: "+(err&&err.message?err.message:err)+" — التطبيق يعمل بالبيانات المدمجة.";
      });
    }catch(err){
      supaLoading=false;
      $("sync-status").textContent="تعذرت المزامنة: "+err.message+" — التطبيق يعمل بالبيانات المدمجة.";
    }
  }, function(msg){
    supaLoading=false;
    $("sync-status").textContent=msg+" — التطبيق يعمل بالبيانات المدمجة.";
  });
}

/* ---------- المشهد 3D — النسخة المحسّنة ---------- */
/* أرضية خشبية بنسيج، جدران بيضاء بنوافذ، نباتات، مصابيح معلقة،
   مكتب مدير + طاولة اجتماع دائرية، كاميرا شبه مستوى العين،
   إضاءة دافئة وظلال ناعمة. الشخصيات مبنية برمجياً بـ Three.js
   (ليست ملف .glb): رأس بملامح وشعر، جذع مفصلي، ذراعان ورجلان. */
var view3D=false, renderer=null, scene3=null, anims=[], badgeMeshes={}, screenMeshes={};
var watchIv=null, threeBuilt=false;
/* Phase C: all 13 employees are animated GLB figures (Karim + Sara from Phase B, other 11 from Phase C) */
var USE_GLB=false, glbMixers=[], glbKarim=null, glbSara=null, glbFigs={}, glbWalkers=[];
var glbLoaded={karim:false, sara:false, laila:false, nour:false, hesham:false, sami:false, tariq:false, mona:false, youssef:false, salma:false, omar:false, maryam:false, legal:false}, glbErrors=[];
window.__GLB_LOADED=glbLoaded; window.__GLB_ERRORS=glbErrors;
var GLB_SCALE=2.0, GLB_SEAT_Y=-0.15;

function glbPlay(fig, name, fade){
  if(!fig || !fig.clips[name]) return null;
  var act=fig.mixer.clipAction(fig.clips[name]);
  if(fig.current && fig.current!==act){ fig.current.fadeOut(fade===undefined?0.6:fade); }
  act.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(fade===undefined?0.6:fade).play();
  fig.current=act;
  return act;
}
function glbFaceAlong(fig, dx, dz){ fig.root.rotation.y=Math.atan2(dx, dz); }
/* Phase D: walker pacing (spec §0.3) — max 2 walkers at once, 1.5s between walk starts */
var __lastWalkStart=-10;
function updateWalker(w, dt){
  if(!w) return;
  w.stateT+=dt;
  if(w.state==="type" && w.stateT>w.typeDur){
    var walkingNow=glbWalkers.filter(function(o){ return o!==w && (o.state==="walkOut" || o.state==="walkBack"); }).length;
    if(walkingNow>=2 || (performance.now()/1000 - __lastWalkStart) < 1.5){ return; }
    __lastWalkStart=performance.now()/1000;
    w.state="walkOut"; w.stateT=0; glbPlay(w,"Walk");
  } else if(w.state==="walkOut"){
    var p=Math.min(1, w.stateT/w.walkDur);
    w.root.position.x=w.walkFrom.x+(w.walkTo.x-w.walkFrom.x)*p;
    w.root.position.z=w.walkFrom.z+(w.walkTo.z-w.walkFrom.z)*p;
    w.root.position.y=GLB_SEAT_Y*(1-p);
    glbFaceAlong(w, w.walkTo.x-w.walkFrom.x, w.walkTo.z-w.walkFrom.z);
    if(p>=1){ w.state="sitTable"; w.stateT=0; glbPlay(w,"Sit"); }
  } else if(w.state==="sitTable" && w.stateT>w.sitDur){
    w.state="walkBack"; w.stateT=0; glbPlay(w,"Walk");
  } else if(w.state==="walkBack"){
    var p2=Math.min(1, w.stateT/w.walkDur);
    w.root.position.x=w.walkTo.x+(w.walkFrom.x-w.walkTo.x)*p2;
    w.root.position.z=w.walkTo.z+(w.walkFrom.z-w.walkTo.z)*p2;
    w.root.position.y=GLB_SEAT_Y*p2;
    glbFaceAlong(w, w.walkFrom.x-w.walkTo.x, w.walkFrom.z-w.walkTo.z);
    if(p2>=1){ w.state="type"; w.stateT=0; w.root.rotation.y=0; w.root.position.y=GLB_SEAT_Y; glbPlay(w,"Type"); }
  }
}
function updateSara(dt){
  var s=glbSara; if(!s) return;
  window.__SARA_STATE=s.state;
  window.__SARA_POS={x:s.root.position.x, z:s.root.position.z};
  updateWalker(s, dt);
}
function updateWalkers(dt){
  glbWalkers.forEach(function(w){ updateWalker(w, dt); });
  window.__WALKER_STATES=glbWalkers.map(function(w){ return w.emp.id+":"+w.state+"@"+Math.round(w.root.position.x*10)/10+","+Math.round(w.root.position.z*10)/10; });
  window.__GLB_FIGS=Object.keys(glbFigs);
}
function loadAnimatedFigures(){
  var loader=new THREE.GLTFLoader();
  function setupFigure(gltf, emp, x, z, seatY){
    var root=gltf.scene;
    root.scale.set(GLB_SCALE,GLB_SCALE,GLB_SCALE);
    root.position.set(x,seatY,z);
    root.traverse(function(o){ o.userData.code=emp.code; });
    var lbl=labelSprite(emp.name, emp.hired!==false);
    lbl.scale.set(1.1,0.375,1); lbl.position.set(0,2.0,0); root.add(lbl);
    var badge=new THREE.Mesh(new THREE.SphereGeometry(0.05,12,12),
      new THREE.MeshBasicMaterial({color:(emp.hired!==false?0x3ecf8e:0x8b95ab)}));
    badge.position.set(0,1.75,0); root.add(badge);
    scene3.add(root);
    var mixer=new THREE.AnimationMixer(root);
    var clips={};
    gltf.animations.forEach(function(c){ clips[c.name]=c; });
    glbMixers.push(mixer);
    return {root:root, mixer:mixer, clips:clips, emp:emp, current:null};
  }
  function armWalker(fig, from, to, typeDur, walkDur, sitDur){
    fig.state="type"; fig.stateT=0;
    fig.walkFrom=from; fig.walkTo=to;
    fig.typeDur=typeDur; fig.walkDur=walkDur; fig.sitDur=sitDur;
    glbWalkers.push(fig);
  }
  /* Phase D: Karim is the MPFB v3 figure (realistic-stylized, accepted 15:47);
     old procedural GLB kept as models/karim-animated-procedural-backup.glb */
  loader.load("models/karim-mpfb-v3.glb", function(g){
    glbKarim=setupFigure(g, EMPLOYEES[0], 0, -4.45, GLB_SEAT_Y);
    glbFigs.karim=glbKarim;
    /* Karim's behavior loop (spec §3): type 25s → walk to meeting table
       chair 0 (14.6,3) → sit 45s → walk back → type. walkDur = 16.4/1.5 ≈ 10.9s */
    armWalker(glbKarim, {x:0, z:-4.45}, {x:14.6, z:3}, 25, 10.9, 45);
    glbPlay(glbKarim, "Type", 0.2);
    glbLoaded.karim=true;
  }, undefined, function(err){ glbErrors.push("karim: "+((err&&err.message)||err)); });
  loader.load("models/sara-animated.glb", function(g){
    glbSara=setupFigure(g, empByCode("SARA"), 9, 4.35, GLB_SEAT_Y);
    glbFigs.sara=glbSara;
    armWalker(glbSara, {x:9, z:4.35}, {x:8.4, z:3}, 8, 1.8, 4);
    glbPlay(glbSara, "Type", 0.2);
    glbLoaded.sara=true;
  }, undefined, function(err){ glbErrors.push("sara: "+((err&&err.message)||err)); });
  var GLB_FIGURES=[
    {id:"laila", code:"LAYLA", file:"models/laila-animated.glb", x:-9, z:-0.25},
    {id:"nour", code:"NOUR", file:"models/nour-animated.glb", x:-3, z:-0.25},
    {id:"hesham", code:"HISHAM", file:"models/hesham-animated.glb", x:3, z:-0.25},
    {id:"sami", code:"SAMI", file:"models/sami-animated.glb", x:9, z:-0.25, walker:{to:{x:9.95, z:0.32}, typeDur:11, walkDur:2.0, sitDur:5}},
    {id:"tariq", code:"TAREK", file:"models/tariq-animated.glb", x:-9, z:4.35},
    {id:"mona", code:"MONA", file:"models/mona-animated.glb", x:-3, z:4.35},
    {id:"youssef", code:"YOUSEF", file:"models/yousef-animated.glb", x:3, z:4.35},
    {id:"salma", code:"SALMA", file:"models/salma-animated.glb", x:-9, z:8.95},
    {id:"omar", code:"OMAR", file:"models/omar-animated.glb", x:-3, z:8.95},
    {id:"maryam", code:"MARYAM", file:"models/maryam-animated.glb", x:3, z:8.95},
    {id:"legal", code:"LEGAL", file:"models/legal-animated.glb", x:9, z:8.95, walker:{to:{x:9.95, z:5.68}, typeDur:14, walkDur:2.4, sitDur:5}}
  ];
  GLB_FIGURES.forEach(function(f){
    loader.load(f.file, function(g){
      var fig=setupFigure(g, empByCode(f.code), f.x, f.z, GLB_SEAT_Y);
      glbFigs[f.id]=fig;
      if(f.walker){ armWalker(fig, {x:f.x, z:f.z}, f.walker.to, f.walker.typeDur, f.walker.walkDur, f.walker.sitDur); }
      glbPlay(fig, "Type", 0.2);
      glbLoaded[f.id]=true;
    }, undefined, function(err){ glbErrors.push(f.id+": "+((err&&err.message)||err)); });
  });
}

function setSceneMsg(t){
  var m=$("scene-msg"); if(!m) return;
  m.textContent=t||""; m.style.display=t?"block":"none";
}
function webglAvailable(){
  try{ var c=document.createElement("canvas");
    return !!(c.getContext && (c.getContext("webgl")||c.getContext("experimental-webgl")));
  }catch(e){ return false; }
}
function loadThree(cb, fail){
  if(window.THREE && THREE.WebGLRenderer){ cb(); return; }
  var sources=["https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
               "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"];
  var errs=[], i=0;
  function next(){
    if(i>=sources.length){ fail("فشل تحميل مكتبة Three.js من cdnjs ثم jsdelivr ("+errs.join(" | ")+")"); return; }
    var src=sources[i++];
    setSceneMsg("جاري تحميل مكتبة Three.js من "+src+"…");
    var sc=document.createElement("script"); sc.src=src;
    sc.onload=function(){
      if(window.THREE && THREE.WebGLRenderer) cb();
      else { errs.push("تم التحميل من "+src+" لكن THREE غير معرّف"); next(); }
    };
    sc.onerror=function(){ errs.push("فشل التحميل من "+src); next(); };
    document.head.appendChild(sc);
  }
  next();
}
function loadGLTFLoader(cb, fail){
  if(window.THREE && THREE.GLTFLoader){ cb(); return; }
  var sources=["https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js",
               "https://unpkg.com/three@0.128.0/examples/js/loaders/GLTFLoader.js"];
  var errs=[], i=0;
  function next(){
    if(i>=sources.length){ fail("فشل تحميل GLTFLoader ("+errs.join(" | ")+")"); return; }
    var src=sources[i++];
    setSceneMsg("جاري تحميل GLTFLoader من "+src+"…");
    var sc=document.createElement("script"); sc.src=src;
    sc.onload=function(){
      if(window.THREE && THREE.GLTFLoader) cb();
      else { errs.push("تم التحميل من "+src+" لكن GLTFLoader غير معرّف"); next(); }
    };
    sc.onerror=function(){ errs.push("فشل التحميل من "+src); next(); };
    document.head.appendChild(sc);
  }
  next();
}
function fallback3D(msg){
  if(watchIv){ clearInterval(watchIv); watchIv=null; }
  setSceneMsg("");
  $("fallback-msg").style.display="block";
  $("fallback-msg").textContent="⚠️ "+msg+" تم عرض خريطة 2D بدلاً منه.";
  $("view-note").textContent=msg;
  show2D();
}
function sampleCanvas(){
  try{
    var gl=renderer.getContext(), w=renderer.domElement.width, h=renderer.domElement.height;
    var buf=new Uint8Array(4), max=0, i, j;
    for(i=1;i<=5;i++) for(j=1;j<=5;j++){
      gl.readPixels(Math.floor(w*i/6), Math.floor(h*j/6), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      max=Math.max(max, buf[0], buf[1], buf[2]);
    }
    return {blank:max<40, max:max};
  }catch(e){ return {blank:true, max:-1}; }
}

function labelSprite(name, ok){
  var cv=document.createElement("canvas"); cv.width=320; cv.height=110;
  var cx=cv.getContext("2d");
  cx.fillStyle="rgba(18,24,38,0.92)";
  cx.beginPath();
  if(cx.roundRect) cx.roundRect(4,4,312,102,14); else cx.rect(4,4,312,102);
  cx.fill();
  cx.strokeStyle=ok?"#3ecf8e":"#8b95ab"; cx.lineWidth=5; cx.stroke();
  cx.fillStyle="#ffffff"; cx.font="bold 40px Tahoma, sans-serif";
  cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText(name,160,40);
  cx.fillStyle=ok?"#3ecf8e":"#f5b546"; cx.font="bold 24px Tahoma, sans-serif";
  cx.fillText(ok?"معيّن ✓":"مرشح",160,80);
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv), transparent:true, depthTest:false}));
  sp.scale.set(2.2,0.75,1); sp.renderOrder=10; return sp;
}
function signTexture(text, w, h, bg, fg){
  var cv=document.createElement("canvas"); cv.width=w; cv.height=h;
  var cx=cv.getContext("2d");
  cx.fillStyle=bg; cx.fillRect(0,0,w,h);
  cx.fillStyle=fg; cx.font="bold "+Math.round(h*0.42)+"px Tahoma, sans-serif";
  cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText(text,w/2,h/2);
  return new THREE.CanvasTexture(cv);
}

function buildHuman(e){
  var v=VIS[e.code]||VIS.LAYLA;
  var acc=e.code==="OWNER"?0xffd166:(DEPT_COLORS[e.dept]||0x6ea8ff);
  var root=new THREE.Group();
  var M=function(c,r){ return new THREE.MeshStandardMaterial({color:c, roughness:(r===undefined?0.7:r)}); };
  var male=v.g==="m";
  var SHIRT=M(male?0x141414:(DEPT_COLORS[e.dept]||0x6ea8ff)), JEANS=M(0x1f2636),
      SKIN=M(v.skin,0.6), HAIR=M(v.hc,0.9), ACC=M(acc,0.45), EYE=M(0x111111,0.3),
      BROW=M(v.hc,0.9), MOUTH=M(male?0x6b3a30:0xa0524a,0.5),
      CHAIR=M(0x4a3826,0.8), DARK=M(0x2a2f3a,0.8);
  var add=function(geo,mat,x,y,z,parent){
    var m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); (parent||root).add(m); return m;
  };
  add(new THREE.CylinderGeometry(0.48,0.48,0.12,20),CHAIR,0,0.42,0);
  add(new THREE.BoxGeometry(0.85,0.95,0.1),CHAIR,0,0.9,-0.4);
  var hips=new THREE.Group(); hips.position.set(0,0.6,0); root.add(hips);
  add(new THREE.BoxGeometry(0.9,0.3,0.6),JEANS,0,0,0,hips);
  var torso=new THREE.Group(); torso.position.set(0,0.15,0); hips.add(torso);
  add(new THREE.BoxGeometry(0.8,1.0,0.46),SHIRT,0,0.5,0,torso);
  add(new THREE.BoxGeometry(0.3,0.1,0.03),ACC,0,0.78,0.245,torso);
  add(new THREE.BoxGeometry(0.34,0.05,0.48),ACC,0,1.02,0,torso);
  add(new THREE.CylinderGeometry(0.12,0.13,0.2,12),SKIN,0,1.12,0,torso);
  var head=new THREE.Group(); head.position.set(0,1.45,0); torso.add(head);
  /* Pixar proportions (Karim v4 recipe): head ×1.14/×1.12/×1.16, bigger eyes, soft round nose */
  head.scale.set(1.14,1.12,1.16);
  add(new THREE.SphereGeometry(0.28,24,20),SKIN,0,0.02,0,head);
  add(new THREE.SphereGeometry(0.05,10,10),SKIN,-0.28,0,0,head);
  add(new THREE.SphereGeometry(0.05,10,10),SKIN,0.28,0,0,head);
  add(new THREE.SphereGeometry(0.048,10,10),EYE,-0.1,0.04,0.25,head);
  add(new THREE.SphereGeometry(0.048,10,10),EYE,0.1,0.04,0.25,head);
  add(new THREE.BoxGeometry(0.1,0.02,0.02),BROW,-0.1,0.11,0.26,head);
  add(new THREE.BoxGeometry(0.1,0.02,0.02),BROW,0.1,0.11,0.26,head);
  add(new THREE.SphereGeometry(0.055,12,10),SKIN,0,-0.03,0.27,head);
  add(new THREE.BoxGeometry(0.12,0.025,0.02),MOUTH,0,-0.12,0.27,head);
  if(male){
    add(new THREE.BoxGeometry(0.4,0.1,0.12),HAIR,0,-0.2,0.14,head);
    add(new THREE.BoxGeometry(0.22,0.08,0.12),HAIR,0,-0.25,0.16,head);
    add(new THREE.BoxGeometry(0.42,0.05,0.1),HAIR,0,-0.1,0.2,head);
  }
  add(new THREE.SphereGeometry(0.29,24,14,0,Math.PI*2,0,Math.PI/2),HAIR,0,0.04,0,head);
  if(v.hair==="short"){
    add(new THREE.BoxGeometry(0.46,0.07,0.1),HAIR,0,0.2,0.2,head);
  } else if(v.hair==="long"){
    add(new THREE.BoxGeometry(0.6,0.95,0.2),HAIR,0,-0.3,-0.14,head);
    add(new THREE.BoxGeometry(0.08,0.7,0.3),HAIR,-0.3,-0.12,0,head);
    add(new THREE.BoxGeometry(0.08,0.7,0.3),HAIR,0.3,-0.12,0,head);
    add(new THREE.BoxGeometry(0.5,0.07,0.1),HAIR,0,0.2,0.2,head);
  } else if(v.hair==="wavy"){
    add(new THREE.BoxGeometry(0.6,0.9,0.2),HAIR,0,-0.28,-0.14,head);
    add(new THREE.BoxGeometry(0.08,0.66,0.3),HAIR,-0.3,-0.12,0,head);
    add(new THREE.BoxGeometry(0.08,0.66,0.3),HAIR,0.3,-0.12,0,head);
    for(var i=0;i<6;i++){ add(new THREE.SphereGeometry(0.07,10,8),HAIR,(i%2?-0.3:0.3),-0.05-i*0.1,0.05,head); }
    add(new THREE.BoxGeometry(0.5,0.07,0.1),HAIR,0,0.2,0.2,head);
  } else if(v.hair==="ponytail"){
    add(new THREE.BoxGeometry(0.56,0.5,0.22),HAIR,0,-0.12,-0.12,head);
    add(new THREE.CylinderGeometry(0.07,0.04,0.7,12),HAIR,0,-0.35,-0.36,head).rotation.x=0.25;
    add(new THREE.BoxGeometry(0.48,0.07,0.1),HAIR,0,0.2,0.2,head);
  } else if(v.hair==="bun"){
    add(new THREE.BoxGeometry(0.56,0.4,0.2),HAIR,0,-0.1,-0.12,head);
    add(new THREE.SphereGeometry(0.16,16,12),HAIR,0,0.32,-0.2,head);
    add(new THREE.BoxGeometry(0.48,0.07,0.1),HAIR,0,0.2,0.2,head);
  }
  var arms=[];
  [-1,1].forEach(function(side){
    var sh=new THREE.Group(); sh.position.set(side*0.5,0.9,0); torso.add(sh);
    add(new THREE.BoxGeometry(0.22,0.6,0.22),SHIRT,0,-0.3,0,sh);
    var el=new THREE.Group(); el.position.set(0,-0.6,0); sh.add(el);
    add(new THREE.BoxGeometry(0.2,0.55,0.2),SHIRT,0,-0.27,0.06,el);
    add(new THREE.SphereGeometry(0.11,12,10),SKIN,0,-0.56,0.14,el);
    sh.rotation.x=-1.1; el.rotation.x=-0.6;
    arms.push(sh);
  });
  [-1,1].forEach(function(side){
    var th=new THREE.Group(); th.position.set(side*0.22,-0.1,0); hips.add(th);
    add(new THREE.BoxGeometry(0.26,0.26,0.84),JEANS,0,0,0.42,th);
    var kn=new THREE.Group(); kn.position.set(0,0,0.84); th.add(kn);
    add(new THREE.BoxGeometry(0.24,0.46,0.24),JEANS,0,-0.23,0,kn);
    add(new THREE.BoxGeometry(0.26,0.1,0.36),DARK,0,-0.5,0.08,kn);
  });
  var badge=new THREE.Mesh(new THREE.SphereGeometry(0.1,12,12),
    new THREE.MeshBasicMaterial({color:(e.hired!==false?0x3ecf8e:0x8b95ab)}));
  badge.position.set(0,2.8,0); root.add(badge);
  var lbl=labelSprite(e.name, e.hired!==false); lbl.position.set(0,3.25,0); root.add(lbl);
  var phase=(e.code.charCodeAt(0)+e.code.length)*0.7;
  return {root:root, torso:torso, head:head, arms:arms, badge:badge, phase:phase};
}
function placeHuman(e, x, z, parent){
  var h=buildHuman(e);
  h.root.position.set(x,0,z); h.root.scale.set(1.25,1.25,1.25);
  h.root.traverse(function(o){ o.userData.code=e.code; });
  parent.add(h.root);
  badgeMeshes[e.code]=h.badge;
  anims.push(h);
  return h;
}
function woodTexture(){
  var cv=document.createElement("canvas"); cv.width=512; cv.height=512;
  var cx=cv.getContext("2d"), planks=8, pw=512/planks, i, k;
  for(i=0;i<planks;i++){
    cx.fillStyle=["#b98a58","#c4935f","#ad7d4d","#bf8d5b"][i%4];
    cx.fillRect(i*pw,0,pw,512);
    cx.fillStyle="rgba(60,34,14,0.45)"; cx.fillRect(i*pw,0,2,512);
    for(k=0;k<26;k++){
      cx.fillStyle="rgba(90,55,25,"+(0.05+Math.random()*0.10)+")";
      cx.fillRect(i*pw+Math.random()*pw, Math.random()*512, 2+Math.random()*4, 30+Math.random()*90);
    }
  }
  var t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(4,3);
  if(THREE.sRGBEncoding) t.encoding=THREE.sRGBEncoding;
  return t;
}
function wallTexture(){
  var cv=document.createElement("canvas"); cv.width=256; cv.height=256;
  var cx=cv.getContext("2d"), k;
  cx.fillStyle="#e2d0b0"; cx.fillRect(0,0,256,256);
  for(k=0;k<400;k++){
    cx.fillStyle="rgba(120,90,50,"+(Math.random()*0.04)+")";
    cx.fillRect(Math.random()*256, Math.random()*256, 3, 3);
  }
  var t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(3,2);
  return t;
}

function buildScene(){
  var container=$("scene3d");
  try{ renderer=new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true}); }
  catch(e){ throw new Error("فشل إنشاء الـrenderer (WebGL): "+((e&&e.message)||e)); }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  if(THREE.ACESFilmicToneMapping){ renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05; }
  if(THREE.sRGBEncoding) renderer.outputEncoding=THREE.sRGBEncoding;
  var cw=container.clientWidth||window.innerWidth;
  var ch=Math.max(container.clientHeight||0, 320);
  renderer.setSize(cw, ch, false);
  container.innerHTML="";
  container.appendChild(renderer.domElement);
  scene3=new THREE.Scene();
  scene3.background=new THREE.Color(0xcdbb9c);
  var camera=new THREE.PerspectiveCamera(45, cw/ch, 0.1, 300);
  var yaw=0, pitch=0.8, dist=36;
  var target=new THREE.Vector3(0, 1.4, -1.5);
  function placeCam(){
    camera.position.set(
      target.x + dist*Math.sin(yaw)*Math.sin(pitch),
      target.y + dist*Math.cos(pitch),
      target.z + dist*Math.cos(yaw)*Math.sin(pitch));
    camera.lookAt(target);
  }
  window.__setCam=function(y,p,d){ if(y!==undefined)yaw=y; if(p!==undefined)pitch=p; if(d!==undefined)dist=d; placeCam(); };
  scene3.add(new THREE.HemisphereLight(0xfff3dc, 0x6b5a48, 0.85));
  var sun=new THREE.DirectionalLight(0xffe2b8, 1.25);
  sun.position.set(-12, 20, 14); sun.castShadow=true;
  sun.shadow.mapSize.width=2048; sun.shadow.mapSize.height=2048;
  sun.shadow.camera.left=-22; sun.shadow.camera.right=22;
  sun.shadow.camera.top=18; sun.shadow.camera.bottom=-18;
  sun.shadow.camera.near=1; sun.shadow.camera.far=70;
  sun.shadow.bias=-0.0006; sun.shadow.radius=4;
  scene3.add(sun);
  [[-8,6.4,-4],[8,6.4,-4],[0,6.4,6]].forEach(function(p){
    var pt=new THREE.PointLight(0xffd9a0, 0.55, 22);
    pt.position.set(p[0], p[1], p[2]); scene3.add(pt);
  });
  function mat(c, r){ return new THREE.MeshStandardMaterial({color:c, roughness:(r===undefined?0.7:r)}); }
  function box(w,h,d,m,x,y,z,cast,recv){
    var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d), m);
    o.position.set(x,y,z); o.castShadow=(cast!==false); o.receiveShadow=(recv!==false);
    scene3.add(o); return o;
  }
  function cyl(rt,rb,h,m,x,y,z,seg){
    var o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||16), m);
    o.position.set(x,y,z); o.castShadow=true; o.receiveShadow=true; scene3.add(o); return o;
  }
  var floorMat=new THREE.MeshStandardMaterial({map:woodTexture(), roughness:0.85});
  var floor=new THREE.Mesh(new THREE.PlaneGeometry(32,26), floorMat);
  floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene3.add(floor);
  var wallMat=new THREE.MeshStandardMaterial({map:wallTexture(), roughness:0.95});
  box(32,7,0.6,wallMat,0,3.5,-13,true,true);
  box(0.6,7,26,wallMat,-16,3.5,0,true,true);
  box(0.6,7,26,wallMat,16,3.5,0,true,true);
  box(32,0.3,0.4,mat(0xb89a72,0.6),0,0.15,-12.8,false,true);
  [-7,0,7].forEach(function(z){
    box(0.2,3.4,3.2,new THREE.MeshBasicMaterial({color:0xfff1c9}),-15.65,3.2,z,false,false);
    box(0.25,3.6,0.22,mat(0x7a5a3a,0.6),-15.6,3.2,z-1.7,false,true);
    box(0.25,3.6,0.22,mat(0x7a5a3a,0.6),-15.6,3.2,z+1.7,false,true);
    box(0.25,0.22,3.6,mat(0x7a5a3a,0.6),-15.6,1.2,z,false,true);
    box(0.25,0.22,3.6,mat(0x7a5a3a,0.6),-15.6,5.2,z,false,true);
  });
  box(6,2.4,0.1,new THREE.MeshStandardMaterial({color:0xf7f7f3, roughness:0.4}),-6,3.6,-12.65,false,false);
  box(6.2,2.6,0.05,mat(0x6b4a2e,0.6),-6,3.6,-12.7,false,false);
  var clock=cyl(0.9,0.9,0.12,mat(0xf3ead8,0.5),9,4.6,-12.6,32); clock.rotation.x=Math.PI/2;
  box(0.08,0.6,0.05,mat(0x222222),9,4.8,-12.5,false,false);
  box(0.5,0.08,0.05,mat(0x222222),9.2,4.6,-12.5,false,false);
  function plant(x, z, s){
    cyl(0.5*s,0.4*s,0.9*s,mat(0xb06a42,0.8),x,0.45*s,z,16);
    var f=new THREE.Mesh(new THREE.SphereGeometry(0.9*s,16,14), mat(0x4a8f4d,0.9));
    f.position.set(x,1.8*s,z); f.castShadow=true; scene3.add(f);
    var g=new THREE.Mesh(new THREE.SphereGeometry(0.6*s,14,12), mat(0x5aa050,0.9));
    g.position.set(x+0.4*s,2.3*s,z-0.2*s); g.castShadow=true; scene3.add(g);
    var h2=new THREE.Mesh(new THREE.SphereGeometry(0.45*s,12,10), mat(0x3f7d3f,0.9));
    h2.position.set(x-0.45*s,2.2*s,z+0.15*s); h2.castShadow=true; scene3.add(h2);
  }
  plant(-14.6,-11,1.1); plant(14.6,-11,1.1); plant(14.6,9,1.0); plant(-14.6,9,1.0);
  [[-8,-4],[8,-4],[0,6]].forEach(function(p){
    cyl(0.03,0.03,1.2,mat(0x2a2a2a,0.6),p[0],7.3,p[1],8);
    cyl(0.8,0.5,0.4,mat(0xf4e6c8,0.6),p[0],6.5,p[1],24);
    var bulb=new THREE.Mesh(new THREE.SphereGeometry(0.2,12,10), new THREE.MeshBasicMaterial({color:0xfff2d0}));
    bulb.position.set(p[0],6.2,p[1]); scene3.add(bulb);
  });
  var WOOD=0xa9743f, LEG=0x4a3220; /* Pixar: warm honey wood, round legs */
  function desk(x, z, w, d, topCol){
    var top=new THREE.Mesh(new THREE.BoxGeometry(w,0.14,d), mat(topCol||WOOD, 0.45));
    top.position.set(x,1.0,z); top.castShadow=true; top.receiveShadow=true; scene3.add(top);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){
      cyl(0.09,0.09,0.92,mat(LEG,0.6),x+s[0]*(w/2-0.2),0.46,z+s[1]*(d/2-0.2),14);
    });
    /* soft rounded lip under the top edge */
    var lip=new THREE.Mesh(new THREE.BoxGeometry(w+0.06,0.06,d+0.06), mat(0xc08a4e,0.5));
    lip.position.set(x,0.9,z); lip.castShadow=true; lip.receiveShadow=true; scene3.add(lip);
  }
  function monitor(x, z, color){
    box(0.4,0.04,0.3,mat(0x222222,0.5),x,1.08,z,true,false);
    box(0.08,0.5,0.08,mat(0x222222,0.5),x,1.3,z,true,false);
    box(1.3,0.8,0.06,mat(0x111418,0.4),x,1.75,z-0.05,true,false);
    var sc=new THREE.Mesh(new THREE.PlaneGeometry(1.18,0.68),
      new THREE.MeshStandardMaterial({color:color, emissive:color, emissiveIntensity:0.35, roughness:0.3}));
    sc.position.set(x,1.75,z-0.085); sc.rotation.y=Math.PI; scene3.add(sc);
    return sc;
  }
  function chair(x, z){
    /* Pixar: round seat + rolled top rail, warm walnut */
    cyl(0.45,0.45,0.1,mat(0x6b4a2f,0.9),x,0.5,z,24);
    box(0.8,0.85,0.1,mat(0x6b4a2f,0.9),x,0.93,z-0.4,true,true);
    var rail=cyl(0.06,0.06,0.8,mat(0x6b4a2f,0.9),x,1.36,z-0.4,12);
    rail.rotation.z=Math.PI/2;
    cyl(0.04,0.04,0.45,mat(0x222222,0.5),x,0.25,z,8);
    cyl(0.35,0.35,0.05,mat(0x222222,0.5),x,0.03,z,20);
  }
  /* مكتب القائد — أكبر من مكاتب الموظفين، بإطار ذهبي ولوحة اسم؛ بلا مجسّم وبلا كرسي زائر (المجسّم المنحوت ومقعده يأتيان لاحقاً عبر مسار النحت) */
  desk(0,-8.2,6.4,2.4,0xa97a45);
  monitor(0,-8.7,0x2d5e8c);
  /* gold trim frame inset on the leader desk top */
  box(6.4,0.03,0.08,mat(0xd4a853,0.5),0,1.085,-7.1,true,false);
  box(6.4,0.03,0.08,mat(0xd4a853,0.5),0,1.085,-9.3,true,false);
  box(0.08,0.03,2.32,mat(0xd4a853,0.5),-3.1,1.085,-8.2,true,false);
  box(0.08,0.03,2.32,mat(0xd4a853,0.5),3.1,1.085,-8.2,true,false);
  /* name plate on the leader desk */
  var plate=new THREE.Mesh(new THREE.PlaneGeometry(3.6,0.55),
    new THREE.MeshBasicMaterial({map:signTexture("مدحت زهران — القائد", 1024, 160, "#3a2a1a", "#f5b546")}));
  plate.position.set(0,1.45,-7.0); plate.userData.code="OWNER"; scene3.add(plate);
  box(3.7,0.07,0.3,mat(0xd4a853,0.5),0,1.14,-7.0,true,false);
  var sign=new THREE.Mesh(new THREE.PlaneGeometry(9.5,1.1),
    new THREE.MeshBasicMaterial({map:signTexture(OWNER_LABEL, 1024, 128, "#3a2a1a", "#f5b546")}));
  sign.position.set(0,5.3,-12.6); sign.userData.code="OWNER"; scene3.add(sign);
  desk(0,-3.2,4.2,1.8,0xb0824a);
  chair(0,-2.2);
  monitor(0,-3.7,0x2d5e8c);
  if(!USE_GLB) placeHuman(EMPLOYEES[0], 0, -4.45, scene3);
  var kGlow=new THREE.Mesh(new THREE.RingGeometry(1.4,1.7,40),
    new THREE.MeshBasicMaterial({color:0x3ecf8e, side:THREE.DoubleSide, transparent:true, opacity:0.5}));
  kGlow.rotation.x=-Math.PI/2; kGlow.position.set(0,0.03,-1.6); scene3.add(kGlow);
  EMPLOYEES.slice(1).forEach(function(e, i){
    var col=i%4, row=Math.floor(i/4);
    var x=-9+col*6, z=1+row*4.6;
    var c=DEPT_COLORS[e.dept]||0x6ea8ff;
    var rug=new THREE.Mesh(new THREE.PlaneGeometry(5,3.8),
      new THREE.MeshStandardMaterial({color:c, roughness:1, transparent:true, opacity:0.22}));
    rug.rotation.x=-Math.PI/2; rug.position.set(x,0.02,z); rug.receiveShadow=true; scene3.add(rug);
    desk(x, z, 2.8, 1.4);
    chair(x, z-1.25);
    var scr=monitor(x, z, e.hired?0x2f7a5a:0x2d5e8c);
    screenMeshes[e.code]=scr;
    if(!USE_GLB) placeHuman(e, x, z-1.25, scene3);
  });
  var mx=11.5, mz=3;
  var rugM=new THREE.Mesh(new THREE.PlaneGeometry(7,6),
    new THREE.MeshStandardMaterial({color:0x9b7a5c, roughness:1}));
  rugM.rotation.x=-Math.PI/2; rugM.position.set(mx,0.02,mz); rugM.receiveShadow=true; scene3.add(rugM);
  cyl(2.2,2.2,0.12,mat(0xa97a45,0.45),mx,1.0,mz,32);
  cyl(0.18,0.25,0.9,mat(LEG,0.6),mx,0.5,mz,12);
  for(var i=0;i<6;i++){
    var a=i/6*Math.PI*2;
    var cx=mx+Math.cos(a)*3.1, cz=mz+Math.sin(a)*3.1;
    cyl(0.4,0.4,0.1,mat(0x6b4a2f,0.9),cx,0.5,cz,20);
    box(0.7,0.85,0.08,mat(0x6b4a2f,0.9),cx+Math.cos(a)*0.3,0.9,cz+Math.sin(a)*0.3,true,true);
  }
  cyl(0.25,0.25,0.06,mat(0xf7f2e8,0.4),mx+0.5,1.1,mz-0.3,20);
  var curve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(0,3.4,-3.2), new THREE.Vector3(0,3.4,-8.2)]);
  scene3.add(new THREE.Mesh(new THREE.TubeGeometry(curve,20,0.06,8,false),
    new THREE.MeshBasicMaterial({color:0x2b6cb0, transparent:true, opacity:0.6})));
  var packet=new THREE.Mesh(new THREE.SphereGeometry(0.22,12,12),
    new THREE.MeshBasicMaterial({color:0xf5b546}));
  scene3.add(packet);
  var drag=false, lx=0, ly=0, moved=0;
  var dom=renderer.domElement;
  dom.addEventListener("pointerdown", function(e){ drag=true; lx=e.clientX; ly=e.clientY; moved=0; });
  window.addEventListener("pointerup", function(){ drag=false; });
  window.addEventListener("pointermove", function(e){
    if(!drag) return;
    var dx=e.clientX-lx, dy=e.clientY-ly;
    moved+=Math.abs(dx)+Math.abs(dy);
    yaw-=dx*0.005;
    pitch=Math.min(1.2, Math.max(0.45, pitch-dy*0.005));
    lx=e.clientX; ly=e.clientY;
  });
  dom.addEventListener("wheel", function(e){
    e.preventDefault();
    dist=Math.min(52, Math.max(20, dist+e.deltaY*0.03));
  }, {passive:false});
  var ray=new THREE.Raycaster(), mouse=new THREE.Vector2();
  dom.addEventListener("click", function(e){
    if(moved>5) return;
    var r=dom.getBoundingClientRect();
    mouse.x=((e.clientX-r.left)/r.width)*2-1;
    mouse.y=-((e.clientY-r.top)/r.height)*2+1;
    ray.setFromCamera(mouse, camera);
    var hits=ray.intersectObjects(scene3.children, true);
    for(var h=0; h<hits.length; h++){
      var o=hits[h].object;
      while(o){
        if(o.userData && o.userData.code){ openChat(o.userData.code); return; }
        o=o.parent;
      }
    }
  });
  window.addEventListener("resize", function(){
    var w=container.clientWidth||window.innerWidth, hh=Math.max(container.clientHeight||0, 320);
    if(renderer){ renderer.setSize(w, hh, false); camera.aspect=w/hh; camera.updateProjectionMatrix(); }
  });
  if(USE_GLB) loadAnimatedFigures();
  var t0=performance.now();
  function loop(now){
    var t=(now-t0)/1000;
    var dt=Math.min(0.1,(now-(loop._last||now))/1000); loop._last=now;
    glbMixers.forEach(function(m){ m.update(dt); });
    updateSara(dt);
    updateWalkers(dt);
    window.__MIXER_T=glbMixers.length?glbMixers[0].time:-1;
    window.__KARIM_CLIPS=glbKarim?Object.keys(glbKarim.clips):[];
    window.__KARIM_CURRENT=(glbKarim&&glbKarim.current)?glbKarim.current.getClip().name:'none';
    window.__KARIM_CURRENT_T=(glbKarim&&glbKarim.current)?glbKarim.current.time:-1;
    window.__KARIM_W=(glbKarim&&glbKarim.current)?glbKarim.current.getEffectiveWeight():-1;
    window.__KARIM_ROOT=glbKarim?glbKarim.root:null;
    window.__KARIM_FIG=glbKarim||null;
    window.__KARIM_STATE=glbKarim?glbKarim.state:'none';
    window.__KARIM_PLAY=function(name,fade){ if(glbKarim) glbPlay(glbKarim,name,fade); }; /* Phase D: verification-only clip trigger */
    window.__SARA_CLIPS=glbSara?Object.keys(glbSara.clips):[];
    window.__SARA_CURRENT=(glbSara&&glbSara.current)?glbSara.current.getClip().name:'none';
    packet.position.copy(curve.getPointAt((t*0.15)%1));
    anims.forEach(function(a){
      var p=a.phase;
      a.torso.position.y=0.15+Math.sin(t*1.6+p)*0.012;
      a.head.rotation.y=Math.sin(t*0.6+p)*0.18;
      a.head.rotation.x=Math.sin(t*0.9+p)*0.04;
      a.arms.forEach(function(sh, i){ sh.rotation.x=-1.1+Math.sin(t*1.6+p+i)*0.02; });
    });
    placeCam();
    renderer.render(scene3, camera);
  }
  loop(performance.now());
  setInterval(function(){ loop(performance.now()); }, 33);
  threeBuilt=true;
}

function show2D(){
  view3D=false;
  $("scene3d").style.display="none";
  $("map2d").style.display="block";
  $("btn-view").textContent="مشهد 3D 🏢";
}
function show3D(){
  view3D=true;
  $("map2d").style.display="none";
  $("scene3d").style.display="block";
  $("btn-view").textContent="خريطة 2D 🗺️";
  $("fallback-msg").style.display="none";
  $("view-note").textContent="";
  if(!webglAvailable()){
    fallback3D("تشخيص 3D: سياق WebGL غير متاح في هذه الصفحة (createContext فشل).");
    return;
  }
  if(renderer){
    setSceneMsg("");
    return;
  }
  setSceneMsg("جاري تحميل مكتبة Three.js…");
  loadThree(function(){
    loadGLTFLoader(function(){ USE_GLB=true; startSceneBuild(); },
      function(msg){ USE_GLB=false; glbErrors.push(msg); startSceneBuild(); });
  }, function(msg){
    fallback3D("تشخيص 3D: "+msg+".");
  });
  function startSceneBuild(){
    setSceneMsg("جاري بناء المشهد 3D…");
    var builtAt=performance.now();
    try{ buildScene(); }
    catch(err){ fallback3D("تشخيص 3D: خطأ في بناء المشهد: "+((err&&err.message)||err)+"."); return; }
    if(watchIv) clearInterval(watchIv);
    watchIv=setInterval(function(){
      var calls=0;
      try{ calls=renderer.info.render.calls||0; }catch(e){}
      if(calls>0){
        clearInterval(watchIv); watchIv=null;
        setTimeout(function(){
          var r=sampleCanvas();
          if(r.blank){
            fallback3D("تشخيص 3D: الرسم تم (عدد استدعاءات الرسم "+calls+") لكن الشاشة ظهرت سوداء (أعلى قيمة لون في العيّنات: "+r.max+").");
          } else { setSceneMsg(""); $("view-note").textContent=""; }
        }, 200);
        return;
      }
      if(performance.now()-builtAt>3000){
        clearInterval(watchIv); watchIv=null;
        fallback3D("تشخيص 3D: تم بناء المشهد لكن لم يُرسم أي إطار خلال 3 ثوانٍ (استدعاءات الرسم = 0).");
      }
    }, 150);
  }
}

/* ---------- ربط الأزرار ---------- */
$("btn-view").addEventListener("click", function(){ view3D ? show2D() : show3D(); });
$("btn-sync").addEventListener("click", syncFromSupabase);
$("btn-mute").addEventListener("click", function(){
  muted=!muted;
  if(muted && "speechSynthesis" in window) window.speechSynthesis.cancel();
  $("btn-mute").textContent=muted?"إلغاء الكتم 🔊":"كتم الصوت 🔇";
});
$("btn-stop").addEventListener("click", function(){
  if("speechSynthesis" in window) window.speechSynthesis.cancel();
  if(recognition){ try{ recognition.stop(); }catch(e){} }
});
$("btn-close-chat").addEventListener("click", function(){ $("chat-panel").classList.remove("open"); });
$("btn-send").addEventListener("click", sendChat);
$("chat-input").addEventListener("keydown", function(ev){ if(ev.key==="Enter") sendChat(); });
$("btn-mic").addEventListener("click", function(){ $("mic-denied").style.display="none"; startMic(); });
$("btn-mic-retry").addEventListener("click", function(){ $("mic-denied").style.display="none"; startMic(); });
$("btn-test-voice").addEventListener("click", function(){
  updateVoiceDiag();
  if(!arabicVoices.length){
    addMsg("مفيش صوت عربي مثبّت في المتصفح ده، فالرد هيبقى مكتوب بس. ثبّت الصوت العربي من الدليل الأصفر فوق، وبعدها دوس الزرار ده تاني.", currentEmp?currentEmp.name:"النظام");
    return;
  }
  speak("أهلاً يا مدحت، أنا "+(currentEmp?currentEmp.name:"موظف المكتب")+". الصوت العربي شغال.");
});
$("btn-listen").addEventListener("click", function(){ if(lastReply) speak(lastReply); });
$("btn-stop-voice").addEventListener("click", function(){
  if("speechSynthesis" in window) window.speechSynthesis.cancel();
});

/* ---------- نتائج الوكلاء من Cloudflare (D1) ---------- */
// يقرأ من GET /api/results على الـ Worker بمفتاح التشغيل. المفتاح يُكتب مرة
// في الحقل ويبقى في localStorage لهذه الجلسة فقط — لا يُحفظ في أي ملف.
var WORKER_URL = "https://office-agents-trial.medhatzahran7.workers.dev";
function loadAgentResults(){
  var keyEl = $("results-key");
  var statusEl = $("results-status");
  var bodyEl = $("results-body");
  var key = (keyEl.value || "").trim() || localStorage.getItem("cf_agent_key") || "";
  if(!key){ statusEl.textContent = "اكتب مفتاح التشغيل أولاً."; return; }
  localStorage.setItem("cf_agent_key", key);
  statusEl.textContent = "جاري تحميل النتائج من الـ Worker…";
  fetch(WORKER_URL + "/api/results?key=" + encodeURIComponent(key))
    .then(function(r){ return r.json().then(function(j){ return { status: r.status, body: j }; }); })
    .then(function(res){
      if(res.status === 401 || !res.body.ok){
        statusEl.textContent = "المفتاح غير صحيح أو تعذّر التحميل (" + (res.body.error || res.status) + ").";
        return;
      }
      var rows = (res.body.karim || []).concat(res.body.agents || []);
      if(!rows.length){ statusEl.textContent = "لا توجد نتائج بعد — الطابوران فارغان."; bodyEl.innerHTML = ""; return; }
      var done = rows.filter(function(r){ return r.status === "done"; }).length;
      var pend = rows.filter(function(r){ return r.status === "pending"; }).length;
      statusEl.textContent = "النتائج: " + rows.length + " مهمة — منفذة: " + done + " · معلقة: " + pend + ".";
      bodyEl.innerHTML = rows.map(function(r){
        var who = r.assigned_to === "karim" ? "كريم (مدير عام)" : (r.assigned_to || "");
        var badge = r.status === "done" ? "✅ منفذة" : r.status === "failed" ? "❌ فشلت" : "⏳ معلقة";
        var txt = r.result ? esc(r.result) : (r.error ? "خطأ: " + esc(r.error) : "— بلا نتيجة بعد —");
        return "<div class=\"result-row\"><b>" + esc(r.title || "") + "</b> — " + esc(who) +
          " · " + badge + (r.provider ? " · " + esc(r.provider) : "") +
          "<br>" + txt + "</div>";
      }).join("");
    })
    .catch(function(e){ statusEl.textContent = "تعذّر الوصول إلى الـ Worker: " + e.message; });
}
$("btn-results").addEventListener("click", loadAgentResults);
(function(){ var saved = localStorage.getItem("cf_agent_key"); if(saved) $("results-key").value = saved; })();

/* ---------- بداية ---------- */
renderMap();
renderTasks();
show2D();
updateVoiceDiag();
})();
