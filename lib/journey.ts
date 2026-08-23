import type { Lang, Localized } from "./i18n";
import type {
  Deed,
  Hero,
  Quest,
  QuestCategory,
  StageId,
} from "./types";

/* ------------------------------------------------------------------ */
/*  Hero identity                                                      */
/* ------------------------------------------------------------------ */

/** Every hero shares one accent. Rank and streak are the distinctions here. */
export const HERO_ACCENT = "#f5c451";

/* ------------------------------------------------------------------ */
/*  Levels & titles                                                    */
/* ------------------------------------------------------------------ */

export const TITLES: Localized[] = [
  { en: "Wanderer of the Ordinary World", ar: "تائه في العالم العادي" },
  { en: "Restless Dreamer", ar: "حالم لا يهدأ" },
  { en: "Seeker at the Threshold", ar: "باحث عند العتبة" },
  { en: "Trail-Walker", ar: "سالك الدرب" },
  { en: "Trial-Tested", ar: "مُجرَّب بالابتلاء" },
  { en: "Keeper of Vows", ar: "حافظ العهود" },
  { en: "Student of the Mentor", ar: "تلميذ المعلّم" },
  { en: "Shadow-Facer", ar: "مواجه الظلال" },
  { en: "Bearer of the Ordeal", ar: "حامل المحنة" },
  { en: "Flame-Carrier", ar: "حامل الشعلة" },
  { en: "Champion of the Deep", ar: "بطل الأعماق" },
  { en: "Master of Two Worlds", ar: "سيّد العالمين" },
  { en: "Myth in Motion", ar: "أسطورة تمشي" },
  { en: "Living Legend", ar: "أسطورة حيّة" },
  { en: "The Eternal", ar: "الخالد" },
];

/** Total XP required to *reach* a given level. L1 = 0, L2 = 100, L3 = 300... */
export function xpForLevel(level: number): number {
  return 50 * level * (level - 1);
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (level < TITLES.length && xp >= xpForLevel(level + 1)) level++;
  return level;
}

export function titleFor(level: number): Localized {
  return TITLES[Math.min(level, TITLES.length) - 1];
}

export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const floorXp = xpForLevel(level);
  const ceilXp = xpForLevel(level + 1);
  const isMax = level >= TITLES.length;
  const span = Math.max(1, ceilXp - floorXp);
  return {
    level,
    title: titleFor(level),
    into: xp - floorXp,
    needed: isMax ? 0 : ceilXp - xp,
    span,
    pct: isMax ? 100 : Math.min(100, ((xp - floorXp) / span) * 100),
    isMax,
  };
}

/* ------------------------------------------------------------------ */
/*  The five stages                                                    */
/* ------------------------------------------------------------------ */

export interface StageDef {
  id: StageId;
  name: Localized;
  subtitle: Localized;
  icon: string;
  weight: number;
  color: string;
  narration: Localized;
}

