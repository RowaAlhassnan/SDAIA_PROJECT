import type { Lang, Localized } from "./i18n";
import type {
  ArchetypeId,
  Deed,
  Hero,
  Quest,
  QuestCategory,
  StageId,
} from "./types";

/* ------------------------------------------------------------------ */
/*  Archetypes                                                         */
/* ------------------------------------------------------------------ */

export const ARCHETYPES: Record<
  ArchetypeId,
  { name: Localized; blurb: Localized; icon: string; perk: Localized; accent: string }
> = {
  warrior: {
    name: { en: "Warrior", ar: "المحارب" },
    blurb: {
      en: "You win by showing up when it hurts.",
      ar: "تنتصر حين تحضر رغم الألم.",
    },
    icon: "⚔️",
    perk: { en: "+15% XP on Ordeal deeds", ar: "+15% خبرة في مرحلة المحنة" },
    accent: "#ff7a45",
  },
  sage: {
    name: { en: "Sage", ar: "الحكيم" },
    blurb: { en: "You win by understanding the pattern.", ar: "تنتصر حين تفهم النمط." },
    icon: "📜",
    perk: { en: "+50% Wisdom from stumbles", ar: "+50% حكمة من التعثّر" },
    accent: "#a06bff",
  },
  ranger: {
    name: { en: "Ranger", ar: "الجوّال" },
    blurb: {
      en: "You win by never breaking the trail.",
      ar: "تنتصر حين لا تقطع الدرب أبدًا.",
    },
    icon: "🏹",
    perk: { en: "Streak bonuses count double", ar: "مضاعفة مكافآت التتابع" },
    accent: "#5fd6a5",
  },
  artificer: {
    name: { en: "Artificer", ar: "الصانع" },
    blurb: { en: "You win by building the system.", ar: "تنتصر حين تبني النظام." },
    icon: "⚙️",
    perk: { en: "+15% XP on Mentor deeds", ar: "+15% خبرة في مرحلة المعلّم" },
    accent: "#f5c451",
  },
  bard: {
    name: { en: "Bard", ar: "الشاعر" },
    blurb: {
      en: "You win by pulling others along.",
      ar: "تنتصر حين تسحب الآخرين معك.",
    },
    icon: "🎻",
    perk: { en: "+10% XP while in a Fellowship", ar: "+10% خبرة داخل الرفقة" },
    accent: "#ff6f9c",
  },
};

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
    name: { en: "The Call", ar: "النداء" },
    subtitle: { en: "The Call to Adventure", ar: "نداء المغامرة" },
    icon: "🕯️",
    weight: 1,
    color: "#f5c451",
    narration: {
      en: "Something small and stubborn refuses to let you stay as you are. You have heard it. Now answer.",
      ar: "شيء صغير وعنيد يرفض أن يدعك كما أنت. لقد سمعته. الآن أجب.",
    },
  },
  {
    id: "trials",
    name: { en: "The Trials", ar: "الابتلاءات" },
    subtitle: { en: "The Road of Trials", ar: "طريق الابتلاءات" },
    icon: "🗺️",
    weight: 3,
    color: "#5fd6a5",
    narration: {
      en: "The road is unglamorous. This is where most journeys quietly end — and where yours will not.",
      ar: "الطريق بلا بريق. هنا تنتهي أغلب الرحلات بهدوء — وهنا لن تنتهي رحلتك.",
    },
  },
  {
    id: "mentor",
    name: { en: "The Mentor", ar: "المعلّم" },
    subtitle: { en: "Meeting with the Mentor", ar: "لقاء المعلّم" },
    icon: "🔮",
    weight: 2,
    color: "#a06bff",
    narration: {
      en: "No hero learns it all alone. Seek the one who already walked this road, and steal their map.",
      ar: "لا بطل يتعلّم كل شيء وحده. ابحث عمّن سلك هذا الطريق قبلك، واسرق خريطته.",
    },
  },
  {
    id: "ordeal",
    name: { en: "The Ordeal", ar: "المحنة" },
    subtitle: { en: "The Supreme Confrontation", ar: "المواجهة الكبرى" },
    icon: "🐉",
    weight: 3,
    color: "#ff7a45",
    narration: {
      en: "The dragon has your face. Whatever you have been avoiding — today you walk straight into it.",
      ar: "للتنين وجهك. ما كنت تتجنّبه طويلًا — اليوم تمشي إليه مباشرة.",
    },
  },
  {
    id: "return",
    name: { en: "The Return", ar: "العودة" },
    subtitle: { en: "Return with the Elixir", ar: "العودة بالإكسير" },
    icon: "👑",
    weight: 1,
    color: "#ffd76e",
    narration: {
      en: "You come home changed, carrying something worth giving away. A hero's last duty is to hand over the fire.",
      ar: "تعود وقد تغيّرت، تحمل شيئًا يستحق أن يُعطى. آخر واجبات البطل أن يسلّم النار.",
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
  { name: Localized; icon: string; dragon: Localized }
> = {
  fitness: {
    name: { en: "Body", ar: "الجسد" },
    icon: "💪",
    dragon: { en: "the Dragon of Comfort", ar: "تنين الراحة" },
  },
  learning: {
    name: { en: "Skill", ar: "المهارة" },
    icon: "🧠",
    dragon: { en: "the Dragon of Confusion", ar: "تنين الحيرة" },
  },
  reading: {
    name: { en: "Knowledge", ar: "المعرفة" },
    icon: "📚",
    dragon: { en: "the Dragon of Distraction", ar: "تنين التشتّت" },
  },
  mind: {
    name: { en: "Mind", ar: "النفس" },
    icon: "🧘",
    dragon: { en: "the Dragon of Noise", ar: "تنين الضجيج" },
  },
  craft: {
    name: { en: "Craft", ar: "الصنعة" },
    icon: "🛠️",
    dragon: { en: "the Dragon of the Blank Page", ar: "تنين الصفحة البيضاء" },
  },
  custom: {
    name: { en: "Own Path", ar: "دربك الخاص" },
    icon: "✨",
    dragon: { en: "your own dragon", ar: "تنينك أنت" },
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

export function deedReward(
  hero: Hero,
  stage: StageId,
  inFellowship: boolean
): number {
  let xp = BASE_DEED_XP;
  const streakBonus = Math.min(25, Math.floor(hero.streak / 3) * 5);
  xp += hero.archetype === "ranger" ? streakBonus * 2 : streakBonus;
  if (hero.archetype === "warrior" && stage === "ordeal") xp = Math.round(xp * 1.15);
  if (hero.archetype === "artificer" && stage === "mentor") xp = Math.round(xp * 1.15);
  if (hero.archetype === "bard" && inFellowship) xp = Math.round(xp * 1.1);
  return xp;
}

export function wisdomReward(hero: Hero): { xp: number; wisdom: number } {
  const mult = hero.archetype === "sage" ? 1.5 : 1;
  return {
    xp: BASE_WISDOM_XP,
    wisdom: Math.round(WISDOM_POINTS * mult),
  };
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
  inFellowship: boolean;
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
      en: "Clear The Call stage on any quest.",
      ar: "أنهِ مرحلة النداء في أي رحلة.",
    },
    tier: "bronze",
    test: (c) => c.quests.some((q) => questProgress(q).stages[0].complete),
  },
  {
    id: "road-walker",
    name: { en: "Road Walker", ar: "سالك الطريق" },
    icon: "🗺️",
    desc: {
      en: "Clear The Trials on any quest.",
      ar: "أنهِ مرحلة الابتلاءات في أي رحلة.",
    },
    tier: "silver",
    test: (c) => c.quests.some((q) => questProgress(q).stages[1].complete),
  },
  {
    id: "students-eye",
    name: { en: "The Student's Eye", ar: "عين التلميذ" },
    icon: "🔮",
    desc: {
      en: "Clear The Mentor stage on any quest.",
      ar: "أنهِ مرحلة المعلّم في أي رحلة.",
    },
    tier: "silver",
    test: (c) => c.quests.some((q) => questProgress(q).stages[2].complete),
  },
  {
    id: "dragonslayer",
    name: { en: "Dragonslayer", ar: "قاتل التنين" },
    icon: "🐉",
    desc: {
      en: "Clear The Ordeal on any quest.",
      ar: "أنهِ مرحلة المحنة في أي رحلة.",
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
      en: "Join or found a Fellowship.",
      ar: "انضم إلى رفقة أو أسّس واحدة.",
    },
    tier: "bronze",
    test: (c) => c.inFellowship,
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

export function makeCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++)
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}
