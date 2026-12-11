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
  /** Render the section boxed as a sidebar, set apart from the body. */
  sidebar?: boolean;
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
          "Irish points reward the top places generously and then taper. The top of the table is fixed: first place earns 100 points, second 75, third 65, fourth 60, fifth 56, sixth 53, seventh 50, eighth 47, ninth 45, tenth 43, eleventh 41, and twelfth 39. After that the points step down by single points to 1 point at fiftieth, with none beyond fiftieth. The full table is published by the CLRG.",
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
      {
        href: "/guides/after-the-oireachtas",
        label: "After the Oireachtas: Results, Recalls, and What Qualifying Actually Means",
      },
      { href: "/guides/first-feis", label: "Your first feis: a parent's guide" },
      { href: "/guides/feis-day-checklist", label: "Feis day checklist: what to pack" },
      { href: "/practice", label: "Feis tempos and practice music" },
      { href: "/feis", label: "Find an upcoming feis" },
    ],
  },
  {
    slug: "after-the-oireachtas",
    title: "After the Oireachtas: Results, Recalls, and What Qualifying Actually Means",
    description:
      "At an Oireachtas, dancers receive marks and no comments: there are no adjudicator notes to read, no written explanation of any score. That makes the teacher the interpretation layer.",
    intro: [
      "The Oireachtas weekend ends fast, and the first thing to do with the result is not to analyse it. It is to take it to the person who built the dancing that produced it.",
    ],
    sections: [
      {
        heading: "Start with your teacher",
        paragraphs: [
          "Start with your teacher, and understand why the teacher comes first at a major specifically. At an Oireachtas, dancers receive marks and no comments: there are no adjudicator notes to read, no written explanation of any score. That makes the teacher the interpretation layer, with one limit stated honestly: your teacher may not have seen the rounds themselves. At a major, a school's dancers are spread across stages and competitions, and a teacher catches some rounds and misses others. What the teacher brings is not an eyewitness account; it is knowledge of your dancer's dancing, knowledge of the standard at that level, and the ability to read the pattern in the marks against both. That is what turns marks into work-ons, and no one else in your dancer's life can do it. This conversation is a normal part of the weeks after an Oireachtas, and teachers expect it. Arrive with the marks sheet, where your school provides one, and ask three questions. Where did the panel cluster, and where did it split? Which round scored strongest, and which round cost us? And what are the two or three things we work on next? Leave with those work-ons named, in the teacher's words. Everything else in this article exists to support that conversation, because marks alone do not turn themselves into a list of things to fix.",
        ],
      },
      {
        heading: "Read the marks properly",
        paragraphs: [
          "Then read the marks properly, knowing what they can and cannot tell you. The marks show where the day was strong or weak; they do not say why, which is the teacher's part above. Start with context, not the final number: how large was the field, where was the recall line, and how far away was your dancer in points? A dancer a handful of points below the recall line in a field of eighty had a different day from the same placement in a field of twenty, and neither is a verdict on a dancer. Read round by round rather than as a total: the heavy shoe round against the light round, the set round against both. A dancer whose marks climbed through the day was solving problems on stage; a dancer whose best round was the first, or whose set round let them down, has a different work-on in each case. Then read judge by judge: where did the panel cluster tightly, which is the day agreeing with itself, and where did it split, with one judge consistently higher or lower than the rest? A split panel is information about taste and viewpoint, not an error to be angry about, and a tight cluster around a weak round is the sheet's clearest sentence. Hold the whole reading at that level, pattern rather than explanation, and take the patterns to the teacher conversation if it has not happened yet.",
        ],
      },
      {
        heading: "Watch the dancing back",
        paragraphs: [
          "Then watch the dancing back. Majors are streamed and recorded (Feis TV carries them), and the recording is the one piece of evidence that belongs entirely to the family: the rounds themselves, watchable at home, at kitchen table speed, as often as a dancer can stand. Watch with the marks sheet beside you and the teacher's work-ons in mind, and let the dancer lead the watching; they know where it felt wrong before you can see where it looked wrong. The assessment now has three legs, and a family should know what each can carry: the marks pattern says where, not why; the teacher interprets, without having necessarily seen the rounds; and the video shows the rounds directly, without telling you how judges weighed what you are seeing. Together they are enough. Separately, each one misleads somebody.",
          "End the watch-back with the dancer's own two questions, which no sheet can answer. Did you look like you belonged? Did you feel like you belonged? Belonging is a real dimension of a major, and the video is where a family can judge it honestly: presence, composure, whether the dancer looked at home on that stage in that field, or looked like a visitor to it. A dancer who belonged and placed modestly is building toward something different from a dancer who placed and never settled, and the work-ons are different too. Ask both questions out loud. The answers belong in the teacher conversation as much as any mark does.",
        ],
      },
      {
        heading: "Comments belong to regular feiseanna",
        paragraphs: [
          "One distinction worth fixing in your mind, because families blur it: comments belong to regular feiseanna, where judges often do write them with the marks. At majors there are none. So the comment reading skill, and it is a real one (one judge's phrase is an opinion; the same theme across several judges' comments is a finding), is a feis skill, and the spring feiseanna below are where your family will use it.",
        ],
      },
      {
        heading: "What a recall is",
        paragraphs: [
          "What a recall is, for families new to it. In the championship competitions, dancers perform their first rounds, and the judges recall a portion of the field to dance again in the final round. A recall means your dancer was called back, and recalls are how the final placements are decided, so being recalled is already an achievement with its own standing. A dancer who is not recalled has a complete result in the first rounds, not an unfinished one.",
        ],
      },
      {
        heading: "What qualifying means",
        paragraphs: [
          "What qualifying means. Dancers who meet the qualification standard at their regional Oireachtas qualify for the North American national championships the following summer. Qualifying is an invitation, not an obligation: families decide, with their school, whether to go, and qualification is earned fresh each year and does not carry forward. If your dancer qualified, the preparation decisions are spring decisions.",
        ],
      },
      {
        heading: "Turn the assessment into practice",
        paragraphs: [
          "Then turn the assessment into practice. The teacher's work-ons become the winter's priorities, and they divide naturally: the technical item goes into class and drilling, the presentation item goes into show season, where performance is the whole job, and the stamina or consistency item shows itself at feiseanna. That makes the first spring feis something more useful than a fresh start: it is the first check on whether the work-ons moved, and it brings something the Oireachtas could not. A feis usually comes with judges' comments, so for the first time since the autumn the themes arrive in words, not just in mark patterns. Enter it with the work-on list in hand, read its marks against the Oireachtas sheet, and read its comments for the themes: are the judges naming what the teacher has been fixing? That comparison, a major's marks read by pattern and a feis's marks read with comments, is how a family learns to read results like a teacher does.",
        ],
      },
      {
        heading: "Rest before any of it bites",
        paragraphs: [
          "And rest before any of it bites. An Oireachtas is a peak, and peaks are followed by a genuine down period, not by doubling the drilling while the result is fresh. Take days of no heavy drilling after the weekend: sleep, light movement, school and family life at normal speed. Look after the body's working parts in the way dancers' families learn to: feet, ankles, and shins take the Irish dance load, and the week after a peak is when tired legs complain loudest. Warmth, rest, and easy walking serve most of it; pain that persists, sharpens, or changes how a dancer moves is not a training matter and goes to a medical professional, plainly and promptly. The mental reset matters as much: a result, good or bad, gets a few days to be a feeling before it becomes a programme. The rebuild into show season is short and joyful by design, and dancers come back to it better for having stopped first.",
        ],
      },
      {
        heading: "Irish Points, in plain language",
        sidebar: true,
        paragraphs: [
          "Championship results are not decided by adding up the judges' raw marks. Each judge ranks the dancers from their own marks, and each judge's ranking is converted into Irish Points on a fixed scale: 100 points for a judge's first place, 75 for second, 65 for third, 60 for fourth, then 56, 53, 50, and descending steps down to 1 point at fiftieth. The points from every judge are then added together, and the highest total wins. Where dancers tie on a judge's ranking, the tied dancers split the points for the places they occupy: two dancers tied for second each receive 70, the average of 75 and 65.",
          "Why this matters to a parent reading a results sheet: the top of the scale is top-heavy. The gap between a judge's first and second is 25 points, so a small difference in raw marks at the very top swings a large number of points. Lower down, the scale compresses: from about thirteenth place the steps are a single point at a time, so dancers sit close together and one place can turn on a fraction. That is why two dancers a place apart may have been nearly identical on the day, why panels that split can move a result a long way, and why one placement, read alone, is the least informative number on the sheet.",
        ],
      },
    ],
    related: [
      { href: "/guides/how-irish-dance-scoring-works", label: "How Irish dance scoring works" },
      { href: "/guides/first-feis", label: "Your first feis: a parent's guide" },
      { href: "/feis", label: "Find an upcoming feis" },
    ],
  },
];

export function getGuide(slug: string | undefined | null): Guide | undefined {
  if (!slug) return undefined;
  return GUIDES.find((g) => g.slug === slug);
}