export const STAGES: StageDef[] = [
  {
    id: "call",
    name: { en: "Commit", ar: "التزِم" },
    subtitle: { en: "Answer the call", ar: "قرار البداية" },
    icon: "🕯️",
    weight: 1,
    color: "#f5c451",
    narration: {
      en: "The first few days. Decide this one is real, say it out loud to someone, and write down why — because on day nine you will not remember.",
      ar: "الأيام الأولى. قرّر أن هذا الهدف جادّ، وأخبِر به شخصًا تعرفه، واكتب سبب أهميته لك — لأنك في اليوم التاسع لن تتذكّره.",
    },
  },
  {
    id: "trials",
    name: { en: "Practice", ar: "تدرّب" },
    subtitle: { en: "The road of trials", ar: "التكرار اليومي" },
    icon: "🗺️",
    weight: 3,
    color: "#5fd6a5",
    narration: {
      en: "The longest stretch: the same thing, most days, with nothing dramatic about it. This is where most goals quietly die, so small and boring beats ambitious here.",
      ar: "أطول مرحلة: تكرار الشيء نفسه في معظم الأيام بلا حماس. هنا تتوقّف أغلب الأهداف، لذلك اجعل مهمّتك اليومية صغيرة وسهلة بدل أن تكون طموحة.",
    },
  },
  {
    id: "mentor",
    name: { en: "Learn", ar: "تعلّم" },
    subtitle: { en: "Meet your mentor", ar: "تعلّم ممّن سبقك" },
    icon: "🔮",
    weight: 2,
    color: "#a06bff",
    narration: {
      en: "Stop guessing. Find someone who has already done this and copy how they did it — the technique, the schedule, the mistake they will tell you to avoid.",
      ar: "توقّف عن التجربة والخطأ. ابحث عن شخص أنجز ما تريد إنجازه وقلّد طريقته — الأسلوب، والجدول، والأخطاء التي سينصحك بتجنّبها.",
    },
  },
  {
    id: "ordeal",
    name: { en: "Push Through", ar: "اصمد" },
    subtitle: { en: "The hardest part", ar: "الجزء الأصعب" },
    icon: "⛰️",
    weight: 3,
    color: "#ff7a45",
    narration: {
      en: "The hardest part, deliberately. Do the piece you have been putting off, on the day you least feel like it — that is the day that proves the goal is yours.",
      ar: "أصعب جزء، وهو مقصود. افعل ما ظللت تؤجّله في اليوم الذي لا ترغب فيه إطلاقًا — هذا اليوم هو الذي يثبت أن الهدف يخصّك فعلًا.",
    },
  },
  {
    id: "return",
    name: { en: "Finish", ar: "أتمِم" },
    subtitle: { en: "Return with what you gained", ar: "أنهِ واحصد النتيجة" },
    icon: "👑",
    weight: 1,
    color: "#ffd76e",
    narration: {
      en: "The last days. Show it works without the countdown — teach one person, share what you made, and decide what this becomes once the journey ends.",
      ar: "الأيام الأخيرة. أثبت أن ما تعلّمته يستمر بلا عدّاد — علّمه لشخص واحد، واعرض ما أنجزته، وقرّر ما الذي ستفعله بعد انتهاء الرحلة.",
    },
  },
];

export function stageDef(id: StageId): StageDef {
  return STAGES.find((s) => s.id === id) ?? STAGES[0];
}

const TOTAL_WEIGHT = STAGES.reduce((n, s) => n + s.weight, 0);

/** Split a quest's total deeds across the five stages, by weight. */
export function stagePlan(totalDeeds: number): { stage: StageDef; target: number }[] {
  const plan = STAGES.map((stage) => ({
    stage,
    target: Math.max(1, Math.round((totalDeeds * stage.weight) / TOTAL_WEIGHT)),
  }));
  // Reconcile rounding drift against the requested total.
  let drift = totalDeeds - plan.reduce((n, p) => n + p.target, 0);
  let i = 1;
  while (drift !== 0) {
    const p = plan[i % plan.length];
    if (drift > 0) {
      p.target++;
      drift--;
    } else if (p.target > 1) {
      p.target--;
      drift++;
    }
    i++;
  }
  return plan;
}

export function questProgress(quest: Quest) {
  const plan = stagePlan(quest.durationDays);
  let remaining = quest.deedsDone;
  let current = plan[0];
  const stages = plan.map((p) => {
    const done = Math.min(p.target, Math.max(0, remaining));
    remaining -= done;
    return { ...p, done, complete: done >= p.target };
  });
  const firstOpen = stages.find((s) => !s.complete);
  current = firstOpen ?? stages[stages.length - 1];
  return {
    stages,
    currentStage: current.stage,
    isComplete: quest.deedsDone >= quest.durationDays,
    pct: Math.min(100, (quest.deedsDone / quest.durationDays) * 100),
  };
}

/* ------------------------------------------------------------------ */
/*  Deed templates                                                     */
/* ------------------------------------------------------------------ */

export const CATEGORIES: Record<
  QuestCategory,
  { name: Localized; icon: string; blocker: Localized }
