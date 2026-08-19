/**
 * Bilingual layer. Every user-visible string in the app lives either here
 * (interface copy) or in lib/journey.ts as a `Localized` pair (game content).
 */

export type Lang = "en" | "ar";

export interface Localized {
  en: string;
  ar: string;
}

export const LANGS: { id: Lang; label: string; short: string; dir: "ltr" | "rtl" }[] = [
  { id: "en", label: "English", short: "EN", dir: "ltr" },
  { id: "ar", label: "العربية", short: "ع", dir: "rtl" },
];

export function dirOf(lang: Lang): "ltr" | "rtl" {
  return lang === "ar" ? "rtl" : "ltr";
}

/** Reads one side of a `Localized` pair. */
export function tx(value: Localized, lang: Lang): string {
  return value[lang];
}

export const DICT = {
  /* ---------------- brand & shell ---------------- */
  "app.name": { en: "YOU CAN", ar: "تقدر" },
  "app.loading": { en: "OPENING THE CHRONICLE…", ar: "نفتح السجل…" },
  "nav.today": { en: "Today", ar: "اليوم" },
  "nav.quests": { en: "Journeys", ar: "الرحلات" },
  "nav.fellowship": { en: "Fellowship", ar: "الرفقة" },
  "nav.hall": { en: "Hall", ar: "القاعة" },
  "shell.level": { en: "Lv.{n} · {title}", ar: "م.{n} · {title}" },
  "shell.xpTotal": { en: "{n} XP", ar: "{n} خبرة" },
  "shell.xpUnit": { en: "XP", ar: "خبرة" },
  "shell.toNext": { en: "{n} to Lv.{lvl}", ar: "{n} للمستوى {lvl}" },
  "shell.max": { en: "MAX", ar: "الأقصى" },
  "shell.streakTip": { en: "Deed streak", ar: "تتابع الأفعال" },
  "shell.wisdomTip": { en: "Wisdom gathered from stumbles", ar: "حكمة جُمعت من التعثّر" },
  "shell.firebase": { en: "☁️ firebase", ar: "☁️ فايربيس" },
  "shell.local": { en: "💾 local save", ar: "💾 حفظ محلي" },
  "shell.langTip": { en: "Switch language", ar: "تبديل اللغة" },

  /* ---------------- landing ---------------- */
  "landing.eyebrow": { en: "The Chronicle of You", ar: "سجلّ حياتك" },
  "landing.h1a": {
    en: "Your life is already a hero's journey.",
    ar: "حياتك رحلة بطل بالفعل.",
  },
  "landing.h1b": { en: "It just has no XP bar yet.", ar: "ينقصها فقط شريط خبرة." },
  "landing.sub": {
    en: "Name a real goal — lose the weight, learn the language, finish the book. You Can breaks it into the five stages every myth is made of, and pays you for walking them.",
    ar: "سمِّ هدفًا حقيقيًا — أنقص الوزن، تعلّم اللغة، أنهِ الكتاب. يقسّم «تقدر» هدفك إلى المراحل الخمس التي تُصنع منها كل أسطورة، ويكافئك على قطعها.",
  },
  "landing.ctaReturn": { en: "Return to the road", ar: "عد إلى الطريق" },
  "landing.ctaFellowship": { en: "Join a Fellowship", ar: "انضم إلى رفقة" },
  "landing.note": {
    en: "Free to join. Your chronicle is saved to your account, so it follows you to any device.",
    ar: "الانضمام مجاني. يُحفظ سجلّك في حسابك، فيتبعك إلى أي جهاز.",
  },
  "landing.continueAs": { en: "Continue as {name}", ar: "أكمل باسم {name}" },
  "landing.stagesTitle": { en: "The five stages", ar: "المراحل الخمس" },
  "landing.stagesSub": {
    en: "Same skeleton as every story you have ever loved. Now with your name in it.",
    ar: "الهيكل نفسه لكل قصة أحببتها. الآن باسمك أنت.",
  },
  "landing.f1.title": { en: "Every day is a quest", ar: "كل يوم مهمة" },
  "landing.f1.body": {
    en: "Your goal becomes a daily deed with real XP attached. Show up, get paid. Levels 1 through 15, from Wanderer to The Eternal.",
    ar: "يتحوّل هدفك إلى فعل يومي بخبرة حقيقية. احضر، واقبض. خمسة عشر مستوى من «تائه» إلى «الخالد».",
  },
  "landing.f2.title": { en: "Failure pays too", ar: "الفشل يُدفع عنه أيضًا" },
  "landing.f2.body": {
    en: "Missed a day? Write what it taught you and collect Wisdom instead. Your streak survives. Guilt is not a game mechanic here.",
    ar: "فاتك يوم؟ اكتب ما علّمك إياه واقبض حكمة بدلًا منه. تتابعك ينجو. الشعور بالذنب ليس آلية لعب هنا.",
  },
  "landing.f3.title": { en: "Stage four is the hard one", ar: "المرحلة الرابعة هي الأصعب" },
  "landing.f3.body": {
    en: "Stage four makes you do the exact thing you have been avoiding. Every journey has a dragon, and it usually has your face.",
    ar: "المرحلة الرابعة تجبرك على فعل ما كنت تتجنّبه بالضبط. لكل رحلة تنين، وغالبًا ما يحمل وجهك.",
  },
  "landing.f4.title": { en: "Fellowships", ar: "الرفقة" },
  "landing.f4.body": {
    en: "Six-letter code, and your friends are in. Live leaderboard, weekly Hero of the Week, and nowhere to hide when you slack.",
    ar: "ستة أحرف ويدخل أصدقاؤك. لوحة ترتيب حيّة، وبطل الأسبوع، ولا مكان تختبئ فيه حين تتكاسل.",
  },
  "landing.closeTitle": {
    en: "Most people quit on day nine.",
    ar: "أغلب الناس ينسحبون في اليوم التاسع.",
  },
  "landing.closeBody": {
    en: "Day nine is not failure — it is Practice, stage two of five, exactly where the story says it should hurt. Knowing that is the whole trick.",
    ar: "اليوم التاسع ليس فشلًا — إنه «تدرّب»، المرحلة الثانية من خمس، تمامًا حيث تقول القصة إنه يجب أن يؤلم. معرفة ذلك هي الحيلة كلها.",
  },
  "landing.footer": {
    en: "Built with Next.js + Firebase · You Can",
    ar: "بُني بـ Next.js و Firebase · تقدر",
  },

  /* ---------------- create hero ---------------- */
  "create.eyebrow": { en: "Character creation", ar: "إنشاء الشخصية" },
  "create.title": { en: "Forge your {hero}", ar: "اصنع {hero}" },
  "create.titleAccent": { en: "hero", ar: "بطلك" },
  "create.forging": { en: "Forging", ar: "نصنع" },
  "create.sub": {
    en: "Every myth needs a name and a face. Yours takes about nine seconds.",
    ar: "كل أسطورة تحتاج اسمًا ووجهًا. أمرك يستغرق تسع ثوانٍ.",
  },
  "create.nameLabel": { en: "Your name", ar: "اسمك" },
  "create.namePlaceholder": { en: "Rowa", ar: "رواء" },
  "create.sigil": { en: "Sigil", ar: "الشعار" },
  "create.submit": { en: "Begin the journey", ar: "ابدأ الرحلة" },
  "create.submitBusy": { en: "Lighting the candle…", ar: "نُشعل الشمعة…" },

  /* ---------------- dashboard ---------------- */
  "dash.doneToday": { en: "Today is {done}, {name}.", ar: "اليوم {done}، {name}." },
  "dash.doneWord": { en: "done", ar: "انتهى" },
  "dash.awaiting": {
    en: "{n} deeds await you, {name}.",
    ar: "{n} أفعال تنتظرك، {name}.",
  },
  "dash.awaitingOne": {
    en: "One deed awaits you, {name}.",
    ar: "فعل واحد ينتظرك، {name}.",
  },
  "dash.statLevel": { en: "Lv. {n}", ar: "المستوى {n}" },
  "dash.statStreak": { en: "day streak", ar: "يوم تتابع" },
  "dash.statWisdom": { en: "wisdom", ar: "حكمة" },
  "dash.statDeeds": { en: "deeds done", ar: "أفعال منجزة" },
  "dash.todayTitle": { en: "Today's deeds", ar: "أفعال اليوم" },
  "dash.newQuest": { en: "+ New journey", ar: "+ رحلة جديدة" },
  "dash.emptyTitle": { en: "No journey started", ar: "لا رحلة بعد" },
  "dash.emptyBody": {
    en: "A hero without a quest is just a person with a nice sword. Name one real goal and the five stages get drawn for you.",
    ar: "بطل بلا مهمة هو مجرد شخص يحمل سيفًا جميلًا. سمِّ هدفًا حقيقيًا واحدًا وسنرسم لك المراحل الخمس.",
  },
  "dash.emptyCta": { en: "Open the map", ar: "افتح الخريطة" },
  "dash.fullStandings": { en: "Full standings", ar: "الترتيب الكامل" },
  "dash.you": { en: " (you)", ar: " (أنت)" },
  "dash.rankHint": {
    en: "You sit at #{rank}. {n} XP takes the place above.",
    ar: "أنت في المركز {rank}. {n} نقطة خبرة تكفي لتجاوز من أمامك.",
  },
  "dash.chronicle": { en: "Chronicle", ar: "السجل" },
  "dash.writtenToday": { en: "Written today", ar: "كُتب اليوم" },
  "dash.progress": { en: "Progress", ar: "التقدّم" },
  "dash.whereYouStand": { en: "Where you stand", ar: "أين تقف" },
  "dash.questMeta": {
    en: "{done} of {total} deeds · {lessons} lessons",
    ar: "{done} من {total} فعل · {lessons} درسًا",
  },

  /* ---------------- quests ---------------- */
  "quests.eyebrow": { en: "The map", ar: "الخريطة" },
  "quests.title": { en: "Your journeys", ar: "رحلاتك" },
  "quests.new": { en: "+ New journey", ar: "+ رحلة جديدة" },
  "quests.formEyebrow": { en: "Answer the call", ar: "لبِّ النداء" },
  "quests.formTitle": { en: "Name your dragon", ar: "سمِّ تنينك" },
  "quests.goal": { en: "The goal", ar: "الهدف" },
  "quests.goalHint": {
    en: "Say it the way you would say it to a friend.",
    ar: "قلها كما تقولها لصديق.",
  },
  "quests.goalPlaceholder": { en: "Run 5k without stopping", ar: "أركض 5 كم دون توقف" },
  "quests.why": { en: "Why it matters", ar: "لماذا يهم" },
  "quests.whyHint": {
    en: "On day nine you will not remember. This line will.",
    ar: "في اليوم التاسع لن تتذكّر. هذا السطر سيتذكّر.",
  },
  "quests.whyPlaceholder": {
    en: "Because I want to climb the stairs at work without dying.",
    ar: "لأنني أريد صعود درج العمل دون أن أموت.",
  },
  "quests.kind": { en: "Kind of journey", ar: "نوع الرحلة" },
  "quests.length": { en: "Length of the road", ar: "طول الطريق" },
  "quests.days": { en: "{n} days", ar: "{n} يومًا" },
  "quests.planTitle": { en: "Your journey will be drawn as", ar: "ستُرسم رحلتك هكذا" },
  "quests.accept": { en: "Accept the call", ar: "لبِّ النداء" },
  "quests.accepting": { en: "Drawing the map…", ar: "نرسم الخريطة…" },
  "quests.cancel": { en: "Cancel", ar: "إلغاء" },
  "quests.emptyTitle": { en: "The map is blank", ar: "الخريطة فارغة" },
  "quests.emptyBody": {
    en: "Every legend starts with one uncomfortable decision. Pick a goal you would be a little proud to finish.",
    ar: "كل أسطورة تبدأ بقرار واحد غير مريح. اختر هدفًا ستفخر قليلًا بإنهائه.",
  },
  "quests.emptyCta": { en: "Answer the call", ar: "لبِّ النداء" },
  "quests.cardMeta": {
    en: "{pct}% · {done}/{total} deeds · {lessons} lessons",
    ar: "{pct}% · {done}/{total} فعل · {lessons} درسًا",
  },
  "quests.completed": { en: "Completed", ar: "مكتملة" },
  "quests.legendsWritten": { en: "Legends written", ar: "أساطير كُتبت" },
  "quests.doneMeta": {
    en: "{days} days · {lessons} lessons learned along the way",
    ar: "{days} يومًا · {lessons} درسًا تعلّمتها في الطريق",
  },
  "quests.setAside": { en: "Set aside", ar: "جانبًا" },
  "quests.roadsNotTaken": { en: "Roads not taken", ar: "دروب لم تُسلك" },
  "quests.shapeOf": { en: "What each stage means", ar: "ماذا تعني كل مرحلة" },
  "quests.loading": { en: "Unrolling the map…", ar: "ننشر الخريطة…" },

  /* ---------------- quest detail ---------------- */
  "quest.back": { en: "All journeys", ar: "كل الرحلات" },
  "quest.facing": {
    en: "You are facing {dragon}. {done} of {total} deeds walked · {lessons} gathered.",
    ar: "أنت تواجه {dragon}. قطعت {done} من {total} فعل · جمعت {lessons}.",
  },
  "quest.lessonsOne": { en: "1 lesson", ar: "درسًا واحدًا" },
  "quest.lessonsMany": { en: "{n} lessons", ar: "{n} درسًا" },
  "quest.completeLabel": {
    en: "Complete. You returned with the elixir. 👑",
    ar: "مكتملة. عدت بالإكسير. 👑",
  },
  "quest.pctLabel": { en: "{pct}% of the road walked", ar: "{pct}% من الطريق قُطع" },
  "quest.journeyEyebrow": { en: "The journey", ar: "الرحلة" },
  "quest.fiveStages": { en: "Five stages", ar: "المراحل الخمس" },
  "quest.stageMeta": { en: "{done}/{target} deeds", ar: "{done}/{target} فعل" },
  "quest.youAreHere": { en: "▸ You are here.", ar: "◂ أنت هنا." },
  "quest.entries": { en: "{n} entries", ar: "{n} مدخلًا" },
  "quest.setAside": { en: "Set this journey aside", ar: "ضع هذه الرحلة جانبًا" },
  "quest.setAsideNote": {
    en: "Nothing is lost — the chronicle keeps every deed you already walked.",
    ar: "لا شيء يضيع — السجل يحتفظ بكل فعل قطعته.",
  },
  "quest.notFoundTitle": { en: "No such road", ar: "لا طريق كهذا" },
  "quest.notFoundBody": {
    en: "This journey is not in your chronicle. It may have been set aside on another device.",
    ar: "هذه الرحلة ليست في سجلك. ربما وُضعت جانبًا على جهاز آخر.",
  },
  "quest.notFoundCta": { en: "Back to the map", ar: "العودة إلى الخريطة" },

  /* ---------------- deed card ---------------- */
  "deed.stageMeta": {
    en: "Stage {stage} · day {n} of {total}",
    ar: "مرحلة {stage} · اليوم {n} من {total}",
  },
  "deed.xpBadge": { en: "+{n} XP", ar: "+{n} خبرة" },
  "deed.didIt": { en: "⚔️ I did it", ar: "⚔️ فعلتها" },
  "deed.didOther": { en: "✍️ I did something else", ar: "✍️ فعلت شيئًا آخر" },
  "deed.stumbled": { en: "🩹 I stumbled", ar: "🩹 تعثّرت" },
  "deed.loggedTriumph": {
    en: "⚔️ Deed recorded for today.",
    ar: "⚔️ سُجّل فعل اليوم.",
  },
  "deed.loggedWisdom": { en: "📖 Wisdom taken for today.", ar: "📖 أُخذت حكمة اليوم." },
  "deed.comeBack": {
    en: "Come back tomorrow — the road continues at first light.",
    ar: "عد غدًا — الطريق يكمل عند أول ضوء.",
  },
  "deed.customLabel": { en: "What did you actually do?", ar: "ماذا فعلت فعلًا؟" },
  "deed.customPlaceholder": {
    en: "Walked 4 km instead of the gym.",
    ar: "مشيت 4 كم بدل النادي.",
  },
  "deed.claim": { en: "Claim +{n} XP", ar: "احصل على +{n} خبرة" },
  "deed.back": { en: "Back", ar: "رجوع" },
  "deed.noPenalty": {
    en: "No penalty here. A stumble you can name is worth more than a day you sleepwalked through.",
    ar: "لا عقوبة هنا. تعثّر تستطيع تسميته أثمن من يوم مررت به نائمًا.",
  },
  "deed.lessonLabel": { en: "What did today teach you?", ar: "ماذا علّمك اليوم؟" },
  "deed.lessonHint": {
    en: "+{w} Wisdom · +{xp} XP · your streak survives",
    ar: "+{w} حكمة · +{xp} خبرة · تتابعك ينجو",
  },
  "deed.lessonPlaceholder": {
    en: "I schedule this at 9pm when I'm already empty. Move it to the morning.",
    ar: "أجدول هذا في التاسعة مساءً وأنا فارغ أصلًا. أنقله إلى الصباح.",
  },
  "deed.recordLesson": { en: "📖 Record the lesson", ar: "📖 سجّل الدرس" },

  /* ---------------- presence & lobby ---------------- */
  "nav.lobby": { en: "Lobby", ar: "الساحة" },
  "nav.messages": { en: "Messages", ar: "الرسائل" },
  "presence.online": { en: "Online", ar: "متصل" },
  "presence.offline": { en: "Offline", ar: "غير متصل" },
  "presence.inRoom": { en: "in {room}", ar: "في {room}" },
  "presence.join": { en: "Join", ar: "انضم" },
  "presence.nobody": { en: "Nobody else is here right now.", ar: "لا أحد هنا الآن." },
  "presence.countOnline": { en: "{n} online", ar: "{n} متصل" },
  "lobby.title": { en: "The Lobby", ar: "الساحة" },
  "lobby.eyebrow": { en: "Everyone on the road", ar: "الجميع على الطريق" },
  "lobby.placeholder": { en: "Say something…", ar: "قل شيئًا…" },
  "lobby.send": { en: "Send", ar: "إرسال" },
  "lobby.empty": {
    en: "No one has spoken yet. Be the first.",
    ar: "لم يتكلّم أحد بعد. كن الأول.",
  },
  "lobby.typingOne": { en: "{name} is typing…", ar: "{name} يكتب…" },
  "lobby.typingMany": { en: "{n} people are typing…", ar: "{n} أشخاص يكتبون…" },
  "lobby.invite": { en: "Invite to a session", ar: "ادعُ إلى جلسة" },
  "lobby.invited": { en: "Invitation sent to {name}", ar: "أُرسلت الدعوة إلى {name}" },

  /* ---------------- direct messages ---------------- */
  "dm.title": { en: "Messages", ar: "الرسائل" },
  "dm.eyebrow": { en: "Just the two of you", ar: "بينكما فقط" },
  "dm.empty": { en: "No conversations yet.", ar: "لا محادثات بعد." },
  "dm.emptyBody": {
    en: "Open a friend's card and say hello. Anything sent while they are away waits for them.",
    ar: "افتح بطاقة صديق وألقِ التحية. ما تُرسله وهم غائبون ينتظرهم.",
  },
  "dm.placeholder": { en: "Write a message…", ar: "اكتب رسالة…" },
  "dm.unread": { en: "New", ar: "جديد" },
  "dm.unreadBanner": {
    en: "{n} new while you were away",
    ar: "{n} رسالة جديدة أثناء غيابك",
  },
  "dm.open": { en: "Message", ar: "مراسلة" },
  "dm.back": { en: "All conversations", ar: "كل المحادثات" },

  /* ---------------- friend requests ---------------- */
  "req.incoming": { en: "Wants to walk with you", ar: "يريد السير معك" },
  "req.outgoing": { en: "Waiting for an answer", ar: "بانتظار الرد" },
  "req.accept": { en: "Accept", ar: "قبول" },
  "req.decline": { en: "Decline", ar: "رفض" },
  "req.cancel": { en: "Cancel", ar: "إلغاء" },
  "req.send": { en: "Send request", ar: "أرسل طلبًا" },
  "req.sent": { en: "Request sent", ar: "أُرسل الطلب" },
  "req.search": { en: "Find a friend", ar: "ابحث عن صديق" },
  "req.searchHint": {
    en: "A name, @username, or friend code",
    ar: "اسم، أو اسم مستخدم، أو رمز صداقة",
  },
  "req.noResults": { en: "Nobody by that name.", ar: "لا أحد بهذا الاسم." },
  "req.pending": { en: "Pending", ar: "معلّق" },

  /* ---------------- shared quest sessions ---------------- */
  "room.title": { en: "Shared session", ar: "جلسة مشتركة" },
  "room.eyebrow": { en: "One goal, walked together", ar: "هدف واحد، تسيرون معًا" },
  "room.create": { en: "Start a session", ar: "ابدأ جلسة" },
  "room.name": { en: "What are you all working on?", ar: "على ماذا تعملون جميعًا؟" },
  "room.namePlaceholder": { en: "Morning run, 30 minutes", ar: "جري الصباح، ثلاثون دقيقة" },
  "room.start": { en: "Open the session", ar: "افتح الجلسة" },
  "room.join": { en: "Join the session", ar: "انضم إلى الجلسة" },
  "room.leave": { en: "Leave", ar: "مغادرة" },
  "room.members": { en: "{n} here", ar: "{n} هنا" },
  "room.feed": { en: "Live feed", ar: "البث المباشر" },
  "room.feedEmpty": { en: "Nothing yet. Do something.", ar: "لا شيء بعد. افعل شيئًا." },
  "room.iDidIt": { en: "⚔️ I did it", ar: "⚔️ فعلتها" },
  "room.iStumbled": { en: "🩹 I stumbled", ar: "🩹 تعثّرت" },
  "room.joined": { en: "{name} joined", ar: "انضم {name}" },
  "room.left": { en: "{name} left", ar: "غادر {name}" },
  "room.deed": { en: "{name} did it", ar: "{name} فعلها" },
  "room.wisdom": { en: "{name} stumbled — and said so", ar: "{name} تعثّر — وقالها" },
  "room.notFound": { en: "That session has ended", ar: "انتهت هذه الجلسة" },
  "room.full": { en: "That session is full", ar: "الجلسة ممتلئة" },
  "room.share": { en: "Invite a friend", ar: "ادعُ صديقًا" },

  /* ---------------- usernames ---------------- */
  "user.label": { en: "Username", ar: "اسم المستخدم" },
  "user.hint": {
    en: "Letters, numbers and underscores. This is how friends find you.",
    ar: "حروف وأرقام وشرطات سفلية. هكذا يجدك أصدقاؤك.",
  },
  "user.placeholder": { en: "ROWA_123", ar: "ROWA_123" },
  "user.checking": { en: "Checking…", ar: "جارٍ التحقق…" },
  "user.available": { en: "{handle} is free", ar: "{handle} متاح" },
  "user.taken": { en: "{handle} is already taken", ar: "{handle} مأخوذ بالفعل" },
  "user.yours": { en: "This is already yours", ar: "هذا لك بالفعل" },
  "user.errShort": { en: "At least {n} characters.", ar: "{n} أحرف على الأقل." },
  "user.errLong": { en: "At most {n} characters.", ar: "{n} حرفًا كحد أقصى." },
  "user.errShape": {
    en: "Use letters, numbers and underscores only.",
    ar: "استخدم الحروف والأرقام والشرطات السفلية فقط.",
  },
  "user.errReserved": { en: "That name is reserved.", ar: "هذا الاسم محجوز." },
  "user.errLeading": {
    en: "Cannot begin with an underscore.",
    ar: "لا يمكن أن يبدأ بشرطة سفلية.",
  },
  "user.errClaim": {
    en: "Someone claimed that name first. Try another.",
    ar: "سبقك أحدهم إلى هذا الاسم. جرّب غيره.",
  },
  "user.unchecked": {
    en: "Could not check availability — you can still try it.",
    ar: "تعذّر التحقق من التوفّر — لا يزال بإمكانك تجربته.",
  },
  "user.none": { en: "No username yet", ar: "لا اسم مستخدم بعد" },
  "user.claim": { en: "Claim it", ar: "احجزه" },

  /* ---------------- profile ---------------- */
  "nav.friends": { en: "Friends", ar: "الأصدقاء" },
  "profile.title": { en: "Profile", ar: "الملف" },
  "profile.eyebrow": { en: "Your public face", ar: "وجهك العام" },
  "profile.edit": { en: "Edit profile", ar: "تعديل الملف" },
  "profile.save": { en: "Save", ar: "حفظ" },
  "profile.cancel": { en: "Cancel", ar: "إلغاء" },
  "profile.tagline": { en: "One line about your quest", ar: "سطر واحد عن رحلتك" },
  "profile.taglinePlaceholder": {
    en: "Chasing a 5k and losing to my own excuses.",
    ar: "أطارد خمسة كيلومترات وأخسر أمام أعذاري.",
  },
  "profile.taglineHint": { en: "{n} characters left", ar: "بقي {n} حرفًا" },
  "profile.share": { en: "Share my profile", ar: "شارك ملفي" },
  "profile.copied": { en: "Copied", ar: "نُسخ" },
  "profile.joined": { en: "Walking since {date}", ar: "يسير منذ {date}" },
  "profile.onTheRoad": { en: "Currently walking", ar: "يسير حاليًا" },
  "profile.noQuests": { en: "No open journeys.", ar: "لا رحلات مفتوحة." },
  "profile.private": {
    en: "Deeds and wisdom lessons stay private. Only what you see here is public.",
    ar: "تبقى الأفعال ودروس الحكمة خاصة. ما تراه هنا فقط هو العام.",
  },
  "profile.notFound": { en: "No hero by that code", ar: "لا بطل بهذا الرمز" },
  "profile.notFoundBody": {
    en: "Check the six characters, or ask them to send their code again.",
    ar: "راجع الأحرف الستة، أو اطلب منهم إرسال الرمز مجددًا.",
  },
  "profile.addFriend": { en: "Add as friend", ar: "أضِف كصديق" },
  "profile.isFriend": { en: "Already your friend", ar: "صديقك بالفعل" },
  "profile.isYou": { en: "This is you", ar: "هذا أنت" },

  /* ---------------- friends ---------------- */
  "friends.title": { en: "Friends", ar: "الأصدقاء" },
  "friends.eyebrow": { en: "Who walks beside you", ar: "من يسير بجانبك" },
  "friends.add": { en: "Add a friend", ar: "أضف صديقًا" },
  "friends.addedTitle": { en: "{name} joined your circle", ar: "انضم {name} إلى دائرتك" },
  "friends.addedBody": {
    en: "You will see each other's progress from now on.",
    ar: "سترى كل منكما تقدّم الآخر من الآن.",
  },
  "friends.emptyTitle": { en: "Nobody yet", ar: "لا أحد بعد" },
  "friends.emptyBody": {
    en: "Share your friend code and add theirs. Friends appear on your journey map, walking their own roads.",
    ar: "شارك رمز صداقتك وأضف رمزهم. يظهر الأصدقاء على خريطة رحلتك، يسيرون دروبهم.",
  },
  "friends.remove": { en: "Remove", ar: "إزالة" },
  "friends.removeConfirm": { en: "Remove {name}?", ar: "إزالة {name}؟" },
  "friends.count": { en: "{n} friends", ar: "{n} أصدقاء" },
  "friends.countOne": { en: "1 friend", ar: "صديق واحد" },
  "friends.viewProfile": { en: "View profile", ar: "عرض الملف" },
  "friends.lastSeen": { en: "updated {when}", ar: "حُدّث {when}" },

  /* ---------------- AI assistance ---------------- */
  "ai.describeLabel": { en: "Describe it in your own words", ar: "صِفه بكلماتك" },
  "ai.describeHint": {
    en: "Rough is fine — it will be turned into a concrete goal.",
    ar: "يكفي وصف تقريبي — سيتحوّل إلى هدف محدّد.",
  },
  "ai.describePlaceholder": {
    en: "I want to get fit but I keep quitting",
    ar: "أريد أن أصبح رياضيًا لكنني أستسلم دائمًا",
  },
  "ai.draft": { en: "✨ Draft my quest", ar: "✨ صُغ رحلتي" },
  "ai.drafting": { en: "Thinking…", ar: "جارٍ التفكير…" },
  "ai.drafted": { en: "Drafted — edit anything below.", ar: "جاهز — عدّل ما تشاء بالأسفل." },
  "ai.failed": {
    en: "Could not draft that. Fill it in below instead.",
    ar: "تعذّرت الصياغة. املأ الحقول بالأسفل بدلًا من ذلك.",
  },
  "ai.paint": { en: "🎨 Paint this road", ar: "🎨 ارسم هذا الطريق" },
  "ai.painting": { en: "Painting…", ar: "جارٍ الرسم…" },
  "ai.repaint": { en: "Repaint", ar: "أعد الرسم" },
  "ai.paintFailed": { en: "Could not paint it. Try again.", ar: "تعذّر الرسم. حاول مجددًا." },
  "ai.paintHint": {
    en: "Give this journey its own landscape, drawn from your goal.",
    ar: "امنح هذه الرحلة منظرها الخاص، مستوحى من هدفك.",
  },

  "ai.suggestedEyebrow": { en: "Chosen for you", ar: "مختارة لك" },
  "ai.suggestedTitle": { en: "Roads that would suit you", ar: "دروب تناسبك" },
  "ai.matching": { en: "Looking for a good match…", ar: "نبحث عن الأنسب…" },
  "ai.noMatches": {
    en: "Nothing that fits you yet — try the full board below.",
    ar: "لا شيء يناسبك بعد — جرّب اللوحة الكاملة بالأسفل.",
  },

  /* ---------------- open roads ---------------- */
  "roads.eyebrow": { en: "Open roads", ar: "دروب مفتوحة" },
  "roads.title": { en: "Roads everyone is walking", ar: "دروب يسير فيها الجميع" },
  "roads.walkers": { en: "{n} walking", ar: "{n} يسيرون" },
  "roads.walkersOne": { en: "1 walking", ar: "شخص واحد يسير" },
  "roads.empty": {
    en: "No open roads yet. Start a journey and yours will show here.",
    ar: "لا دروب مفتوحة بعد. ابدأ رحلة وسيظهر دربك هنا.",
  },
  "roads.loading": { en: "Looking down the roads…", ar: "نتفقّد الدروب…" },

  /* ---------------- walking together ---------------- */
  "walk.invite": { en: "Invite a friend to this road", ar: "ادعُ صديقًا إلى هذا الطريق" },
  "walk.inviteShort": { en: "Invite", ar: "دعوة" },
  "walk.inviteText": {
    en: "I'm walking \"{title}\" on You Can — {days} days. Walk it with me: {url}",
    ar: "أسير في «{title}» على «تقدر» — {days} يومًا. سِر معي: {url}",
  },
  "walk.inviteCopied": { en: "Invitation copied", ar: "نُسخت الدعوة" },
  "walk.adopt": { en: "Walk this too", ar: "سِر فيه أيضًا" },
  "walk.adopting": { en: "Opening the road…", ar: "نفتح الطريق…" },
  "walk.already": { en: "Already on this road", ar: "أنت على هذا الطريق" },
  "walk.adopted": {
    en: "You are both walking “{title}” now",
    ar: "أنتما الآن تسيران في «{title}»",
  },
  "walk.adoptedBody": {
    en: "Open the quest map — they are on your road.",
    ar: "افتح خريطة الرحلة — هم على طريقك.",
  },
  "walk.friendsTitle": { en: "Roads your friends are walking", ar: "دروب يسير فيها أصدقاؤك" },
  "walk.friendsEyebrow": { en: "Walk together", ar: "سيروا معًا" },
  "walk.friendsEmpty": {
    en: "None of your friends have an open journey yet.",
    ar: "لا أحد من أصدقائك في رحلة مفتوحة بعد.",
  },
  "walk.byWho": { en: "with {name}", ar: "مع {name}" },
  "walk.dayCount": { en: "{n} days", ar: "{n} يومًا" },

  /* ---------------- journey map ---------------- */
  "map.eyebrow": { en: "Journey map", ar: "خريطة الرحلة" },
  "map.title": { en: "The road", ar: "الطريق" },
  "map.hint": {
    en: "Tap a landmark, or a 📖 to reread what a day taught you.",
    ar: "اضغط على معلم، أو على 📖 لتقرأ ما علّمك ذلك اليوم.",
  },
  "map.youAreHere": { en: "You are here", ar: "أنت هنا" },
  "map.start": { en: "Ordinary world", ar: "العالم العادي" },
  "map.end": { en: "The elixir", ar: "الإكسير" },
  "map.locked": { en: "Not reached yet", ar: "لم تصل إليها بعد" },
  "map.cleared": { en: "Cleared", ar: "مكتملة" },
  "map.current": { en: "You are walking this", ar: "أنت تسير فيها الآن" },
  "map.lessonMarker": { en: "Wisdom lesson · {day}", ar: "درس حكمة · {day}" },
  "map.deedMarker": { en: "Deed · {day}", ar: "فعل · {day}" },
  "map.legendDeeds": { en: "deeds walked", ar: "أفعال مقطوعة" },
  "map.legendLessons": { en: "lessons gathered", ar: "دروس مجموعة" },
  "map.openStage": { en: "Stage: {name}", ar: "مرحلة: {name}" },
  "map.legendCompanions": { en: "on this road with you", ar: "معك على هذا الطريق" },
  "map.companionMarker": { en: "{name} · {pct}% along", ar: "{name} · قطع {pct}%" },
  "map.matchExact": { en: "the same goal", ar: "الهدف نفسه" },
  "map.matchCategory": { en: "the same kind of goal", ar: "هدف من النوع نفسه" },
  "map.companionProgress": {
    en: "{done} of {total} deeds",
    ar: "{done} من {total} فعل",
  },
  "map.ahead": { en: "{n}% ahead of you", ar: "متقدّم عليك بـ {n}%" },
  "map.behind": { en: "{n}% behind you", ar: "متأخّر عنك بـ {n}%" },
  "map.together": { en: "level with you", ar: "في نفس موضعك" },
  "map.noCompanions": {
    en: "Nobody else is on this road yet. Share your fellowship code.",
    ar: "لا أحد معك على هذا الطريق بعد. شارك رمز رفقتك.",
  },

  /* ---------------- echoes ---------------- */
  "echo.title": { en: "You learned this {when}", ar: "تعلّمت هذا {when}" },
  "echo.from": { en: "from “{quest}”", ar: "من «{quest}»" },
  "echo.today": { en: "today", ar: "اليوم" },
  "echo.yesterday": { en: "yesterday", ar: "أمس" },
  "echo.days2": { en: "2 days ago", ar: "قبل يومين" },
  "echo.daysN": { en: "{n} days ago", ar: "قبل {n} أيام" },
  "echo.weeks1": { en: "last week", ar: "قبل أسبوع" },
  "echo.weeks2": { en: "2 weeks ago", ar: "قبل أسبوعين" },
  "echo.weeksN": { en: "{n} weeks ago", ar: "قبل {n} أسابيع" },
  "echo.months1": { en: "last month", ar: "قبل شهر" },
  "echo.months2": { en: "2 months ago", ar: "قبل شهرين" },
  "echo.monthsN": { en: "{n} months ago", ar: "قبل {n} أشهر" },
  "echo.monthsMany": { en: "{n} months ago", ar: "قبل {n} شهرًا" },

  /* ---------------- fellowship ---------------- */
  "fel.eyebrow": { en: "Group journey", ar: "رحلة جماعية" },
  "fel.title": { en: "No one walks it alone", ar: "لا أحد يسير وحده" },
  "fel.body": {
    en: "A Fellowship is a shared road. Everyone keeps their own quests, but the XP lands on one standings board — and there is nowhere to hide when you skip a week. Six letters is all it takes to pull a friend in.",
    ar: "الرفقة درب مشترك. كل واحد يحتفظ بمهامه، لكن الخبرة تُجمع على لوحة ترتيب واحدة — ولا مكان تختبئ فيه حين تتغيّب أسبوعًا. ستة أحرف تكفي لجذب صديق.",
  },
  "fel.localNote": {
    en: "Running on local save: your company is seeded with four rival heroes so the board is alive. Add Firebase keys to play with real friends.",
    ar: "أنت على الحفظ المحلي: رفقتك مزوّدة بأربعة أبطال منافسين حتى تكون اللوحة حيّة. أضف مفاتيح Firebase للعب مع أصدقاء حقيقيين.",
  },
  "fel.tabJoin": { en: "Join with a code", ar: "انضم برمز" },
  "fel.tabFound": { en: "Found a company", ar: "أسّس رفقة" },
  "fel.codeLabel": { en: "Fellowship code", ar: "رمز الرفقة" },
  "fel.codeHint": {
    en: "Six letters and numbers, e.g. K7RQ2M",
    ar: "ستة أحرف وأرقام، مثل K7RQ2M",
  },
  "fel.codeError": {
    en: "No company answers to that code. Check the letters.",
    ar: "لا رفقة بهذا الرمز. راجع الحروف.",
  },
  "fel.join": { en: "🤝 Join the company", ar: "🤝 انضم إلى الرفقة" },
  "fel.nameLabel": { en: "Company name", ar: "اسم الرفقة" },
  "fel.namePlaceholder": { en: "The Dawn Riders", ar: "فرسان الفجر" },
  "fel.mottoLabel": { en: "Motto", ar: "الشعار" },
  "fel.mottoHint": {
    en: "Optional. Make it slightly too dramatic.",
    ar: "اختياري. اجعله دراميًا أكثر من اللازم قليلًا.",
  },
  "fel.mottoPlaceholder": {
    en: "We rise before the excuses do.",
    ar: "ننهض قبل أن تنهض الأعذار.",
  },
  "fel.found": { en: "⚔️ Raise the banner", ar: "⚔️ ارفع الراية" },
  "fel.copyHint": { en: "Tap the code to copy it.", ar: "اضغط الرمز لنسخه." },
  "fel.copied": { en: "Copied — send it to a friend.", ar: "نُسخ — أرسله إلى صديق." },
  "fel.crownXp": { en: "Hero of the Week", ar: "بطل الأسبوع" },
  "fel.crownXpNote": { en: "most experience earned", ar: "الأكثر خبرة" },
  "fel.crownStreak": { en: "Flame Keeper", ar: "حارس الشعلة" },
  "fel.crownStreakNote": { en: "longest unbroken streak", ar: "أطول تتابع متصل" },
  "fel.crownWisdom": { en: "Sage of the Company", ar: "حكيم الرفقة" },
  "fel.crownWisdomNote": { en: "most wisdom gathered", ar: "الأكثر حكمة" },
  "fel.summary": {
    en: "{n} heroes · {xp} XP · {deeds} deeds together",
    ar: "{n} أبطال · {xp} خبرة · {deeds} فعلًا معًا",
  },
  "fel.standings": { en: "Standings", ar: "الترتيب" },
  "fel.rival": { en: "rival", ar: "منافس" },
  "fel.leave": { en: "Leave the fellowship", ar: "غادر الرفقة" },

  /* ---------------- hall ---------------- */
  "hall.badgesEyebrow": { en: "Trophy hall", ar: "قاعة الكؤوس" },
  "hall.badges": { en: "Badges", ar: "الأوسمة" },
  "hall.filterAll": { en: "All", ar: "الكل" },
  "hall.filterEarned": { en: "Earned", ar: "المكتسبة" },
  "hall.locked": { en: "Still locked", ar: "ما زال مقفلًا" },
  "hall.statBadges": { en: "badges", ar: "وسام" },
  "hall.statBest": { en: "best streak", ar: "أفضل تتابع" },
  "hall.statComebacks": { en: "comebacks", ar: "عودات" },
  "hall.statLegends": { en: "legends finished", ar: "أساطير مكتملة" },
  "hall.xpTotal": { en: "{n} XP total", ar: "{n} نقطة خبرة إجمالًا" },
  "hall.xpToNext": { en: "· {n} XP to Lv.{lvl}", ar: "· {n} خبرة للمستوى {lvl}" },
  "hall.scrollsEyebrow": {
    en: "What the falls taught you",
    ar: "ما علّمتك إياه السقطات",
  },
  "hall.scrolls": { en: "Wisdom scrolls · {n} pts", ar: "لفائف الحكمة · {n} نقطة" },
  "hall.scrollsEmptyTitle": { en: "No scrolls yet", ar: "لا لفائف بعد" },
  "hall.scrollsEmptyBody": {
    en: "When you miss a day, write down why instead of feeling bad about it. That entry lands here, and it is worth points.",
    ar: "حين يفوتك يوم، اكتب السبب بدل أن تشعر بالسوء. يهبط ذلك المدخل هنا، وله نقاط.",
  },
  "hall.forgottenRoad": { en: "a forgotten road", ar: "درب منسي" },
  "hall.ladder": { en: "The ladder", ar: "السلّم" },
  "hall.titles": { en: "Titles", ar: "الألقاب" },
  "hall.levelShort": { en: "Lv.{n}", ar: "م.{n}" },
  "hall.xpShort": { en: "{n} XP", ar: "{n} خبرة" },
  "hall.saveData": { en: "Save data · {where}", ar: "بيانات الحفظ · {where}" },
  "hall.saveFirebase": { en: "Firebase", ar: "فايربيس" },
  "hall.saveLocal": { en: "this browser only", ar: "هذا المتصفح فقط" },
  "hall.reset": { en: "Start a new chronicle", ar: "ابدأ سجلًا جديدًا" },
  "hall.resetYes": { en: "Yes, burn the chronicle", ar: "نعم، أحرق السجل" },
  "hall.resetNo": { en: "Keep my legend", ar: "احتفظ بأسطورتي" },

  /* ---------------- sign in / sign up ---------------- */
  "auth.title": { en: "Your chronicle, kept safe", ar: "سجلّك، محفوظًا" },
  "auth.subtitleIn": { en: "Sign in to continue your journey.", ar: "سجّل الدخول لمتابعة رحلتك." },
  "auth.subtitleUp": {
    en: "Create an account so your legend survives this device.",
    ar: "أنشئ حسابًا لتبقى أسطورتك بعد هذا الجهاز.",
  },
  "auth.tabIn": { en: "Sign in", ar: "تسجيل الدخول" },
  "auth.tabUp": { en: "Create account", ar: "إنشاء حساب" },
  "auth.email": { en: "Email", ar: "البريد الإلكتروني" },
  "auth.emailPlaceholder": { en: "you@example.com", ar: "you@example.com" },
  "auth.password": { en: "Password", ar: "كلمة المرور" },
  "auth.passwordHint": {
    en: "At least {n} characters. A short sentence you will remember beats a jumble you will not.",
    ar: "{n} حرفًا على الأقل. جملة قصيرة تتذكّرها خير من خليط تنساه.",
  },
  "auth.show": { en: "Show", ar: "إظهار" },
  "auth.hide": { en: "Hide", ar: "إخفاء" },
  "auth.submitIn": { en: "Sign in", ar: "تسجيل الدخول" },
  "auth.submitUp": { en: "Create account", ar: "إنشاء الحساب" },
  "auth.busyIn": { en: "Signing in…", ar: "جارٍ تسجيل الدخول…" },
  "auth.busyUp": { en: "Creating…", ar: "جارٍ الإنشاء…" },
  "auth.forgot": { en: "Forgot your password?", ar: "نسيت كلمة المرور؟" },
  "auth.resetSent": {
    en: "If that email has an account, a reset link is on its way.",
    ar: "إن كان لهذا البريد حساب، فرابط إعادة التعيين في طريقه إليه.",
  },
  "auth.resetNeedEmail": { en: "Enter your email first.", ar: "أدخل بريدك أولًا." },
  "auth.needAccount": {
    en: "An account is needed to play — it is what keeps your journey safe.",
    ar: "الحساب مطلوب للعب — فهو ما يحفظ رحلتك.",
  },
  "auth.notConfigured": {
    en: "Sign-in is not configured for this deployment yet.",
    ar: "لم يُهيّأ تسجيل الدخول لهذا النشر بعد.",
  },
  "auth.switchToUp": { en: "New here? Create an account", ar: "جديد هنا؟ أنشئ حسابًا" },
  "auth.switchToIn": { en: "Already have an account? Sign in", ar: "لديك حساب؟ سجّل الدخول" },
  "auth.upgradeNote": {
    en: "Your current progress will be carried into the new account.",
    ar: "سيُنقل تقدّمك الحالي إلى الحساب الجديد.",
  },

  "auth.fieldEmailRequired": {
    en: "Enter your email address.",
    ar: "أدخل بريدك الإلكتروني.",
  },
  "auth.fieldEmailInvalid": {
    en: "That does not look like an email address.",
    ar: "لا يبدو هذا بريدًا إلكترونيًا صحيحًا.",
  },
  "auth.fieldPasswordRequired": {
    en: "Enter your password.",
    ar: "أدخل كلمة المرور.",
  },
  "auth.fieldNameRequired": {
    en: "Please enter your name.",
    ar: "من فضلك أدخل اسمك.",
  },
  "auth.fixFields": {
    en: "Check the highlighted fields above.",
    ar: "راجع الحقول المحدّدة بالأعلى.",
  },

  "auth.strength0": { en: "Too short", ar: "قصيرة جدًا" },
  "auth.strength1": { en: "Weak", ar: "ضعيفة" },
  "auth.strength2": { en: "Fair", ar: "مقبولة" },
  "auth.strength3": { en: "Good", ar: "جيدة" },
  "auth.strength4": { en: "Strong", ar: "قوية" },
  "auth.pwTooShort": { en: "Use at least {n} characters.", ar: "استخدم {n} حرفًا على الأقل." },
  "auth.pwTooLong": { en: "That is longer than {n} characters.", ar: "أطول من {n} حرفًا." },
  "auth.pwCommon": {
    en: "That password appears on every attacker's first-guess list.",
    ar: "كلمة المرور هذه ضمن أول ما يجرّبه المهاجمون.",
  },
  "auth.pwContainsEmail": {
    en: "Do not put your email inside your password.",
    ar: "لا تضع بريدك داخل كلمة المرور.",
  },
  "auth.pwRepeated": {
    en: "That is a pattern, not a password.",
    ar: "هذا نمط متكرر، لا كلمة مرور.",
  },

  "auth.errInvalid": {
    en: "Email or password is incorrect.",
    ar: "البريد أو كلمة المرور غير صحيحة.",
  },
  "auth.errInUse": {
    en: "That email may already have an account. Try signing in, or reset your password.",
    ar: "قد يكون لهذا البريد حساب بالفعل. جرّب تسجيل الدخول أو أعد تعيين كلمة المرور.",
  },
  "auth.errEmail": { en: "That email address is not valid.", ar: "هذا البريد غير صالح." },
  "auth.errWeak": { en: "That password is too weak.", ar: "كلمة المرور ضعيفة جدًا." },
  "auth.errThrottled": {
    en: "Too many attempts. Wait a few minutes and try again.",
    ar: "محاولات كثيرة. انتظر بضع دقائق ثم أعد المحاولة.",
  },
  "auth.errNetwork": {
    en: "No connection. Check your network and try again.",
    ar: "لا يوجد اتصال. تحقّق من الشبكة وحاول مجددًا.",
  },
  "auth.errReauth": {
    en: "For your security, sign in again before doing that.",
    ar: "لأمانك، سجّل الدخول مجددًا قبل تنفيذ ذلك.",
  },
  "auth.errDisabled": { en: "This account has been disabled.", ar: "تم تعطيل هذا الحساب." },
  "auth.errNotEnabled": {
    en: "That sign-in method is not enabled for this project.",
    ar: "طريقة تسجيل الدخول هذه غير مفعّلة في هذا المشروع.",
  },
  "auth.errGeneric": {
    en: "Something went wrong. Please try again.",
    ar: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
  },

  "auth.verifyTitle": { en: "Confirm your email", ar: "أكّد بريدك الإلكتروني" },
  "auth.verifyBody": {
    en: "We sent a link to {email}. Confirming it lets you recover your account if you lose your password.",
    ar: "أرسلنا رابطًا إلى {email}. تأكيده يتيح لك استعادة حسابك إن نسيت كلمة المرور.",
  },
  "auth.verifyResend": { en: "Send it again", ar: "أعد الإرسال" },
  "auth.verifySent": { en: "Sent. Check your inbox.", ar: "أُرسل. تفقّد بريدك." },
  "auth.verified": { en: "Email confirmed", ar: "تم تأكيد البريد" },

  "auth.deleteTitle": { en: "Delete account", ar: "حذف الحساب" },
  "auth.deleteBody": {
    en: "This erases your hero, every quest, and every lesson you wrote. It cannot be undone.",
    ar: "سيؤدي هذا إلى محو بطلك وكل رحلاتك وكل درس كتبته. لا يمكن التراجع.",
  },
  "auth.deleteConfirm": { en: "Delete everything", ar: "احذف كل شيء" },
  "auth.deleteCancel": { en: "Keep my account", ar: "احتفظ بحسابي" },

  /* ---------------- account & connection ---------------- */
  "acct.title": { en: "Account", ar: "الحساب" },
  "acct.anonymous": { en: "Guest chronicle", ar: "سجل ضيف" },
  "acct.anonymousBody": {
    en: "This chronicle lives only on this device. Sign in to keep it, and to reach it from your phone.",
    ar: "هذا السجل موجود على هذا الجهاز فقط. سجّل الدخول للاحتفاظ به والوصول إليه من هاتفك.",
  },
  "acct.signedInAs": { en: "Signed in as {who}", ar: "مسجّل الدخول باسم {who}" },
  "acct.signOut": { en: "Sign out", ar: "تسجيل الخروج" },
  "acct.menu": { en: "Account", ar: "الحساب" },
  "acct.openMenu": { en: "Open the account menu", ar: "افتح قائمة الحساب" },
  "acct.signOutConfirm": { en: "Sign out?", ar: "تسجيل الخروج؟" },
  "acct.signOutCancel": { en: "Stay", ar: "البقاء" },
  "acct.signOutLocalWarn": {
    en: "This device holds the only copy — signing out erases it.",
    ar: "هذا الجهاز يحمل النسخة الوحيدة — تسجيل الخروج يمحوها.",
  },
  "acct.settings": { en: "Account settings", ar: "إعدادات الحساب" },
  "acct.syncing": { en: "Saved to the cloud", ar: "محفوظ في السحابة" },
  "acct.offline": { en: "Offline — changes will sync", ar: "غير متصل — ستُزامَن التغييرات" },
  "err.save": {
    en: "Could not save that. It will retry when you reconnect.",
    ar: "تعذّر الحفظ. ستتم إعادة المحاولة عند عودة الاتصال.",
  },
  "err.title": { en: "Save failed", ar: "فشل الحفظ" },
  "err.signIn": { en: "Sign-in failed", ar: "فشل تسجيل الدخول" },
  "err.signInBody": {
    en: "The sign-in window was closed or blocked. Try again.",
    ar: "أُغلقت نافذة تسجيل الدخول أو مُنعت. حاول مرة أخرى.",
  },

  /* ---------------- invites ---------------- */
  "fel.invite": { en: "Invite a friend", ar: "ادعُ صديقًا" },
  "fel.inviteCopied": { en: "Invite link copied", ar: "نُسخ رابط الدعوة" },
  "fel.inviteText": {
    en: "Walk with me on You Can. Fellowship code: {code}",
    ar: "امشِ معي في «تقدر». رمز الرفقة: {code}",
  },
  "fel.joinPrefilled": {
    en: "You were invited to a fellowship. Tap join.",
    ar: "لقد دُعيت إلى رفقة. اضغط انضمام.",
  },
  "fel.codeInvalid": {
    en: "That code is not the right shape — six letters and numbers.",
    ar: "هذا الرمز غير صحيح — ستة أحرف وأرقام.",
  },

  /* ---------------- toasts ---------------- */
  "toast.wisdomTitle": { en: "+{n} Wisdom", ar: "+{n} حكمة" },
  "toast.wisdomBody": {
    en: "The fall was not wasted. It was written down.",
    ar: "السقطة لم تضع. لقد كُتبت.",
  },
  "toast.xpTitle": { en: "+{n} XP", ar: "+{n} خبرة" },
  "toast.streakBody": { en: "{n}-day streak burning.", ar: "تتابع {n} أيام مشتعل." },
  "toast.deedBody": { en: "Deed recorded.", ar: "سُجّل الفعل." },
  "toast.questDoneTitle": { en: "Journey complete", ar: "اكتملت الرحلة" },
  "toast.questDoneBody": {
    en: "“{title}” — you returned with the elixir. +{xp} XP.",
    ar: "«{title}» — عدت بالإكسير. +{xp} خبرة.",
  },
  "toast.levelTitle": { en: "Level {n}", ar: "المستوى {n}" },
  "toast.levelBody": { en: "You are now {title}.", ar: "أنت الآن {title}." },
  "toast.badgeTitle": { en: "Badge: {name}", ar: "وسام: {name}" },
  "toast.startTitle": { en: "The story begins", ar: "تبدأ القصة" },
  "toast.startBody": { en: "{name}, {title}.", ar: "{name}، {title}." },
  "toast.questNewTitle": { en: "A new journey opens", ar: "تنفتح رحلة جديدة" },
  "toast.questNewBody": {
    en: "“{title}” — {days} days to the elixir.",
    ar: "«{title}» — {days} يومًا حتى الإكسير.",
  },
  "toast.felFoundedTitle": { en: "Fellowship founded", ar: "تأسّست الرفقة" },
  "toast.felFoundedBody": {
    en: "Share the code {code} — no one walks this alone.",
    ar: "شارك الرمز {code} — لا أحد يسير وحده.",
  },
  "toast.felJoinedTitle": { en: "Joined {name}", ar: "انضممت إلى {name}" },
  "toast.felJoinedBody": {
    en: "Your XP now counts toward the company standings.",
    ar: "خبرتك تُحتسب الآن في ترتيب الرفقة.",
  },

  /* ---------------- greetings ---------------- */
  "greet.0": { en: "The road is open.", ar: "الطريق مفتوح." },
  "greet.1": { en: "The candle is still lit.", ar: "الشمعة ما زالت مضاءة." },
  "greet.2": { en: "Another page of the chronicle.", ar: "صفحة أخرى من السجل." },
  "greet.3": {
    en: "The dragon has not moved. Neither have you — yet.",
    ar: "التنين لم يتحرّك. وأنت أيضًا — حتى الآن.",
  },
  "greet.4": {
    en: "Stories are built out of ordinary Tuesdays.",
    ar: "الأساطير تُبنى من أيام ثلاثاء عادية.",
  },

  /* ---------------- badge tiers ---------------- */
  "tier.bronze": { en: "bronze", ar: "برونزي" },
  "tier.silver": { en: "silver", ar: "فضي" },
  "tier.gold": { en: "gold", ar: "ذهبي" },
  "tier.mythic": { en: "mythic", ar: "أسطوري" },
} as const satisfies Record<string, Localized>;

export type DictKey = keyof typeof DICT;

export function translate(
  lang: Lang,
  key: DictKey,
  params?: Record<string, string | number>
): string {
  let out: string = DICT[key][lang];
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      out = out.split(`{${k}}`).join(String(v));
    }
  }
  return out;
}
