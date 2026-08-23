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
  "nav.hall": { en: "Hall", ar: "القاعة" },
  "shell.xpTotal": { en: "{n} XP", ar: "{n} خبرة" },
  "shell.xpUnit": { en: "XP", ar: "خبرة" },
  "shell.toNext": { en: "{n} to Lv.{lvl}", ar: "{n} للمستوى {lvl}" },
  "shell.max": { en: "MAX", ar: "الأقصى" },
  "shell.streakTip": { en: "Deed streak", ar: "تتابع الأفعال" },
  "shell.wisdomTip": { en: "Wisdom gathered from stumbles", ar: "حكمة جُمعت من التعثّر" },
  "shell.langTip": { en: "Switch language", ar: "تبديل اللغة" },

  /* ---------------- landing ---------------- */
  "landing.h1a": {
    en: "One goal, one step a day.",
    ar: "هدف واحد، خطوة كل يوم.",
  },
  "landing.h1b": {
    en: "Until it is actually done.",
    ar: "إلى أن تُنجزه فعلًا.",
  },
  "landing.sub": {
    en: "You Can is a goal tracker. Name something you want to finish ( read the book, run 5K, learn a new language ) and it becomes one small task a day, worth XP every time you do it, all the way to a real last day.",
    ar: "«تقدر» تطبيق يساعدك على إنهاء هدف واحد. اكتب ما تريد إنجازه (إنهاء كتاب، الجري ٥ كم، تعلّم لغة) فيقسّمه التطبيق إلى مهمة صغيرة كل يوم، وتكسب نقاط خبرة كلما أنجزت مهمة، إلى أن تصل إلى اليوم الأخير.",
  },
  "landing.ctaReturn": { en: "Return to the road", ar: "عد إلى الطريق" },
  "landing.note": { en: "Start from here", ar: "ابدأ من هنا" },
  "landing.continueAs": { en: "Continue as {name}", ar: "أكمل باسم {name}" },
  "landing.howTitle": { en: "How it works", ar: "كيف يعمل التطبيق" },
  "landing.howSub": {
    en: "Three moves. The rest of the app exists to keep you doing the second one.",
    ar: "ثلاث خطوات فقط. وكل ما في التطبيق موجود ليساعدك على الاستمرار في الخطوة الثانية.",
  },
  "landing.s1.title": { en: "Name a goal that can end", ar: "اختر هدفًا له نهاية" },
  "landing.s1.body": {
    en: "Not a habit you do forever — something with a finish line. Write it yourself, or type a vague wish and let the app turn it into a clear goal with a length between 14 and 90 days.",
    ar: "ليس عادة تكرّرها إلى الأبد، بل هدف تستطيع إنهاءه. اكتبه بنفسك، أو اكتب رغبة عامة ويحوّلها التطبيق إلى هدف واضح مدّته بين ١٤ و٩٠ يومًا.",
  },
  "landing.s2.title": { en: "Do one small thing a day", ar: "أنجز مهمة صغيرة كل يوم" },
  "landing.s2.body": {
    en: "Each day hands you a single task. Mark it done and you earn XP. Miss it and you write one line about what got in the way — that earns Wisdom, and your streak keeps going.",
    ar: "يعطيك التطبيق مهمة واحدة كل يوم. إذا أنجزتها تكسب نقاط خبرة. وإذا فاتتك، اكتب سطرًا واحدًا عن سبب ذلك، فتكسب نقاط حكمة ولا ينقطع تتابعك.",
  },
  "landing.s3.title": { en: "Reach the last day", ar: "أكمل حتى اليوم الأخير" },
  "landing.s3.body": {
    en: "Your days add up across five stages, you level up, badges unlock, and the journey closes for real when the goal is finished — not when you get bored of the app.",
    ar: "أيامك تتجمّع عبر خمس مراحل، فترتفع مستوياتك وتحصل على أوسمة. ولا تنتهي الرحلة إلا عندما تنهي هدفك فعلًا.",
  },
  "landing.stagesTitle": { en: "The five stages", ar: "المراحل الخمس" },
  "landing.stagesSub": {
    en: "Long efforts are not one flat stretch — they move through the same five phases every time. Knowing which one you are standing in tells you what to do next.",
    ar: "أي هدف طويل يمرّ بخمس مراحل متشابهة. ومعرفة المرحلة التي أنت فيها تجعلك تعرف ما الذي تفعله بعدها.",
  },
  "landing.skillsTitle": {
    en: "What the app actually does",
    ar: "ماذا يقدّم لك التطبيق",
  },
  "landing.skillsSub": {
    en: "Six parts, all of them working on the same thing: getting you to the last day.",
    ar: "ستة أشياء، كلها لغرض واحد: أن تصل إلى اليوم الأخير.",
  },
  "landing.f1.title": { en: "A goal, broken into days", ar: "هدفك مقسّم إلى أيام" },
  "landing.f1.body": {
    en: "Name your goal and it becomes one concrete deed a day, each worth real XP. Fifteen levels carry you from Wanderer to The Master, and the bar moves the moment you check in.",
    ar: "اكتب هدفك فيقسّمه التطبيق إلى فعل واحد واضح كل يوم، ولكل فعل نقاط خبرة. هناك ١٥ مستوى تبدأ من «تائه» وتنتهي بـ«الماهر»، ويتقدّم الشريط فور تسجيل إنجازك.",
  },
  "landing.f2.title": { en: "It sharpens the goal for you", ar: "يحوّل رغبتك إلى هدف واضح" },
  "landing.f2.body": {
    en: "Type a vague intention — get fit, read more — and it comes back as one finishable goal: a category, a length between 14 and 90 days, and a line in your own voice on why it matters.",
    ar: "اكتب رغبة عامة مثل «أريد أن أصبح رياضيًّا» أو «أريد أن أقرأ أكثر»، فيعيدها لك هدفًا واضحًا: نوعه، ومدّته بين ١٤ و٩٠ يومًا، وجملة بكلماتك أنت عن سبب أهميته لك.",
  },
  "landing.f3.title": { en: "Failure pays too", ar: "اليوم الذي يفوتك لا يضيع" },
  "landing.f3.body": {
    en: "Miss a day and you write what it taught you instead. That earns Wisdom and keeps the streak alive — the miss becomes a page in the chronicle, not a broken chain.",
    ar: "إذا فاتك يوم، اكتب ما تعلّمته منه. ستحصل على نقاط حكمة ولن ينقطع تتابعك، فيصبح اليوم الفائت جزءًا من قصتك بدل أن يوقفها.",
  },
  "landing.f4.title": { en: "It names what will stop you", ar: "يخبرك بما قد يوقفك" },
  "landing.f4.body": {
    en: "Every kind of goal has a predictable reason people quit: comfort for fitness, distraction for reading, the blank page for making things. The app names yours from the start, and the Push Through stage puts you in front of it on purpose.",
    ar: "لكل نوع من الأهداف سبب معروف يجعل الناس يتوقّفون: الراحة في الرياضة، والتشتّت في القراءة، والصفحة البيضاء في الأعمال الإبداعية. يوضّح لك التطبيق سببك من البداية، ثم تأتي مرحلة «اصمد» لتضعك أمامه مباشرة.",
  },
  "landing.f5.title": { en: "A hall that keeps score", ar: "قاعة تجمع إنجازاتك" },
  "landing.f5.body": {
    en: "Fifteen badges across bronze, silver, gold and mythic, plus the title you have earned and every stage you have cleared — kept in one hall, on a profile you can share by link.",
    ar: "١٥ وسامًا بين برونزي وفضّي وذهبي وأسطوري، مع لقبك الحالي والمراحل التي أنهيتها، كلها في صفحة واحدة يمكنك مشاركتها برابط.",
  },
  "landing.f6.title": { en: "Walk it with people", ar: "أنجز مع أصدقائك" },
  "landing.f6.body": {
    en: "Add friends by @username and watch them move on your map. Adopt each other's goals, open a shared room, or send a direct message — with live presence, so you know who is on the road right now.",
    ar: "أضف أصدقاءك باسم المستخدم لتتابع تقدّمهم على خريطتك. يمكنكم تبنّي أهداف بعضكم، أو فتح غرفة مشتركة، أو تبادل رسائل مباشرة، مع معرفة من هو متصل الآن.",
  },

  "landing.roadsTitle": { en: "Six roads you can walk", ar: "ستة أنواع من الأهداف" },
  "landing.roadsSub": {
    en: "Pick the kind of goal you are chasing. Each one comes with its own daily tasks — and its own usual reason people give up.",
    ar: "اختر نوع هدفك. لكل نوع مهامّه اليومية، والسبب الذي يجعل الناس يتوقّفون فيه عادة.",
  },
  "landing.stops": {
    en: "Usually stopped by: {blocker}",
    ar: "ما يوقف الناس عادة: {blocker}",
  },
  "landing.road.fitness": {
    en: "Move the body — the weight, the strength, the run you keep postponing.",
    ar: "كل ما يخصّ جسدك: الوزن، أو اللياقة، أو الجري الذي تؤجّله.",
  },
  "landing.road.learning": {
    en: "Learn the language, the instrument, the craft you have wanted for years.",
    ar: "تعلّم لغة أو مهارة أردتها منذ سنوات.",
  },
  "landing.road.reading": {
    en: "Finish the book. Then the next one. Pages counted, not promised.",
    ar: "أنهِ الكتاب، ثم الذي بعده. صفحات تُحسب فعلًا، لا وعود.",
  },
  "landing.road.mind": {
    en: "Calm, focus, sleep, mood — the quiet work nobody sees you do.",
    ar: "الهدوء والتركيز والنوم والمزاج: العمل الذي لا يراه أحد.",
  },
  "landing.road.craft": {
    en: "Make the thing and ship it — the album, the app, the first chapter.",
    ar: "اصنع شيئًا وأنجزه: تطبيق، أو أول فصل من كتاب.",
  },
  "landing.road.custom": {
    en: "Anything the other five missed. You name the goal, and you name what will get in the way.",
    ar: "أي هدف آخر لا يدخل في الأنواع الخمسة. أنت تحدّد الهدف، وتحدّد ما قد يعيقك.",
  },
  "foot.love": { en: "Made with love by Rowa", ar: "صُنع بحبّ من قِبل رواء" },
  "foot.0": {
    en: "You reached the bottom of the page. That counts. +1 XP.",
    ar: "وصلت إلى نهاية الصفحة. هذا يُحتسب. +1 خبرة.",
  },
  "foot.1": { en: "Day nine is watching.", ar: "اليوم التاسع يراقبك." },
  "foot.2": {
    en: "No streaks were harmed making this. A few were. We wrote it down.",
    ar: "لم تُؤذَ أي تتابعات في صنع هذا. حسنًا، بعضها. وقد دوّنّاها.",
  },
  "foot.3": {
    en: "Built by someone who kept meaning to sleep before midnight.",
    ar: "صنعه شخص ظلّ ينوي أن ينام قبل منتصف الليل.",
  },
  "foot.4": {
    en: "Still here? Your goal isn't going to start itself.",
    ar: "ما زلت هنا؟ هدفك لن يبدأ بنفسه.",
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
  "dash.levelLabel": { en: "level", ar: "المستوى" },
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
  "quests.formTitle": { en: "Name the goal", ar: "سمِّ الهدف" },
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
    en: "What usually stops this: {blocker}. {done} of {total} days done · {lessons} gathered.",
    ar: "ما يوقف الناس عادة: {blocker}. أنجزت {done} يومًا من {total} · جمعت {lessons}.",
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
  "lobby.send": { en: "Send", ar: "إرسال" },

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

  /* ---------------- notifications ---------------- */
  "notify.requestTitle": { en: "{name} wants to walk with you", ar: "{name} يريد السير معك" },
  "notify.requestBody": { en: "Open Friends to accept.", ar: "افتح الأصدقاء للقبول." },
  "notify.dmTitle": { en: "Message from {name}", ar: "رسالة من {name}" },
  "notify.acceptedTitle": { en: "{name} accepted", ar: "قَبِل {name}" },
  "notify.acceptedBody": {
    en: "You will see each other on the map now.",
    ar: "سترى كل منكما الآخر على الخريطة الآن.",
  },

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
  "gate.title": { en: "Pick your username", ar: "اختر اسم المستخدم" },
  "gate.body": {
    en: "It is your account's id — how friends find you and what your profile link uses. You need one before you can go on.",
    ar: "هو معرّف حسابك — به يجدك أصدقاؤك، وعليه يقوم رابط ملفك. تحتاج إليه قبل أن تكمل.",
  },
  "gate.busy": { en: "Claiming…", ar: "جارٍ الحجز…" },
  "user.claim": { en: "Claim it", ar: "احجزه" },

  /* ---------------- profile ---------------- */
  "nav.friends": { en: "Friends", ar: "الأصدقاء" },
  "profile.title": { en: "Profile", ar: "الملف" },
  "profile.eyebrow": { en: "Your public face", ar: "وجهك العام" },
  "profile.edit": { en: "Edit profile", ar: "تعديل الملف" },
  "profile.save": { en: "Save", ar: "حفظ" },
  "profile.cancel": { en: "Cancel", ar: "إلغاء" },
  "profile.tagline": { en: "One line about your quest", ar: "سطر واحد عن رحلتك" },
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
    en: "Nobody else is on this road yet. Share your @username.",
    ar: "لا أحد معك على هذا الطريق بعد. شارك اسم المستخدم الخاص بك.",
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
  "hall.scrolls": { en: "Wisdom scrolls · {n} pts", ar: "الحِكم · {n} نقطة" },
  "hall.scrollsEmptyTitle": { en: "No scrolls yet", ar: "لا حِكم بعد" },
  "hall.scrollsEmptyBody": {
    en: "When you miss a day, write down why instead of feeling bad about it. That entry lands here, and it is worth points.",
    ar: "حين يفوتك يوم، اكتب السبب بدل أن تشعر بالسوء. يعرض ذلك المدخل هنا، وله نقاط.",
  },
  "hall.forgottenRoad": { en: "a forgotten road", ar: "درب منسي" },

  /* ---------------- sign in / sign up ---------------- */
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
    en: "Please sign in again, then retry — this action needs a fresh login.",
    ar: "سجّل الدخول من جديد ثم أعد المحاولة — هذا الإجراء يتطلّب تسجيلًا حديثًا.",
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



  /* ---------------- account & connection ---------------- */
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
  "toast.levelBody": {
    en: "The XP bar starts over from here.",
    ar: "يبدأ شريط الخبرة من جديد من هنا.",
  },
  "toast.badgeTitle": { en: "Badge: {name}", ar: "وسام: {name}" },
  "toast.startTitle": { en: "The story begins", ar: "تبدأ القصة" },
  "toast.startBody": {
    en: "{name}, day one starts now.",
    ar: "{name}، اليوم الأول يبدأ الآن.",
  },
  "toast.questNewTitle": { en: "A new journey opens", ar: "تنفتح رحلة جديدة" },
  "toast.questNewBody": {
    en: "“{title}” — {days} days to the elixir.",
    ar: "«{title}» — {days} يومًا حتى الإكسير.",
  },

  /* ---------------- greetings ---------------- */
  "greet.0": { en: "The road is open.", ar: "الطريق مفتوح." },
  "greet.1": { en: "The candle is still lit.", ar: "الشمعة ما زالت مضاءة." },
  "greet.2": { en: "Another page of the chronicle.", ar: "صفحة أخرى من السجل." },
  "greet.3": {
    en: "The hard part has not moved. Neither have you — yet.",
    ar: "الجزء الصعب لم يتحرّك. وأنت أيضًا — حتى الآن.",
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