> = {
  fitness: {
    name: { en: "Body", ar: "الجسد" },
    icon: "💪",
    blocker: { en: "comfort", ar: "الراحة" },
  },
  learning: {
    name: { en: "Skill", ar: "المهارة" },
    icon: "🧠",
    blocker: { en: "not knowing how", ar: "عدم معرفة من أين تبدأ" },
  },
  reading: {
    name: { en: "Knowledge", ar: "المعرفة" },
    icon: "📚",
    blocker: { en: "distraction", ar: "التشتّت" },
  },
  mind: {
    name: { en: "Mind", ar: "النفس" },
    icon: "🧘",
    blocker: { en: "a noisy head", ar: "كثرة التفكير" },
  },
  craft: {
    name: { en: "Craft", ar: "الصنعة" },
    icon: "🛠️",
    blocker: { en: "the blank page", ar: "الصفحة البيضاء" },
  },
  custom: {
    name: { en: "Own Path", ar: "دربك الخاص" },
    icon: "✨",
    blocker: { en: "whatever you keep avoiding", ar: "الشيء الذي تؤجّله دائمًا" },
  },
};

type DeedPool = Record<StageId, Localized[]>;

const GENERIC: DeedPool = {
  call: [
    {
      en: "Write one honest sentence: why does {goal} actually matter to you?",
      ar: "اكتب جملة صادقة واحدة: لماذا يهمّك {goal} حقًا؟",
    },
    {
      en: "Tell one person out loud that you are doing this. Out loud counts.",
      ar: "أخبر شخصًا واحدًا بصوت مسموع أنك بدأت. بصوت مسموع، هذا شرط.",
    },
    {
      en: "Clear the one obstacle that stops you starting — 10 minutes, no more.",
      ar: "أزل العائق الوحيد الذي يمنعك من البدء — عشر دقائق فقط.",
    },
  ],
  trials: [
    {
      en: "Do the smallest version of {goal} today. Small still counts.",
      ar: "افعل أصغر نسخة من {goal} اليوم. الصغير يُحتسب أيضًا.",
    },
    {
      en: "Show up for {goal} before you feel ready. Feeling ready is a myth.",
      ar: "احضر لأجل {goal} قبل أن تشعر بالاستعداد. الشعور بالاستعداد وهم.",
    },
    {
      en: "Do {goal} for 20 minutes with your phone in another room.",
      ar: "امنح {goal} عشرين دقيقة وهاتفك في غرفة أخرى.",
    },
    {
      en: "Repeat yesterday. Boring repetition is the actual secret.",
      ar: "كرّر ما فعلته أمس. التكرار الممل هو السر الحقيقي.",
    },
  ],
  mentor: [
    {
      en: "Find one person who is already good at this. Study how they do it.",
      ar: "ابحث عن شخص يتقن هذا فعلًا. وادرس كيف يفعله.",
    },
    {
      en: "Read, watch, or listen to 15 minutes of someone teaching {goal}.",
      ar: "خصّص خمس عشرة دقيقة لمن يعلّم {goal} — قراءةً أو مشاهدةً أو سماعًا.",
    },
    {
      en: "Write down the one rule you keep breaking. That rule is your mentor.",
      ar: "اكتب القاعدة التي تكسرها دائمًا. تلك القاعدة هي معلّمك.",
    },
    {
      en: "Ask one specific question to someone who knows more than you.",
      ar: "اسأل سؤالًا محددًا لشخص يعرف أكثر منك.",
    },
  ],
  ordeal: [
    {
      en: "Do the part of {goal} you have been quietly avoiding.",
      ar: "افعل الجزء من {goal} الذي كنت تتجنّبه بهدوء.",
    },
    {
      en: "Double today. Whatever your normal is, do it twice.",
      ar: "ضاعف اليوم. أيًّا كان معدّلك الطبيعي، افعله مرتين.",
    },
    {
      en: "Do it on the worst possible day — today, tired, unmotivated, anyway.",
      ar: "افعلها في أسوأ يوم ممكن — اليوم، متعبًا، بلا حماس، وافعلها.",
    },
    {
      en: "Push until it is uncomfortable, then give it three more minutes.",
      ar: "ادفع حتى يصير غير مريح، ثم امنحه ثلاث دقائق أخرى.",
    },
  ],
  return: [
    {
      en: "Teach one person one thing you learned on this journey.",
      ar: "علّم شخصًا واحدًا شيئًا واحدًا تعلّمته في هذه الرحلة.",
    },
    {
      en: "Write the story of this quest in five lines. Keep it.",
      ar: "اكتب قصة هذه الرحلة في خمسة أسطر. واحتفظ بها.",
    },
    {
      en: "Design how {goal} survives without the quest. What is the new normal?",
      ar: "صمّم كيف يستمر {goal} بعد انتهاء الرحلة. ما هو الطبيعي الجديد؟",
    },
  ],
};

