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
  "app.name": { en: "LEGENDARY", ar: "أسطوري" },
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
    en: "Name a real goal — lose the weight, learn the language, finish the book. Legendary breaks it into the five stages every myth is made of, and pays you for walking them.",
    ar: "سمِّ هدفًا حقيقيًا — أنقص الوزن، تعلّم اللغة، أنهِ الكتاب. يقسّم «أسطوري» هدفك إلى المراحل الخمس التي تُصنع منها كل أسطورة، ويكافئك على قطعها.",
  },
  "landing.ctaNew": { en: "Forge your hero", ar: "اصنع بطلك" },
  "landing.ctaReturn": { en: "Return to the road", ar: "عد إلى الطريق" },
  "landing.ctaFellowship": { en: "Join a Fellowship", ar: "انضم إلى رفقة" },
  "landing.note": {
    en: "No sign-up needed to start. Your save lives in this browser until you add Firebase.",
    ar: "لا حاجة للتسجيل للبدء. يُحفظ تقدّمك في هذا المتصفح حتى تضيف Firebase.",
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
  "landing.f3.title": { en: "The Ordeal is real", ar: "المحنة حقيقية" },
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
    en: "Day nine is not failure — it is the Road of Trials, stage two of five, exactly where the story says it should hurt. Knowing that is the whole trick.",
    ar: "اليوم التاسع ليس فشلًا — إنه طريق الابتلاءات، المرحلة الثانية من خمس، تمامًا حيث تقول القصة إنه يجب أن يؤلم. معرفة ذلك هي الحيلة كلها.",
  },
  "landing.closeCta": { en: "Begin at stage one", ar: "ابدأ من المرحلة الأولى" },
  "landing.footer": {
    en: "Built with Next.js + Firebase · Legendary",
    ar: "بُني بـ Next.js و Firebase · أسطوري",
  },

  /* ---------------- create hero ---------------- */
  "create.eyebrow": { en: "Character creation", ar: "إنشاء الشخصية" },
  "create.title": { en: "Forge your {hero}", ar: "اصنع {hero}" },
  "create.titleAccent": { en: "hero", ar: "بطلك" },
  "create.sub": {
    en: "Every myth needs a name and a face. Yours takes about nine seconds.",
    ar: "كل أسطورة تحتاج اسمًا ووجهًا. أمرك يستغرق تسع ثوانٍ.",
  },
  "create.nameLabel": { en: "Hero name", ar: "اسم البطل" },
  "create.nameHint": {
    en: "Your real name works. So does something braver.",
    ar: "اسمك الحقيقي يصلح. وكذلك اسم أكثر جرأة.",
  },
  "create.namePlaceholder": {
    en: "e.g. Layla the Unrelenting",
    ar: "مثال: ليلى التي لا تلين",
  },
  "create.sigil": { en: "Sigil", ar: "الشعار" },
  "create.archetype": { en: "Archetype", ar: "النمط" },
  "create.archetypeHint": {
    en: "Changes which deeds pay you the most. Pick how you actually win.",
    ar: "يحدّد أي الأفعال يكافئك أكثر. اختر كيف تنتصر فعلًا.",
  },
  "create.submit": { en: "Begin the journey", ar: "ابدأ الرحلة" },
  "create.submitBusy": { en: "Lighting the candle…", ar: "نُشعل الشمعة…" },
  "create.google": {
    en: "Already have a chronicle? Sign in with Google",
    ar: "لديك سجل بالفعل؟ سجّل الدخول بجوجل",
  },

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
  "quests.shapeOf": { en: "The shape of every journey", ar: "شكل كل رحلة" },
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
