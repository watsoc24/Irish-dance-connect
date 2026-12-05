// Evergreen guides for Irish dance parents (/guides).
//
// Original content written for this site. Facts only: how a feis day
// runs, what to pack, and how scoring and progression generally work in
// North American (IDTANA / CLRG) Irish dance. Rules vary by region and
// organization, and the guides say so wherever that matters; a family's
// own teacher (TCRG) is always the final word for their dancer.
//
// House style: no em dashes in public copy. Use commas, colons,
// periods or parentheses instead. A unit test enforces this.

export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Render bullets as a tick-off checklist instead of a plain list. */
  checklist?: boolean;
}

export interface GuideLink {
  href: string;
  label: string;
}

export interface Guide {
  slug: string;
  title: string;
  /** One or two sentences for the index card and the meta description. */
  description: string;
  intro: string[];
  sections: GuideSection[];
  related: GuideLink[];
}

export const GUIDES: Guide[] = [
  {
    slug: "first-feis",
    title: "Your First Feis: A Parent's Guide to Competition Day",
    description:
      "New to Irish dance competitions? What a feis is, how the day runs, what your dancer wears, how results work, and how to help your dancer enjoy the first one.",
    intro: [
      "A feis (pronounced \"fesh\") is an Irish dance competition. Dancers compete in small groups on a stage, two or three at a time, in front of a judge, with live or recorded music at set speeds. For a first-time family the day can feel like a lot of new vocabulary at once. This guide walks through it in the order you will meet it.",
      "Everything here is general information for North American feiseanna. Details vary by feis and by region, and your dancer's teacher is always the best source for your own dancer.",
    ],
    sections: [
      {
        heading: "The levels, in plain language",
        paragraphs: [
          "Dancers compete at a level per dance, not as a whole dancer. A child might be a Novice in the reel and a Beginner in the hornpipe at the same time, because each dance moves up on its own results. The levels, from the start, are:",
        ],
        bullets: [
          "First Feis: for dancers at their very first competition, at some feiseanna.",
          "Beginner and Advanced Beginner: the early grades, danced in soft shoes and then hard shoes as dances are added.",
          "Novice and Prizewinner: the upper grades, where most school dancers spend several happy years.",
          "Preliminary Championship: dancers compete in a combined championship, usually three dances including a set dance.",
          "Open Championship: the top level, including the dancers you see at regional and national championships (the Oireachtas and Nationals).",
        ],
      },
      {
        heading: "Before the day: registering",
        paragraphs: [
          "You register in advance, usually through the feis's own registration site, and you enter each dance separately. The feis publishes a syllabus: the list of competitions by age group and level, the entry fees, and the rules for that feis. Read it once, carefully. It tells you the age groups (a dancer's age group is set by their age on January 1 of that year), the entry deadline, and whether late entries are accepted.",
          "Your teacher chooses which dances your dancer enters. If a competition is missing from the list when you register, ask the teacher before you guess: entering the wrong level is a common first-feis mistake and is much easier to prevent than to fix.",
        ],
      },
      {
        heading: "What your dancer wears",
        paragraphs: [
          "Beginners usually dance in their school costume, which most schools provide and many rent to families for the season, or a simple dress or skirt and blouse, with the soft shoes (ghillies) they already wear in class. You should not need to buy anything new for a first feis. Hard shoes (jig shoes) come in for the treble jig and hornpipe once a dancer reaches those dances. Solo dresses, the embroidered dresses many older dancers wear, are not needed at the early levels, and many feiseanna restrict them below certain levels. When a dancer does move into a solo dress is the school's call, and it can come at Novice or at Prizewinner depending on the school and the dancer. Wigs are common at championship level and optional, often discouraged, at beginner levels.",
          "The syllabus and your teacher set the rules for your dancer. When in doubt, simpler is safer: neat hair, correct shoes, and a costume that lets the judge see the feet and the leg line.",
        ],
      },
      {
        heading: "How the day runs",
        paragraphs: [
          "Plan to arrive at least an hour before your dancer's first competition. Stages run on a printed schedule but rarely to the minute, and competitions are called by number, not by name. Your dancer collects a competitor number card, which is worn on the front of the costume, and you keep track of which stage each competition is on.",
          "At the stage, dancers line up side stage in number order and dance in pairs or threes across the stage. Each group dances the same dance to the same music. A stage monitor keeps the line moving. Parents watch from the audience area, and results are posted or announced later, often at a results area away from the stages.",
          "Expect waiting. Bring patience, snacks, and something quiet for younger siblings. Feis days reward families who treat the gaps as part of the day rather than as delays.",
        ],
      },
      {
        heading: "Results, and what happens next",
        paragraphs: [
          "In the grade levels, each dance is its own competition with its own placements. A dancer who places first in a dance, in a competition with enough dancers, generally has to move that dance up to the next level at the next feis. That is the whole design of the grade system: dancers keep moving up until they are competing against dancers at their own standard. Our scoring guide explains how the judges' marks become placements and points.",
          "Not every dance will place, especially at a first feis, and that is normal. Judges write comment sheets at many feiseanna, and those comments, shared through your teacher, are the most useful thing a beginner brings home.",
        ],
      },
      {
        heading: "Costs to expect",
        paragraphs: [
          "Budget for entry fees per dance, a family admission or facility fee at many feiseanna, travel, and food. Fees vary widely by feis and region. The costs families talk about most, solo dresses and wigs, belong to the higher levels; a beginner needs the shoes they already have for class, the school costume (usually provided or rented through the school), and entry fees, and that is genuinely enough to start.",
        ],
      },
      {
        heading: "Helping your dancer enjoy it",
        bullets: [
          "Keep the morning calm: lay everything out the night before (our feis day checklist helps).",
          "Let the teacher do the coaching. Your job is water, snacks, and steady encouragement.",
          "Praise the effort you saw, not just the result: a clean turnout or a finished dance without stopping are real wins at a first feis.",
          "Take the photo, get the treat on the way home, and write down one thing your dancer wants to improve. Then let it rest until class.",
        ],
      },
    ],
    related: [
      { href: "/guides/feis-day-checklist", label: "Feis day checklist: what to pack" },
      { href: "/guides/how-irish-dance-scoring-works", label: "How Irish dance scoring works" },
      { href: "/feis", label: "Find an upcoming feis" },
      { href: "/feis/calculator", label: "Work out stage times with the feis calculator" },
    ],
  },
  {
    slug: "feis-day-checklist",
    title: "Feis Day Checklist: What to Pack and When to Arrive",
    description:
      "A practical feis day checklist for Irish dance families: costume, shoes, hair, food, paperwork, and the small things everyone forgets, grouped by when you need them.",
    intro: [
      "Most feis day stress is packing stress. This checklist is the one experienced dance parents build in their heads over a season, written down. Tick through it the night before, and keep the stage bag items together so the morning is calm.",
      "Quantities and rules vary by dancer and by feis. Adjust it with your teacher's advice, and check the feis syllabus for anything specific to that competition.",
    ],
    sections: [
      {
        heading: "The night before",
        checklist: true,
        bullets: [
          "Costume or solo dress checked, hung up, and ready to travel flat or in a garment bag",
          "Competitor number card packed, if it was sent out in advance",
          "Registration confirmation and the feis schedule saved on your phone",
          "Stage times worked out and alarms set, with an arrival buffer of at least an hour",
          "Car fuelled or charged, route checked, parking plan made",
          "Snacks and water bottles packed, breakfast food ready at home",
          "Shoes checked: laces sound, elastics secure, hard shoe tips and heels tight",
        ],
      },
      {
        heading: "Costume and dress bag",
        checklist: true,
        bullets: [
          "School costume or solo dress, with any underskirt, bloomers or modesty shorts your school requires",
          "Poodle socks and sock glue, plus a spare pair of socks",
          "Soft shoes (ghillies), laced the way your teacher prefers",
          "Hard shoes (jig shoes), if your dancer dances treble jig or hornpipe",
          "Spare laces for both pairs of shoes",
          "Number holder or safety pins for the competitor number",
          "A small sewing kit: needle, thread in costume colours, safety pins, fashion tape",
          "Stain wipes and a small towel",
        ],
      },
      {
        heading: "Hair and makeup",
        checklist: true,
        bullets: [
          "Wig, if your dancer wears one, with wig cap, pins, and a brush",
          "Hair ties, bobby pins, hairspray or gel, and a spare hair tie on your wrist",
          "Headband, tiara or hair accessory your school uses",
          "Makeup, only as your school and the feis rules allow, with remover wipes",
          "Earrings off or taped, as your school requires",
        ],
      },
      {
        heading: "Food, water, and the long waits",
        checklist: true,
        bullets: [
          "Water bottle, filled, plus a spare for the car",
          "Quick energy food your dancer actually likes: bananas, granola bars, crackers",
          "A real lunch plan, bought ahead or packed, because venue queues are long at peak times",
          "Something quiet for waiting: a book, cards, or a tablet with headphones",
          "A phone charger or battery pack, for schedule changes and results photos",
          "Cash or a card for admission, programmes, and the inevitable treat",
        ],
      },
      {
        heading: "Paperwork and admin",
        checklist: true,
        bullets: [
          "Competitor number, or the check-in desk location if numbers are collected on the day",
          "The syllabus for the feis, which lists the rules and the running order",
          "Your teacher's phone number, and a note of which competitions your dancer entered",
          "Any medical basics your dancer needs: inhaler, plasters, pain relief as your family uses it",
        ],
      },
      {
        heading: "At the venue",
        checklist: true,
        bullets: [
          "Find the stages, the results area, and the toilets before the first competition",
          "Check the running order board: stages move at different speeds",
          "Dancer changed and warmed up before their competition is called, not during",
          "Competitor number on the front of the costume, straight and readable",
          "Listen for stage calls: competitions are announced by number, not by name",
          "After dancing: water first, then results, then food",
        ],
      },
    ],
    related: [
      { href: "/guides/first-feis", label: "Your first feis: a parent's guide" },
      { href: "/feis/calculator", label: "Feis calculator: stage times from a competition number" },
      { href: "/practice", label: "Practice music and the metronome" },
      { href: "/feis", label: "Find an upcoming feis" },
    ],
  },
  {
    slug: "how-irish-dance-scoring-works",
    title: "How Irish Dance Scoring Works: Marks, Irish Points, and Moving Up",
    description:
      "How Irish dance results are decided: judges' marks out of 100, the Irish points table that turns places into points, championship recalls, and how dancers move up through the levels.",
    intro: [
      "Irish dance results confuse almost every new family, because two different numbers are doing two different jobs. Judges award marks. Places are decided by those marks. Then, for overall results, places are converted into Irish points, and it is the points, not the raw marks, that are added together. Once you see the three steps, marks to places to points, results boards stop looking mysterious.",
      "This guide describes the system used at CLRG feiseanna in North America. Other organizations and regions run their own variations, so treat this as the common pattern, not a rulebook.",
    ],
    sections: [
      {
        heading: "Step one: the judges' marks",
        paragraphs: [
          "Each competition is judged by one or more adjudicators (qualified judges, ADCRG). A judge scores every dancer out of 100 for each dance, weighing technique, timing with the music, carriage, and execution. At many feiseanna judges also write short comments, which are gold for teachers: they say what to fix next, in the judge's own words.",
          "Because each judge scores independently, the same performance can earn different marks from different judges. That is expected. What matters is the order each judge puts the dancers in.",
        ],
      },
      {
        heading: "Step two: from marks to places",
        paragraphs: [
          "Within one dance, the judges' marks rank the dancers: highest marks take first place, and so on down. In the grade levels (Beginner through Prizewinner), that ranking is the result for that dance, and prizes are awarded for the top places.",
          "In championships, a dancer dances two or three dances (typically a heavy shoe round, a light shoe round, and for those recalled, a set dance). Each round is ranked separately, and then the places are combined using Irish points.",
        ],
      },
      {
        heading: "Step three: Irish points",
        paragraphs: [
          "Irish points reward the top places generously and then taper. The top of the table is fixed: first place earns 100 points, second 75, third 60, fourth 50, fifth 47, sixth 45, seventh 43, eighth 41, ninth 39, tenth 37, and eleventh 35. After that the points step down by smaller amounts, reaching a single point deep in the field. The full table is published by the CLRG.",
          "A dancer's overall championship result is the total of their Irish points across the rounds. Adding points rather than marks means a first place in one round (100 points) outweighs small mark differences in another, which is why overall results sometimes surprise families who were adding up marks at the table.",
          "When dancers tie on marks, they share the tied place, and the points for the places they cover are combined and shared between them.",
        ],
      },
      {
        heading: "Recalls and set dances",
        paragraphs: [
          "In Preliminary and Open Championships, after the first two rounds a portion of the field, often around half, is recalled to dance a set dance for the final result. A recall is an achievement in itself: it means the dancer is in the top part of a championship field.",
          "Set dances are solo dances to specific tunes. Traditional set dances have fixed speeds set by tradition: St Patrick's Day at 94, King of the Fairies at 130, and the Blackbird at 144, for example. Modern set dances are danced to a speed the dancer or teacher chooses, commonly somewhere in the high 60s to low 70s for many dancers. The practice page lists the traditional set speeds alongside the grade tempos.",
        ],
      },
      {
        heading: "Moving up through the grades",
        paragraphs: [
          "Grades exist so dancers compete against dancers at their own standard. The engine of the system is the first place rule: in general, a dancer who wins first place in a dance must dance that dance at the next level up from then on. Some regions add conditions, for example about the number of dancers in the competition, and teachers manage the details. A dancer can therefore be at different levels in different dances, and most are.",
          "Reaching Prizewinner in all dances is the usual doorway to Preliminary Championship. From there, results at regional championships (the Oireachtas) and major championships decide who moves to Open Championship and who qualifies for national and world championships. The exact qualification rules are set by each region and by the CLRG, and they change from time to time, so ask your teacher about the current path for your dancer.",
        ],
      },
      {
        heading: "Reading a results board like a parent",
        bullets: [
          "Marks tell you how one judge saw one dance. Points tell you how the whole competition settled.",
          "A dancer can improve their marks all season while their places stay similar, if the whole field is improving too. Both numbers matter, and the marks trend is the encouraging one.",
          "Comment sheets, where the feis provides them, are the most useful paper at the feis. Get them to your teacher.",
          "One feis is one day, one panel, one stage. Teachers judge progress across a season, not a single results board.",
        ],
      },
    ],
    related: [
      { href: "/guides/first-feis", label: "Your first feis: a parent's guide" },
      { href: "/guides/feis-day-checklist", label: "Feis day checklist: what to pack" },
      { href: "/practice", label: "Feis tempos and practice music" },
      { href: "/feis", label: "Find an upcoming feis" },
    ],
  },
];

export function getGuide(slug: string | undefined | null): Guide | undefined {
  if (!slug) return undefined;
  return GUIDES.find((g) => g.slug === slug);
}