const BY_CATEGORY: Partial<Record<QuestCategory, DeedPool>> = {
  fitness: {
    call: [
      {
        en: "Put your training clothes where you will trip over them tomorrow.",
        ar: "ضع ملابس التمرين حيث تتعثّر بها غدًا.",
      },
    ],
    trials: [
      {
        en: "Move for 20 minutes. Any movement, no negotiation.",
        ar: "تحرّك عشرين دقيقة. أي حركة، بلا مفاوضات.",
      },
      {
        en: "Beat yesterday by one rep, one minute, or one street.",
        ar: "تجاوز الأمس بتكرار واحد، أو دقيقة واحدة، أو شارع واحد.",
      },
    ],
    mentor: [
      {
        en: "Learn the correct form for one movement. Just one, properly.",
        ar: "تعلّم الأداء الصحيح لحركة واحدة. واحدة فقط، بإتقان.",
      },
    ],
    ordeal: [
      {
        en: "Train on the day you least want to. Today is that day.",
        ar: "تمرّن في اليوم الذي لا ترغب فيه إطلاقًا. اليوم هو ذلك اليوم.",
      },
      {
        en: "Go one set past the point where your brain says stop.",
        ar: "أكمل مجموعة واحدة بعد النقطة التي يقول فيها عقلك: توقّف.",
      },
    ],
    return: [
      {
        en: "Drag one friend into a workout with you.",
        ar: "اسحب صديقًا واحدًا إلى التمرين معك.",
      },
    ],
  },
  learning: {
    call: [
      {
        en: "Say your first sentence in it out loud, badly, today.",
        ar: "انطق جملتك الأولى بها بصوت عالٍ، وبشكل سيئ، اليوم.",
      },
    ],
    trials: [
      {
        en: "15 minutes of practice. Ugly practice is still practice.",
        ar: "خمس عشرة دقيقة تدريبًا. التدريب القبيح تدريب أيضًا.",
      },
      {
        en: "Use it for real once today, even if you embarrass yourself.",
        ar: "استخدمها في موقف حقيقي مرة واحدة اليوم، ولو أحرجت نفسك.",
      },
    ],
    mentor: [
      {
        en: "Copy an expert exactly for 15 minutes. Imitation before invention.",
        ar: "قلّد خبيرًا حرفيًا لخمس عشرة دقيقة. التقليد قبل الابتكار.",
      },
    ],
    ordeal: [
      {
        en: "Do the drill you are worst at, on purpose.",
        ar: "تدرّب على أضعف مهاراتك، عن قصد.",
      },
      {
        en: "Use it in front of another human being today.",
        ar: "استخدمها أمام إنسان حقيقي اليوم.",
      },
    ],
    return: [
      {
        en: "Explain one concept to someone who knows nothing about it.",
        ar: "اشرح مفهومًا واحدًا لشخص لا يعرف عنه شيئًا.",
      },
    ],
  },
  reading: {
    call: [
      {
        en: "Open the book. Read the first page. That is the whole task.",
        ar: "افتح الكتاب. اقرأ الصفحة الأولى. هذه هي المهمة كلها.",
      },
    ],
    trials: [
      {
        en: "Read 10 pages. Ten. Not a chapter, not a book. Ten.",
        ar: "اقرأ عشر صفحات. عشرًا. لا فصلًا ولا كتابًا. عشرًا.",
      },
      {
        en: "Read before your phone touches your hand today.",
        ar: "اقرأ قبل أن تلمس يدك الهاتف اليوم.",
      },
    ],
    mentor: [
      {
        en: "Find out what the author read. Add one of those to your list.",
        ar: "اعرف ماذا قرأ المؤلف. وأضف واحدًا من ذلك إلى قائمتك.",
      },
    ],
    ordeal: [
      {
        en: "Read the chapter you have been skipping.",
        ar: "اقرأ الفصل الذي تتخطّاه دائمًا.",
      },
      {
        en: "Read 25 pages in one sitting, no exits.",
        ar: "اقرأ خمسًا وعشرين صفحة في جلسة واحدة، بلا مخارج.",
      },
    ],
    return: [
      {
        en: "Write a 3-line review and send it to someone.",
        ar: "اكتب مراجعة من ثلاثة أسطر وأرسلها لشخص ما.",
      },
    ],
  },
  mind: {
    call: [
      {
        en: "Sit still for 60 seconds. Notice how loudly you want to leave.",
        ar: "اجلس ساكنًا ستين ثانية. ولاحظ كم ترغب بشدة في المغادرة.",
      },
    ],
    trials: [
      {
        en: "10 minutes of stillness. Your thoughts can wait outside.",
        ar: "عشر دقائق سكون. أفكارك تستطيع الانتظار في الخارج.",
      },
      {
        en: "Name three things you are carrying today. Then put one down.",
        ar: "سمِّ ثلاثة أشياء تحملها اليوم. ثم ضع واحدًا منها أرضًا.",
      },
    ],
    mentor: [
      {
        en: "Learn one technique properly — box breathing, body scan, one thing.",
        ar: "تعلّم تقنية واحدة بإتقان — تنفّس مربّع، أو مسح جسدي، شيء واحد.",
      },
    ],
    ordeal: [
      {
        en: "Sit with the thought you keep running from. 5 minutes. No fixing.",
        ar: "اجلس مع الفكرة التي تهرب منها. خمس دقائق. بلا إصلاح.",
      },
      {
        en: "Go one full day without the thing you numb out with.",
        ar: "امضِ يومًا كاملًا دون الشيء الذي تخدّر نفسك به.",
      },
    ],
    return: [
      {
        en: "Teach someone the one practice that actually helped.",
        ar: "علّم شخصًا الممارسة الوحيدة التي نفعتك حقًا.",
      },
    ],
  },
  craft: {
    call: [
      {
        en: "Make the worst possible first version. Ship it to no one.",
        ar: "اصنع أسوأ نسخة أولى ممكنة. ولا تعرضها على أحد.",
      },
    ],
    trials: [
      {
        en: "Work on it for 25 uninterrupted minutes.",
        ar: "اعمل عليها خمسًا وعشرين دقيقة دون مقاطعة.",
      },
      {
        en: "Finish one small piece today instead of starting three.",
        ar: "أنهِ قطعة صغيرة واحدة اليوم بدل أن تبدأ ثلاثًا.",
      },
    ],
    mentor: [
      {
        en: "Take apart something great and figure out how it was built.",
        ar: "فكّك عملًا عظيمًا واكتشف كيف بُني.",
      },
    ],
    ordeal: [
      {
        en: "Show your work to someone who will tell you the truth.",
        ar: "اعرض عملك على من سيقول لك الحقيقة.",
      },
      {
        en: "Fix the flaw you have been pretending not to see.",
        ar: "أصلح العيب الذي تتظاهر بأنك لا تراه.",
      },
    ],
    return: [
      {
        en: "Publish it. Somewhere. Where a real person can see it.",
        ar: "انشرها. في مكان ما. حيث يراها إنسان حقيقي.",
      },
    ],
  },
};

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Deterministic: the same quest on the same day always yields the same deed.
 * The *index* is language-independent, so switching to Arabic shows you the
 * same deed translated — not a different one.
 */
export function deedForDay(
  quest: Quest,
  stage: StageId,
  day: string,
  lang: Lang
): string {
  const pool = [...(BY_CATEGORY[quest.category]?.[stage] ?? []), ...GENERIC[stage]];
  const pick = pool[hash(quest.id + day + stage) % pool.length];
  return pick[lang].split("{goal}").join(quest.title.toLowerCase());
}

/* ------------------------------------------------------------------ */
/*  Echoes — resurfacing your own wisdom                               */
/* ------------------------------------------------------------------ */

export type EchoUnit =
  | "today"
  | "yesterday"
  | "days2"
  | "daysN"
  | "weeks1"
  | "weeks2"
  | "weeksN"
  | "months1"
  | "months2"
  | "monthsN"
  | "monthsMany";

export function daysBetween(from: string, to: string): number {
  const a = new Date(from + "T12:00:00").getTime();
  const b = new Date(to + "T12:00:00").getTime();
  return Math.round((b - a) / 86400000);
}

/**
 * Buckets a gap into a phrase the dictionary can render. Split this finely
 * because Arabic has a dual form: two days is "يومين", not "2 أيام".
 */
export function relativeDay(from: string, to: string): { unit: EchoUnit; n: number } {
  const d = Math.max(0, daysBetween(from, to));
  if (d === 0) return { unit: "today", n: 0 };
  if (d === 1) return { unit: "yesterday", n: 1 };
  if (d < 7) return { unit: d === 2 ? "days2" : "daysN", n: d };
  if (d < 30) {
    const w = Math.floor(d / 7);
    return { unit: w === 1 ? "weeks1" : w === 2 ? "weeks2" : "weeksN", n: w };
  }
  const m = Math.floor(d / 30);
  if (m === 1) return { unit: "months1", n: 1 };
  if (m === 2) return { unit: "months2", n: 2 };
  return { unit: m >= 11 ? "monthsMany" : "monthsN", n: m };
}

/**
 * Finds the one past wisdom lesson worth showing above today's deed.
 *
 * A lesson earns its way back by being about the same fight: the same quest,
 * the same kind of goal, or the same stage of the journey. Among equally
 * relevant lessons the choice is seeded by quest + day, so it holds still all
 * day and rotates tomorrow rather than nagging with the same note forever.
 */
export function pickEcho(
  deeds: Deed[],
  quest: Quest,
  stage: StageId,
  day: string,
  categoryOf: (questId: string) => QuestCategory | undefined
): Deed | null {
  const scored = deeds
    .filter((d) => d.outcome === "wisdom" && d.lesson?.trim() && d.day !== day)
    .map((d) => {
      const sameQuest = d.questId === quest.id;
      const sameCategory = sameQuest || categoryOf(d.questId) === quest.category;
      const sameStage = d.stage === stage;
      return {
        deed: d,
        score: (sameQuest ? 3 : 0) + (sameCategory ? 2 : 0) + (sameStage ? 2 : 0),
      };
    })
    // A lesson from an unrelated goal at an unrelated stage is just noise.
    .filter((s) => s.score >= 2);

  if (!scored.length) return null;

  const best = Math.max(...scored.map((s) => s.score));
  const top = scored
    .filter((s) => s.score === best)
    .sort((a, b) => b.deed.at - a.deed.at);
  return top[hash(quest.id + day + "echo") % top.length].deed;
}

/* ------------------------------------------------------------------ */
/*  Rewards                                                            */
/* ------------------------------------------------------------------ */

export const BASE_DEED_XP = 25;
export const BASE_WISDOM_XP = 10;
export const WISDOM_POINTS = 15;

/**
 * Every hero earns the same. The only thing that changes a payout is the
 * streak — showing up repeatedly, which is the behaviour worth rewarding.
 */
export function deedReward(hero: Hero): number {
  const streakBonus = Math.min(25, Math.floor(hero.streak / 3) * 5);
  return BASE_DEED_XP + streakBonus;
}

export function wisdomReward(): { xp: number; wisdom: number } {
  return { xp: BASE_WISDOM_XP, wisdom: WISDOM_POINTS };
}

/* ------------------------------------------------------------------ */
/*  Badges                                                             */
/* ------------------------------------------------------------------ */

export interface BadgeDef {
  id: string;
  name: Localized;
  icon: string;
  desc: Localized;
  tier: "bronze" | "silver" | "gold" | "mythic";
  test: (ctx: BadgeContext) => boolean;
}

export interface BadgeContext {
  hero: Hero;
  quests: Quest[];
  deeds: Deed[];
  hasFriends: boolean;
}

export const BADGES: BadgeDef[] = [
  {
    id: "first-step",
    name: { en: "First Step", ar: "الخطوة الأولى" },
    icon: "👣",
    desc: { en: "Complete your very first deed.", ar: "أتمم أول فعل لك." },
    tier: "bronze",
    test: (c) => c.deeds.length >= 1,
  },
  {
    id: "answered-call",
    name: { en: "Answered the Call", ar: "لبّى النداء" },
    icon: "🕯️",
    desc: {
      en: "Finish the Commit stage on any journey.",
      ar: "أنهِ مرحلة الالتزام في أي رحلة.",
    },
    tier: "bronze",
    test: (c) => c.quests.some((q) => questProgress(q).stages[0].complete),
  },
  {
    id: "road-walker",
    name: { en: "Road Walker", ar: "سالك الطريق" },
    icon: "🗺️",
    desc: {
      en: "Finish the Practice stage on any journey.",
      ar: "أنهِ مرحلة التدرّب في أي رحلة.",
    },
    tier: "silver",
    test: (c) => c.quests.some((q) => questProgress(q).stages[1].complete),
  },
  {
    id: "students-eye",
    name: { en: "The Student's Eye", ar: "عين التلميذ" },
    icon: "🔮",
    desc: {
      en: "Finish the Learn stage on any journey.",
      ar: "أنهِ مرحلة التعلّم في أي رحلة.",
    },
    tier: "silver",
    test: (c) => c.quests.some((q) => questProgress(q).stages[2].complete),
  },
  {
    id: "dragonslayer",
    name: { en: "Wall Breaker", ar: "كاسر الجدار" },
    icon: "⛰️",
    desc: {
      en: "Finish the Push Through stage on any journey.",
      ar: "أنهِ مرحلة الصمود في أي رحلة.",
    },
    tier: "gold",
    test: (c) => c.quests.some((q) => questProgress(q).stages[3].complete),
  },
  {
    id: "elixir",
    name: { en: "Bearer of the Elixir", ar: "حامل الإكسير" },
    icon: "👑",
    desc: {
      en: "Finish an entire hero's journey, start to return.",
      ar: "أكمل رحلة بطل كاملة من النداء إلى العودة.",
    },
    tier: "mythic",
    test: (c) => c.quests.some((q) => q.completedAt !== null),
  },
  {
    id: "week-one",
    name: { en: "Seven Suns", ar: "سبع شموس" },
    icon: "🔥",
    desc: { en: "Hold a 7-day streak.", ar: "حافظ على تتابع سبعة أيام." },
    tier: "bronze",
    test: (c) => c.hero.bestStreak >= 7,
  },
  {
    id: "moon-cycle",
    name: { en: "Moon Cycle", ar: "دورة قمر" },
    icon: "🌙",
    desc: { en: "Hold a 30-day streak.", ar: "حافظ على تتابع ثلاثين يومًا." },
    tier: "gold",
    test: (c) => c.hero.bestStreak >= 30,
  },
  {
    id: "first-scar",
    name: { en: "First Scar", ar: "أول ندبة" },
    icon: "🩹",
    desc: {
      en: "Turn your first stumble into a wisdom lesson.",
      ar: "حوّل أول تعثّر لك إلى درس حكمة.",
    },
    tier: "bronze",
    test: (c) => c.deeds.some((d) => d.outcome === "wisdom"),
  },
  {
    id: "scholar-of-falls",
    name: { en: "Scholar of Falls", ar: "عالِم السقطات" },
    icon: "📖",
    desc: {
      en: "Record 10 wisdom lessons. Falling taught you more than winning.",
      ar: "سجّل عشرة دروس حكمة. علّمك السقوط أكثر من الفوز.",
    },
    tier: "silver",
    test: (c) => c.deeds.filter((d) => d.outcome === "wisdom").length >= 10,
  },
  {
    id: "unbreakable",
    name: { en: "Unbreakable", ar: "لا ينكسر" },
    icon: "🛡️",
    desc: {
      en: "Return the day after a stumble — 5 times.",
      ar: "عُد في اليوم التالي للتعثّر — خمس مرات.",
    },
    tier: "gold",
    test: (c) => {
      const sorted = [...c.deeds].sort((a, b) => a.at - b.at);
      let n = 0;
      for (let i = 1; i < sorted.length; i++)
        if (sorted[i - 1].outcome === "wisdom" && sorted[i].outcome === "triumph") n++;
      return n >= 5;
    },
  },
  {
    id: "fellow",
    name: { en: "Never Alone", ar: "لست وحدك" },
    icon: "🤝",
    desc: {
      en: "Add your first friend.",
      ar: "أضف أول صديق لك.",
    },
    tier: "bronze",
    test: (c) => c.hasFriends,
  },
  {
    id: "two-paths",
    name: { en: "Two Paths at Once", ar: "دربان معًا" },
    icon: "⚔️",
    desc: {
      en: "Keep two quests alive at the same time.",
      ar: "أبقِ رحلتين حيّتين في الوقت نفسه.",
    },
    tier: "silver",
    test: (c) => c.quests.filter((q) => !q.completedAt && !q.archived).length >= 2,
  },
  {
    id: "centurion",
    name: { en: "Centurion", ar: "المئوي" },
    icon: "💯",
    desc: {
      en: "Log 100 deeds across all journeys.",
      ar: "سجّل مئة فعل عبر كل رحلاتك.",
    },
    tier: "gold",
    test: (c) => c.deeds.length >= 100,
  },
  {
    id: "legend",
    name: { en: "Living Legend", ar: "أسطورة حيّة" },
    icon: "🌟",
    desc: { en: "Reach level 14.", ar: "ابلغ المستوى الرابع عشر." },
    tier: "mythic",
    test: (c) => levelFromXp(c.hero.xp) >= 14,
  },
];

export function evaluateBadges(ctx: BadgeContext): string[] {
  return BADGES.filter((b) => b.test(ctx)).map((b) => b.id);
}

export const TIER_COLORS: Record<BadgeDef["tier"], string> = {
  bronze: "#c98a5b",
  silver: "#c9d2e0",
  gold: "#f5c451",
  mythic: "#a06bff",
};

/* ------------------------------------------------------------------ */
/*  Misc helpers                                                       */
/* ------------------------------------------------------------------ */

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function dayBefore(day: string): string {
  const d = new Date(day + "T12:00:00");
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function makeId(prefix = ""): string {
  return (
    prefix +
    Math.random().toString(36).slice(2, 10) +
    Date.now().toString(36).slice(-4)
  );
}

/**
 * One deed per quest per day, by construction. Writing the same day twice
 * overwrites the record instead of creating a second one, which is what keeps
 * a double tap or a second device from forking the chronicle.
 */
export function deedId(questId: string, day: string): string {
  return `${questId}__${day}`;
}

export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;

/** Accepts what a human might paste: spaces, dashes, lower case, a whole URL. */
export function normalizeCode(input: string): string {
  const fromUrl = input.match(/[?&]join=([^&#\s]+)/i)?.[1] ?? input;
  return decodeURIComponent(fromUrl).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
}

export function isValidCode(input: string): boolean {
  return CODE_RE.test(normalizeCode(input));
}

export function makeCode(): string {
  let out = "";
  for (let i = 0; i < 6; i++)
    out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  return out;
}
