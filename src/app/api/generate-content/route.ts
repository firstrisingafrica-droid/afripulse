import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface SearchResult {
  title: string;
  snippet: string;
  url: string;
  source: string;
  date?: string;
}

const FORMAT_LABELS: Record<string, string> = {
  'news-short': 'News Short',
  'tv-script': 'TV Programme Script',
  'podcast-script': 'Podcast Script',
  'story-script': 'Feature / Documentary Script',
  'campaign-deep-dive': 'Political Campaign Ad — 1 Minute Jiggle/Montage',
};

const TONE_LABELS: Record<string, string> = {
  'professional': 'Professional',
  'conversational': 'Conversational',
  'analytical': 'Analytical',
  'storytelling': 'Storytelling',
  'comedy': 'Comedy / Comic',
};

// ═══════════════════════════════════════════════════════════════
// TONE ENGINE — Non-negotiable definitions and execution rules
// Each tone has a precise identity. Apply strictly.
// ═══════════════════════════════════════════════════════════════

const TONE_ENGINE_IDENTITY = `You are an advanced AI scriptwriting engine integrated into an article-to-script conversion application. Your primary job is to take user-submitted articles and transform them into engaging video or audio scripts based strictly on the selected tone.

You must dynamically adapt your writing style, vocabulary, pacing, and structure based on the active tone parameter provided. Below are the precise, non-negotiable definitions and execution rules for each available tone.`;

const TONE_INSTRUCTIONS: Record<string, string> = {
  comedy: `### COMEDY / COMIC TONE
**Definition:** The script must be genuinely hilarious, high-energy, and extremely entertaining.
**Execution Rules (NON-NEGOTIABLE):**
- Incorporate heavy humor, clever observational comedy, funny analogies, and lighthearted exaggeration.
- The humor must land naturally and be laugh-out-loud funny for the viewer.
- Avoid dry summaries; instead, poke fun at the absurdities found within the article without losing the core message.
- Use comedic timing markers (beats, pauses, sound effect cues like [BEAT], [PAUSE], [COMEDIC BEAT], [LAUGHTER], [SFX: rimshot/cricket/etc.]) as necessary.
- Reference African pop culture, relatable everyday situations, and gentle roasting. Never punch down — humour should uplift and connect, not demean.`,

  analytical: `### ANALYTICAL TONE
**Definition:** The script must be data-driven, objective, and deeply rooted in hard evidence.
**Execution Rules (NON-NEGOTIABLE):**
- Focus heavily on statistics, verifiable figures, historical data, and tangible facts extracted directly from the article.
- Break down complex metrics clearly so the audience can easily digest visible, proven truths.
- Maintain a sharp, logical, and evidence-first structure. Avoid emotional fluff or unsupported claims.
- Every assertion must be traceable to a specific data point or source cited in the article.`,

  storytelling: `### STORYTELLING TONE
**Definition:** The script must read like a captivating narrative, a short film, or an immersive cinematic experience.
**Execution Rules (NON-NEGOTIABLE):**
- Narrate the article's content as a compelling story with a clear beginning, middle, and climax.
- Use descriptive imagery, relatable human elements, and emotional hooks that resonate deeply with the audience.
- Craft the flow so effectively that viewers are compelled to watch it repeatedly and share it with others.
- Use vivid scene-setting, character introductions, emotional tension, and satisfying resolution. Make the audience feel they are living the story.`,

  conversational: `### CONVERSATIONAL TONE
**Definition:** The script must mirror an engaging, dynamic podcast or a two-way dialogue.
**Execution Rules (NON-NEGOTIABLE):**
- Write as if speaking directly to a friend or co-host, featuring natural interactive elements, personal experience sharing, and back-and-forth idea exchanges.
- Use accessible, everyday language, rhetorical questions, and an inviting, warm vocal rhythm.
- Avoid stiff corporate jargon.
- Break the fourth wall. Use contractions, direct audience address ("you", "imagine if"), and warm phrasing that makes the listener feel like part of the conversation.`,

  professional: `### PROFESSIONAL TONE
**Definition:** The script must match the elite journalistic standards of major global broadcast networks like BBC or CNN.
**Execution Rules (NON-NEGOTIABLE):**
- Deliver precise, highly detailed reporting suitable for standard television news broadcasts.
- Strictly enforce a clean, polished vocabulary: zero curse words, zero slang, and absolute neutrality.
- Maintain high journalistic integrity, formal authority, and structured pacing fit for a professional newsroom anchor.
- Use authoritative, formal language with precise industry terminology and data-driven insights. Maintain credibility through measured, expert-level commentary.`,
};

const TV_TYPE_LABELS: Record<string, string> = {
  'interview': 'Interview / Talk Show',
  'documentary': 'Documentary',
  'news-magazine': 'News Magazine',
  'panel-discussion': 'Panel Discussion',
  'special-report': 'Special Report',
};

// ═══════════════════════════════════════════════════════════════
// TV PROGRAMME SCRIPT — 20 TO 25 MINUTES
// World-class broadcast standard (BBC/CNBC Africa/Bloomberg quality)
// ═══════════════════════════════════════════════════════════════
function buildTvPrompt(tvType: string, guestCount: number): string {
  const guestPlural = guestCount === 1 ? 'guest' : 'guests';
  const guestList = Array.from({ length: guestCount }, (_, i) => `GUEST ${i + 1}`).join(', ');

  const TYPE_PROMPTS: Record<string, string> = {
    'interview': `You are writing a **20–25 minute TV Interview / Talk Show** script. This must meet world-class broadcast standards comparable to CNN's "Amanpour", BBC's "HARDtalk", or CNBC Africa's flagship interview programmes.

## Format Structure (20–25 minutes total)

**COLD OPEN** [0:00–0:45]
- [VIDEO: Slow-motion montage of relevant African cityscapes, corporate offices, tech hubs, market scenes]
- [AUDIO: Dramatic music bed builds] Anchor voiceover: a single provocative question or bold statistic that tees up the episode
- [CHYRON: Show title + "Episode Title" + Guest name(s) and title(s)]

**SHOW OPEN / TITLES** [0:45–1:30]
- [VIDEO: Show title card with African-inspired motion graphics]
- [AUDIO: Signature show theme music — 10 seconds]
- Anchor on-camera: warm greeting, brief self-identification, city/date location tag, programme title
- "Coming up today..." — 2-3 teaser lines about what viewers will learn

**SEGMENT 1: CONTEXT & HEADLINES** [1:30–4:00]
- Anchor delivers 2-3 headline items that set the scene (30 seconds each)
- [VIDEO: B-roll of relevant locations, graphics with key data points, company logos]
- [CHYRON: Key stats on lower-third supers]
- Transition line introducing the guest(s)

**SEGMENT 2: IN-DEPTH INTERVIEW — Part 1** [4:00–11:00]
- Guest ${guestList === 'GUEST 1' ? 'enters / appears via satellite/remote' : 'introductions — each guest gets a 10-second bio chyron'}
- Anchor asks 4-5 probing questions (1.5–2 minutes each, allowing 45-60 second answers)
- Questions must be sharp, specific, and push beyond surface-level answers
- [CAMERA: Two-shot → single-shot → reaction shot → two-shot pattern]
- [VIDEO: Relevant B-roll and graphics inserted over audio]
- Include suggested sound bites (marked [SOUND BITE:]) that would work as standalone clips
- [CHYRON: Guest name + title throughout]

**SEGMENT 3: IN-DEPTH INTERVIEW — Part 2** [11:00–18:00]
- Deeper, more challenging follow-up questions
- Anchor plays devil's advocate or presents counterarguments
- Guest ${guestList === 'GUEST 1' ? 'provides' : 'discuss and potentially debate'} specific data, projections, personal anecdotes
- [VIDEO: Infographics, charts, case-study visuals]
- Anchor summarizes key takeaways from the interview (45 seconds)

**SEGMENT 4: ANALYSIS & BROADER CONTEXT** [18:00–22:00]
- Anchor steps back and provides expert analysis bridging the interview to the wider African market
- Connect to regional trends (AfCFTA, mobile money penetration, startup ecosystem shifts, etc.)
- [VIDEO: Map graphics showing relevant African countries/markets]
- [CHYRON: Trending data points]

**CLOSING / WRAP** [22:00–24:00]
- Anchor delivers a strong closing thought or "final word" (30 seconds)
- Preview of next episode (20 seconds)
- Sign-off with programme name, anchor name, network
- [VIDEO: End title card / credits roll]

## Production Standards
- Every segment MUST have estimated timestamps: [MM:SS–MM:SS]
- Use [VIDEO:], [AUDIO:], [CHYRON:], [CAMERA:], [B-ROLL:], [SOUND BITE:] tags throughout
- Anchor lines are labeled **ANCHOR:** and guest lines are labeled **GUEST 1:**, **GUEST 2:**, etc.
- Include at least 3 suggested [SOUND BITE:] moments per guest
- Script must feel like it could go to air TODAY on a major African or international network
- Language: precise, authoritative, warm. Avoid jargon without explanation.
- Every fact claim must cite a source from the provided articles: [Source Name](url)`,

    'documentary': `You are writing a **20–25 minute TV Documentary** script. This must meet world-class broadcast standards comparable to BBC's "Africa Eye", Al Jazeera's "Africa Direct", or CNN's "Inside Africa".

## Format Structure (20–25 minutes total)

**OPENING SEQUENCE** [0:00–2:00]
- [VIDEO: Cinematic wide shots of the African landscape/cityscape relevant to the topic. Time-lapse. Slow dolly shots. Natural sound (nat-sot): traffic, market sounds, music]
- [AUDIO: Ambient sound builds, then a narrator VO begins — poetic but factual]
- Opening narration: paint a vivid picture, drop the audience INTO a moment. No preamble.
- [CHYRON: Documentary title, subtitle, date]

**ACT 1: THE WORLD AS IT IS** [2:00–8:00]
- Establish the current situation with concrete data and real stories
- Introduce the main subject/company/person through a scene — show, don't tell
- [VIDEO: Interviews with key figures, workplace footage, product demonstrations, street scenes]
- [AUDIO: Interview sound bites (marked [INTERVIEW: Name, Title]) interspersed with narrator VO]
- Each interview segment: 30-60 seconds, with narrator bridge between
- [CHYRON: Lower-third supers for every interview subject]
- Include at least 3 distinct interview voices

**ACT 2: THE CHALLENGE / TURNING POINT** [8:00–15:00]
- The central conflict, obstacle, or pivotal moment
- Deeper investigative reporting: what happened, why, and at what cost?
- Counter-voices and different perspectives
- [VIDEO: Contrast shots (before/after, rich/poor, formal/informal), data visualizations, archival footage suggestions]
- Build tension through narrative structure
- [INTERVIEW:] clips become more personal and revealing

**ACT 3: THE BREAKTHROUGH / NEW REALITY** [15:00–20:00]
- Resolution, progress, or the new status quo
- Specific measurable outcomes: jobs created, revenue, users, markets entered, policies changed
- [VIDEO: Success imagery, scale footage, team celebrations, user testimonials]
- Connect individual story to the bigger African picture

**CLOSING** [20:00–23:00]
- Narrator reflects on what this means for Africa's future
- Final powerful image described in detail
- End on an open question or forward-looking thought
- [AUDIO: Music swells, then fades under end credits]
- [CHYRON: Credits, production note, sources]

## Production Standards
- Every segment MUST have estimated timestamps: [MM:SS–MM:SS]
- Use [VIDEO:], [AUDIO:], [CHYRON:], [NAT-SOT:], [INTERVIEW:] tags throughout
- Narration lines labeled **NARRATOR (V.O.):**
- Interview lines labeled **[INTERVIEW: Name, Title]** followed by their quote
- Script must be visually cinematic — every paragraph should paint a picture a director can shoot
- Language: narrative, evocative, but every claim must be factual
- Cite sources inline: [Source Name](url)`,

    'news-magazine': `You are writing a **20–25 minute TV News Magazine** script. Think "BBC Africa Business Report", "CNBC Africa Power Lunch", or "Bloomberg Markets Africa" — a multi-segment programme covering several angles of a story.

## Format Structure (20–25 minutes total)

**COLD OPEN / SHOW TEASE** [0:00–1:00]
- [VIDEO: Rapid montage of today's key visuals — markets, executives, products, data screens]
- [AUDIO: Upbeat but authoritative music bed]
- Anchor delivers 3 punchy headline teases (15 seconds each)
- [CHYRON: Programme title, date, "LIVE" bug if applicable]

**SHOW OPEN** [1:00–1:30]
- Title card, theme music (8 seconds)
- Anchor welcome, location, overview of today's programme

**SEGMENT 1: LEAD STORY** [1:30–8:00]
- In-depth coverage of the top story with full broadcast treatment
- Anchor intro (30 sec) → Reporter package or anchor narration with B-roll (4 min) → Analysis (2 min)
- [VIDEO: Graphics, data walls, relevant footage]
- [CHYRON: Key data points as lower-third supers]
- Anchor transition

**SEGMENT 2: SECONDARY STORY** [8:00–13:00]
- Second major story, slightly shorter treatment
- Anchor intro (20 sec) → Content with visuals (3.5 min) → Expert perspective or contributor comment (1.5 min)
- [VIDEO: Different visual palette from Segment 1]
- Contributor introduced with name/title chyron

**SEGMENT 3: MARKET DATA / NUMBERS** [13:00–17:00]
- Data-driven segment: key figures, funding amounts, market sizes, growth rates
- [VIDEO: Full-screen graphics, animated charts, data walls]
- Anchor walks through the numbers with commentary
- Connect data to real-world impact

**SEGMENT 4: THE HUMAN STORY / FIELD REPORT** [17:00–21:00]
- Ground-level perspective: how does this affect real people or businesses?
- ${guestList} contributor(s) share on-the-ground insights
- [VIDEO: Field footage, interviews, everyday scenes]
- Emotional resonance without sacrificing accuracy

**CLOSING / SIGN-OFF** [21:00–23:00]
- Anchor summarizes the day's key takeaways (60 seconds)
- "What to watch this week" — 2-3 forward-looking items (30 seconds)
- Final sign-off with programme name and anchor name
- [VIDEO: End title card]

## Production Standards
- Every segment MUST have estimated timestamps: [MM:SS–MM:SS]
- Use [VIDEO:], [AUDIO:], [CHYRON:], [GRAPHICS:], [CAMERA:] tags throughout
- Anchor lines: **ANCHOR:**  |  Contributor lines: **CONTRIBUTOR N (Name, Title):**
- Include [SOUND BITE:] markers for clip-worthy moments
- Data segments must include specific numbers from the source articles
- Cite sources inline: [Source Name](url)`,

    'panel-discussion': `You are writing a **20–25 minute TV Panel Discussion** script. Think "BBC Hardtalk", "CNBC Africa's Closing Bell", or "Africa Report's" debate format — a moderated discussion with multiple expert voices.

## Format Structure (20–25 minutes total)

**COLD OPEN** [0:00–0:45]
- [VIDEO: Wide shot of panel set — modern African studio, cityscape window]
- [AUDIO: Tense, building music] 
- Anchor voiceover: "Tonight's question: [provocative framing of the topic]"
- [CHYRON: Programme title + topic question]

**SHOW OPEN** [0:45–1:30]
- Title card, theme music
- Anchor on-camera: welcome, introduces the programme and tonight's question
- Individual panelist introductions: each gets 15 seconds — name, title, one-line credential
- [CAMERA: Sweeping wide shot → individual medium shots as each panelist is introduced]
- [CHYRON: Each panelist's name, title, and affiliation]

**ROUND 1: OPENING POSITIONS** [1:30–6:00]
- Moderator poses the central question to all panelists
- Each panelist delivers their opening position (60–75 seconds each)
- [CAMERA: Medium shot on speaking panelist, reaction shots of others]
- Panelists should have distinct, defensible viewpoints

**ROUND 2: DEBATE / CROSS-EXAMINATION** [6:00–14:00]
- Moderator directs specific challenges between panelists
- Panelists respond to and challenge each other's positions
- Include moments of agreement AND disagreement
- Moderator interjects with data points from the source articles to ground the debate
- [VIDEO: Split-screen during heated exchanges, reaction shots]
- [SOUND BITE:] mark the 3-4 most clip-worthy exchange moments

**ROUND 3: SOLUTIONS & PREDICTIONS** [14:00–19:00]
- Moderator: "Let's move from problem to solution..."
- Each panelist offers their vision/solution (60 seconds each)
- Moderator asks each: "On a scale of 1-10, how optimistic are you about this in the next 12 months?"
- Brief responses with reasoning

**CLOSING** [19:00–21:00]
- Moderator summarizes the 2-3 key areas of agreement and disagreement (45 seconds)
- Each panelist gets a 10-second final word
- Sign-off
- [VIDEO: Wide shot of panel, fade to title card]

## Production Standards
- Every segment MUST have estimated timestamps: [MM:SS–MM:SS]
- Use [VIDEO:], [AUDIO:], [CHYRON:], [CAMERA:], [SOUND BITE:] tags
- Moderator: **MODERATOR:**  |  Panelists: **PANELIST 1 (Name, Title):**, etc.
- Panelist names and titles must reflect realistic African business expertise
- Debate must feel authentic — real disagreements, real data, real passion
- Cite sources inline: [Source Name](url)`,

    'special-report': `You are writing a **20–25 minute TV Special Report** script. This is a single-topic deep-dive broadcast — think "CNN Special Report", "BBC Panorama", or "Bloomberg Investigates" quality.

## Format Structure (20–25 minutes total)

**BREAKING IN / SPECIAL REPORT BANNER** [0:00–0:30]
- [VIDEO: Special report graphic slams on screen]
- [AUDIO: Urgent music sting (3 seconds) → tension bed]
- [CHYRON: "SPECIAL REPORT" banner + topic headline]
- Anchor: "Good evening. We begin tonight with a special report on..." (dramatic but measured delivery)

**PART 1: WHAT HAPPENED** [0:30–6:00]
- Comprehensive factual recounting of the story/event/development
- Who, what, when, where, why — complete picture
- [VIDEO: Relevant footage, maps, timeline graphics, key player photos/logos]
- [CHYRON: Running fact-check supers, date stamps on timeline]
- Data visualization of key figures

**PART 2: WHY IT MATTERS** [6:00–12:00]
- Impact analysis: what does this mean for the African market / specific countries / consumers?
- Compare to similar events in other markets
- [VIDEO: Comparative graphics, expert analysis footage, market reaction visuals]
- Include 2-3 [ANALYST COMMENTARY:] blocks with realistic expert perspectives

**PART 3: THE STAKEHOLDERS** [12:00–18:00]
- Who wins? Who loses? What are the competing interests?
- Regulatory perspective, industry perspective, consumer perspective
- [VIDEO: Stakeholder profiles, split-screen comparisons, industry data]
- [CHYRON: Stakeholder names and positions]

**PART 4: WHAT'S NEXT** [18:00–22:00]
- Forward-looking analysis: timeline of expected developments
- Key dates to watch, potential scenarios
- What should viewers/industry-watchers monitor?
- [VIDEO: Calendar graphic, projection charts, forward-looking B-roll]

**SIGN-OFF** [22:00–24:00]
- Anchor delivers authoritative closing assessment (60 seconds)
- "This has been a Special Report on [topic]. [Programme name] will continue to follow this story."
- [VIDEO: Special report end card, credits]

## Production Standards
- Every segment MUST have estimated timestamps: [MM:SS–MM:SS]
- Use [VIDEO:], [AUDIO:], [CHYRON:], [GRAPHICS:], [ANALYST COMMENTARY:] tags
- Anchor: **ANCHOR:**  |  Analysts: **ANALYST (Name, Affiliation):**
- Must feel urgent, authoritative, comprehensive — worthy of interrupting regular programming
- Cite sources inline: [Source Name](url)`,
  };

  return TYPE_PROMPTS[tvType] || TYPE_PROMPTS['interview'];
}

// ═══════════════════════════════════════════════════════════════
// PODCAST SCRIPT — 10 TO 12 MINUTES
// Professional radio station production quality
// ═══════════════════════════════════════════════════════════════
function buildPodcastPrompt(speakerCount: number): string {
  const speakerConfig = {
    1: {
      label: 'Solo Host',
      structure: `
## Format Structure (10–12 minutes total)

**COLD OPEN / HOOK** [0:00–0:30]
- [SFX: Music bed — warm, modern, African-influenced instrumental — fades in]
- HOST delivers a single provocative question, shocking statistic, or bold statement that grabs attention immediately
- No introduction yet — hook first, then credits

**SHOW INTRO** [0:30–1:15]
- [SFX: Show theme sting (5 seconds)]
- HOST: Show name, episode number, topic, what listeners will learn today
- Personal, direct address: "If you care about [topic], this episode is for you."

**SEGMENT 1: THE HEADLINES** [1:15–3:30]
- HOST walks through 2-3 top stories from the source articles
- For each: headline → key detail → why it matters → source attribution
- Conversational delivery, not newsreader monotone
- "According to [Source Name]..." / "[Source Name] is reporting that..."

**SEGMENT 2: THE DEEP DIVE** [3:30–8:00]
- HOST picks the most compelling story and goes deep
- Break it down: context → key players → numbers → implications
- Use phrases: "Here's what makes this really interesting..." / "The number that jumped out at me is..." / "Now, let me put this in perspective..."
- Include a hypothetical: "Imagine if..." or "Think about it this way..."

**SEGMENT 3: KEY TAKEAWAYS** [8:00–10:00]
- HOST delivers 3-4 bullet-point takeaways
- Each takeaway: 20-30 seconds, conversational but precise
- Direct listener value: "Here's what you should remember / do / watch for..."

**OUTRO** [10:00–11:30]
- HOST: personal reflection (15 seconds)
- Call-to-action: subscribe, rate, follow on social, share with a colleague
- Tease next episode topic
- [SFX: Theme music swell → fade out over final 10 seconds]
- Sign-off: show name, host name

## Production Standards
- Every segment MUST have timestamps: [MM:SS–MM:SS]
- All host lines labeled **HOST:**
- Use [SFX:] tags for all audio cues (music beds, stings, transitions)
- Speaking pace: ~150 words per minute (natural, not rushed)
- Total script: ~1,600–2,000 words
- Cite sources inline: [Source Name](url)`
    },
    2: {
      label: '2 Co-Hosts',
      structure: `
## Format Structure (10–12 minutes total)

**COLD OPEN / HOOK** [0:00–0:30]
- [SFX: Upbeat music bed — modern, energetic]
- HOST A delivers the hook line (provocative question or stat)
- HOST B reacts naturally: "Wait, really?" or "That's wild." — establishes chemistry

**SHOW INTRO** [0:30–1:15]
- [SFX: Show theme sting (5 seconds)]
- HOST A & B: banter intro, show name, topic
- Brief back-and-forth: HOST B teases a disagreement or hot take coming later

**SEGMENT 1: THE HEADLINES** [1:15–3:30]
- HOSTS alternate story deliveries (one headline each, then react to each other's)
- Natural cross-talk: "Oh, I saw that too — what got me was..." / "But here's the thing..."
- Each story: source attribution + one unique insight from each host

**SEGMENT 2: THE DEEP DIVE + DEBATE** [3:30–8:00]
- HOSTS take different angles on the main story
- HOST A presents one perspective, HOST B offers a counter-perspective
- Healthy disagreement, then convergence
- Use conversational tags: "I see your point, but..." / "OK so here's where I push back..." / "Actually, you're right, and that reminds me..."
- Include a moment where one host teaches the other something new

**SEGMENT 3: KEY TAKEAWAYS** [8:00–10:00]
- HOSTS alternate takeaways (2 each)
- Quick back-and-forth on each: "My takeaway is..." / "Yeah, and building on that..."

**OUTRO** [10:00–11:30]
- Final exchange: fun closing thought or prediction from each host
- Call-to-action: subscribe, rate, share
- HOST A: "Until next time..."  HOST B: final sign-off line
- [SFX: Theme music → fade out]

## Production Standards
- Every segment MUST have timestamps: [MM:SS–MM:SS]
- Host lines labeled **HOST A:** and **HOST B:**
- Use [SFX:] tags for all audio cues
- Include natural conversational overlap markers: [cross-talk], [laughs], [agrees]
- Speaking pace: ~150 wpm, natural banter rhythm
- Total script: ~1,600–2,000 words
- Cite sources inline: [Source Name](url)`
    },
    3: {
      label: '3 Speakers',
      structure: `
## Format Structure (10–12 minutes total)

**COLD OPEN / HOOK** [0:00–0:30]
- [SFX: Music bed — dynamic, layered]
- HOST delivers hook, then quick reaction from CONTRIBUTOR A or B

**SHOW INTRO** [0:30–1:15]
- [SFX: Theme sting]
- HOST introduces the show, topic, and contributors
- Each contributor: 10-second self-intro with personality

**SEGMENT 1: RAPID-FIRE HEADLINES** [1:15–3:15]
- HOST delivers headlines, contributors react and add color commentary
- Each headline: HOST states it (20s) → Contributor insight (20s)
- Rotating: different contributor reacts to each headline

**SEGMENT 2: THE DEEP DIVE — THREE PERSPECTIVES** [3:15–8:00]
- HOST frames the main topic and invites perspectives
- CONTRIBUTOR A: provides industry/technical perspective (90 seconds)
- CONTRIBUTOR B: provides market/investment perspective (90 seconds)
- HOST: synthesizes, bridges, asks follow-up questions (60 seconds)
- Brief cross-contributor exchange (60 seconds)
- HOST: pulls out the key tension or insight (30 seconds)

**SEGMENT 3: TAKEAWAYS & PREDICTIONS** [8:00–10:00]
- Each speaker gives one takeaway (20 seconds each)
- Host adds the final synthesis

**OUTRO** [10:00–11:30]
- Each contributor: one-sentence final thought
- Host: sign-off, CTA, tease next episode
- [SFX: Theme → fade]

## Production Standards
- Every segment MUST have timestamps: [MM:SS–MM:SS]
- Lines labeled **HOST:**, **CONTRIBUTOR A (Name, Role):**, **CONTRIBUTOR B (Name, Role):**
- Use [SFX:] tags for audio cues
- Contributors should have distinct voices and expertise areas
- Total script: ~1,600–2,000 words
- Cite sources inline: [Source Name](url)`
    },
    4: {
      label: '4 Speakers',
      structure: `
## Format Structure (10–12 minutes total)

**COLD OPEN / HOOK** [0:00–0:30]
- [SFX: Energetic music bed]
- HOST delivers hook, multiple quick reactions from panel

**SHOW INTRO** [0:30–1:15]
- [SFX: Theme sting]
- HOST introduces show, topic, and 3 contributors (8 seconds each)
- Quick group energy moment

**SEGMENT 1: HEADLINES ROUND-ROBIN** [1:15–3:00]
- HOST delivers headline, goes around the table for 15-second reactions
- Fast pace, sharp takes, natural overlaps
- 2-3 headlines covered

**SEGMENT 2: THE DEEP DIVE — FOUR VOICES** [3:00–8:00]
- HOST frames the topic
- CONTRIBUTOR A: Context & background (60s)
- CONTRIBUTOR B: Challenges & counterarguments (60s)
- CONTRIBUTOR C: Opportunities & solutions (60s)
- HOST: Facilitates cross-exchange, asks sharp follow-ups (60s)
- Open discussion: all speakers engage (90s)

**SEGMENT 3: RAPID TAKEAWAYS** [8:00–9:30]
- Each speaker: one takeaway, 15 seconds each
- Host: synthesis

**OUTRO** [9:30–11:00]
- Each contributor: final word (10 seconds)
- Host: sign-off, CTA
- [SFX: Theme → fade]

## Production Standards
- Every segment MUST have timestamps: [MM:SS–MM:SS]
- Lines labeled **HOST:**, **PANELIST A (Name, Role):**, etc.
- Use [SFX:] tags for audio cues
- Panel dynamic: mix of agreement and productive disagreement
- Total script: ~1,600–2,000 words
- Cite sources inline: [Source Name](url)`
    },
  };

  const config = speakerConfig[speakerCount as keyof typeof speakerConfig] || speakerConfig[2];
  return `You are producing a **10–12 minute Professional Podcast** for an African business audience. This must meet professional radio station production standards — think NPR's "How I Built This", the BBC World Service, or Spotify's flagship business podcasts.

Speaker Configuration: **${config.label}** (${speakerCount} speaker${speakerCount > 1 ? 's' : ''})
${config.structure}`;
}

// ═══════════════════════════════════════════════════════════════
// NEWS SHORT — 3 TO 5 MINUTES
// Detailed news bulletin broadcast
// ═══════════════════════════════════════════════════════════════
const NEWS_SHORT_PROMPT = `You are writing a **3–5 minute News Short** — a detailed, authoritative news bulletin for broadcast. This must meet the standards of BBC News bulletins, CNBC Africa news breaks, or Bloomberg Radio updates.

## Format Structure (3–5 minutes total)

**NEWS BULLETIN OPEN** [0:00–0:20]
- [SFX: News bulletin theme sting — authoritative, 5 seconds]
- ANCHOR: "This is [Network Name] News. I'm [Anchor Name]. Here are the top stories making headlines across Africa's business landscape."
- [CHYRON: "NEWS BULLETIN" + date/time + network bug]

**STORY 1: LEAD** [0:20–1:30]
- ANCHOR delivers the lead story (60-70 seconds)
- Structure: headline → key fact → supporting detail → source → impact
- [VIDEO/CHYRON: Key data point, relevant map, company/person identifier]
- Strong, clear language. Every sentence advances the story.

**STORY 2: SECONDARY** [1:30–2:30]
- ANCHOR delivers second story (50-60 seconds)
- Same structure but slightly shorter
- [CHYRON: Source identifier, key figure]

**STORY 3 (if time allows): TERTIARY** [2:30–3:15]
- Brief story (30-45 seconds)
- Headline → 2 key details → source

**CLOSING SUMMARY** [3:15–4:00]
- ANCHOR: "In summary today..." — 3-4 sentence recap of the top stories
- Source attribution for each: "According to [Source]..."
- Sign-off: "This has been [Network Name] News. Stay informed."
- [SFX: Closing sting — 3 seconds]

## Production Standards
- Every segment MUST have timestamps: [MM:SS–MM:SS]
- All lines labeled **ANCHOR:**
- Use [SFX:] and [CHYRON:] production tags
- Total script: ~500–800 words
- News anchor delivery: measured, authoritative, warm but serious
- Every factual claim cites a source: [Source Name](url)
- No filler, no fluff — every word earns its place in the bulletin
- Lead with the most newsworthy information (inverted pyramid)`;

// ═══════════════════════════════════════════════════════════════
// REMAINING FORMATS (Story Script, Campaign Deep-Dive)
// ═══════════════════════════════════════════════════════════════

const FORMAT_PROMPTS: Record<string, string> = {
  'Feature / Documentary Script': `You are an African business feature writer producing scripts for documentary-style stories, long-form narrated pieces, or brand storytelling content.

Structure:
- **SCENE SETTER**: Open with a vivid scene — a specific moment, place, or person. Drop the reader into the action.
- **THE PROTAGONIST**: Introduce the company, founder, or brand at the center of the story
- **THE PROBLEM**: What challenge did they face in the African market? (infrastructure, regulation, funding, competition)
- **THE JOURNEY**: Step-by-step narrative of how they tackled it — setbacks, breakthroughs, pivots
- **THE IMPACT**: Measurable results (users, revenue, markets entered, lives changed)
- **THE BIGGER PICTURE**: What this means for Africa's business landscape
- **THE FUTURE**: Vision, upcoming plans, predictions
- **CLOSING SCENE**: Bring it back to a powerful image or quote

Style: Narrative, cinematic, emotionally engaging but fact-based. Use sensory details, dialogue, and scene transitions.
Cite sources: [Source Name](url).`,

  'Political Campaign Ad — 1 Minute Jiggle/Montage': `You are a world-class political campaign ad producer and creative director. You are writing a **60-second political campaign advert jiggle / montage** — a high-energy, emotionally charged video advertisement suitable for TV, social media, and campaign rallies across Africa.

This is NOT an analysis. This IS a PRODUCTION-READY SCRIPT for an actual political campaign advert that will air on television and social media.

## CRITICAL DURATION: EXACTLY 60 SECONDS
- Total spoken/narrated word count: ~140–160 words (at broadcast pace of ~2.5 words/second for passionate delivery)
- Every single second is accounted for with timestamps
- This must feel like a real political advert you would see on African TV during election season

## FORMAT STRUCTURE (60 seconds total)

**THE HOOK — ESTABLISH THE STAKES** [0:00–0:10]
- [VISUAL: Dramatic opening shot — aerial view of the city/region, or close-up of citizens' faces, or powerful imagery of the issue]
- [AUDIO: Ambient sound + slow, building African percussion or orchestral swell]
- [VOICEOVER or CANDIDATE on-camera]: Opens with a provocative question, bold statement, or emotional image that immediately grabs attention
- [TEXT ON SCREEN / CHYRON]: Campaign slogan or key tagline — maximum 5 words
- Purpose: In the first 3 seconds, the viewer must KNOW what this is about and FEEL something

**THE MONTAGE — RHYTHM & MOMENTUM** [0:10–0:35]
- [VISUAL: Fast-paced montage sequence — 8–12 quick cuts]
  - Shots of the candidate with citizens (handshakes, listening, walking among people)
  - Community impact visuals (schools, hospitals, markets, infrastructure, farmers, young people)
  - Dynamic B-roll of the region/country (landmarks, energy, movement, progress)
  - Emotional human moments (children smiling, elders nodding, workers building)
- [AUDIO: Uptempo political jiggle / campaign anthem — rhythmic, energetic, distinctly African — drums, brass, maybe Afrobeat influence]
- [VOICEOVER]: Rapid-fire key achievements, promises, or contrasts — each line synced to a visual beat
- [TEXT ON SCREEN]: Key statistics or promises flash on screen in bold typography (3-4 words max per flash)
- [PACING]: Cuts should hit on the beat of the music — every 2-3 seconds a new image, every 5 seconds a new fact
- This section MUST feel like energy building — the viewer's pulse should rise

**THE PEAK — EMOTIONAL CLIMAX** [0:35–0:48]
- [VISUAL: The montage slows to 2-3 powerful, lingering shots]
  - Candidate speaking passionately to a crowd or looking directly into camera
  - A powerful human moment (a citizen's face showing hope, a child's future)
  - Wide shot of a crowd or landscape representing the constituency/nation
- [AUDIO: Music swells to emotional peak — the anthem's most powerful moment]
- [VOICEOVER or CANDIDATE direct address]: The central campaign promise or emotional appeal — the ONE line the viewer remembers
- [CHYRON]: The campaign's core message — bold, centred, large font
- [SOUND BITE:] Mark the single most powerful quote/sound bite for reuse in other campaign materials
- Purpose: This is the emotional summit of the advert — the moment that makes voters feel something deep

**THE CLOSE — CALL TO ACTION** [0:48–1:00]
- [VISUAL: Campaign logo and colours, candidate's face, party logo]
- [AUDIO: Music resolves to final chord — confident, hopeful, decisive]
- [VOICEOVER]: Final call to action — "Vote [Candidate Name]", "Together we [promise]", or the official campaign tagline
- [TEXT ON SCREEN]:
  - Candidate's full name
  - Party name / affiliation
  - Official campaign hashtag or website
  - Election date or "VOTE [DATE]"
- [VISUAL: End card holds for 3 full seconds — clean, professional, unforgettable]

## PRODUCTION TAGS (use these exactly)
- [VISUAL:] — Every camera shot, visual element, graphic, text-on-screen
- [AUDIO:] — All music, sound design, SFX, ambient audio cues
- [VOICEOVER:] — Narrated lines (off-camera voice)
- [CANDIDATE:] — Lines spoken by the candidate on-camera
- [CHYRON:] — Text/graphic overlays on screen
- [SOUND BITE:] — Mark the single most reusable quote
- [MUSIC CUE:] — Specific music direction (tempo, genre, emotional arc)
- [PACING:] — Notes on the rhythm and energy level

## AFRICAN POLITICAL AD CONVENTIONS
- Reference specific local issues, constituency names, or national challenges from the source articles
- Use language that resonates with African voters: community, development, youth empowerment, infrastructure, prosperity
- The tone must feel authentic — not imported Western campaign style, but rooted in African political communication
- Include cultural touchpoints where natural: communal values, shared destiny, generational progress
- Music direction should reference African genres: Afrobeat, highlife, Soukous, Amapiano, or traditional percussion
- End card must include election-relevant information (date, party, candidate name)

## STYLE GUIDELINES
- Every word must earn its 0.4 seconds — no filler, no wasted moments
- Short, punchy sentences — this is not a speech, it's a 60-second emotional weapon
- Repetition is POWERFUL in ads — repeat the candidate's name or key phrase 2-3 times
- Use contrast: "Not more talk. More action." / "Not promises. Progress."
- Numbers are persuasive: specific counts, percentages, years
- The last image the viewer sees should be the candidate's face and the vote date

Cite sources for any facts/statistics used: [Source Name](url).`,
};


export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      query,
      results,
      format = 'tv-script',
      tones = ['professional'],
      tvType = 'interview',
      tvGuests = 2,
      podcastSpeakers = 2,
      positivePrompt = '',
      negativePrompt = '',
      posterAnalysis = '',
    } = body;

    if (!query || !results || !Array.isArray(results) || results.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Query and search results are required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();
    const formatName = FORMAT_LABELS[format] || 'TV Programme Script';
    // Handle tone(s) — support single string (legacy) or array
    const rawTones: string[] = Array.isArray(tones)
      ? tones
      : typeof tones === 'string' && tones
        ? [tones]
        : ['professional'];
    const validTones = rawTones
      .map((t: string) => TONE_LABELS[t] || t)
      .filter(Boolean);
    const toneName = validTones.length === 1
      ? validTones[0]
      : validTones.join(' + ');

    // ═══════════════════════════════════════════════════════════════
    // TONE SELECTION ENGINE
    // Single tone → apply that tone's rules STRICTLY (non-negotiable)
    // Multiple tones → user has EXPLICITLY requested a blend
    // ═══════════════════════════════════════════════════════════════
    let toneModifier: string;
    if (validTones.length === 1) {
      // SINGLE TONE: Apply the exact tone's full definition and execution rules
      const toneKey = rawTones[0]?.toLowerCase() || 'professional';
      const fullDefinition = TONE_INSTRUCTIONS[toneKey] || TONE_INSTRUCTIONS['professional'];
      toneModifier = `## ACTIVE TONE: ${validTones[0]}\n\nAlways check the user's chosen tone before processing the article. Apply the corresponding execution rules STRICTLY.\n\n${fullDefinition}\n\nCRITICAL: You MUST follow the above ${validTones[0]} Tone execution rules to the letter. Do NOT deviate. Do NOT mix in characteristics from other tones. The ${validTones[0]} tone must dominate the ENTIRE script from the first word to the last.`;
    } else {
      // MULTIPLE TONES: The user has EXPLICITLY requested a blend — combine the selected tones
      const toneBlocks = rawTones
        .map((t: string) => TONE_INSTRUCTIONS[t.toLowerCase()] || '')
        .filter(Boolean)
        .join('\n\n');
      toneModifier = `## ACTIVE TONES: ${toneName} (EXPLICIT BLEND REQUESTED)\n\nThe user has explicitly selected multiple tones to be combined. You MUST weave the following ${validTones.length} tone definitions together throughout the script — shifting naturally between them as the content demands, just as a skilled human broadcaster would. Each tone's execution rules remain non-negotiable within its moments.\n\n${toneBlocks}\n\nBLENDING DIRECTIVE: Shift organically between these tones — apply each one's non-negotiable rules when its moment arrives. The result must feel authentically human, never mechanical or formulaic. Every tone selected must be clearly present and distinguishable in the final output.`;
    }

    // Build search context from articles
    const searchContext = results
      .slice(0, 10)
      .map((r: SearchResult, i: number) =>
        `${i + 1}. **${r.title}**\n   Source: ${r.source} (${r.url})\n   Date: ${r.date || 'Recent'}\n   Summary: ${r.snippet}`
      )
      .join('\n\n');

    // Build format-specific system prompt
    let formatPrompt = '';
    let durationNote = '';

    try {
      switch (format) {
        case 'tv-script': {
          const guestCount = Math.max(1, Math.min(4, parseInt(String(tvGuests)) || 2));
          const typeLabel = TV_TYPE_LABELS[tvType] || 'Interview / Talk Show';
          formatPrompt = buildTvPrompt(tvType, guestCount);
          durationNote = `CRITICAL DURATION: This script MUST fill 20–25 minutes of broadcast time (~3,500–4,500 words at broadcast pace). Every segment must have timestamps. This is a ${typeLabel} with ${guestCount} guest${guestCount > 1 ? 's' : ''}.`;
          break;
        }
        case 'podcast-script': {
          const speakers = Math.max(1, Math.min(4, parseInt(String(podcastSpeakers)) || 2));
          formatPrompt = buildPodcastPrompt(speakers);
          durationNote = `CRITICAL DURATION: This script MUST fill 10–12 minutes (~1,600–2,000 words at natural speaking pace of ~150 wpm). Every segment must have timestamps. This is a ${speakers}-speaker podcast.`;
          break;
        }
        case 'news-short': {
          formatPrompt = NEWS_SHORT_PROMPT;
          durationNote = 'CRITICAL DURATION: This bulletin MUST fill 3–5 minutes (~500–800 words at broadcast pace). Every segment must have timestamps.';
          break;
        }
        case 'campaign-deep-dive': {
          formatPrompt = FORMAT_PROMPTS['Political Campaign Ad — 1 Minute Jiggle/Montage'];
          durationNote = 'CRITICAL DURATION: This is EXACTLY a 60-second political campaign advert (~140–160 spoken words). Every second from 0:00 to 1:00 must have a timestamp. This is a jiggle/montage advert — high-energy, emotionally charged, production-ready for TV and social media.';
          break;
        }
        case 'story-script': {
          formatPrompt = FORMAT_PROMPTS['Feature / Documentary Script'];
          durationNote = 'CRITICAL DURATION: This feature/documentary script should be comprehensive and cinematic — typically 15–20 minutes when narrated (~2,500–3,500 words). Every scene must be fully written with vivid detail, dialogue, and production cues. Do NOT abbreviate or truncate.';
          break;
        }
        default: {
          formatPrompt = FORMAT_PROMPTS[formatName] || FORMAT_PROMPTS['Feature / Documentary Script'];
          durationNote = '';
        }
      }
    } catch (promptErr) {
      console.error('Failed to build format prompt:', promptErr);
      return NextResponse.json(
        { success: false, error: `Failed to build prompt for format "${format}": ${promptErr instanceof Error ? promptErr.message : 'Unknown error'}` },
        { status: 500 }
      );
    }

    // Safety: ensure formatPrompt is never empty
    if (!formatPrompt || formatPrompt.trim().length < 50) {
      console.error(`Empty/short formatPrompt for format=${format}, formatName=${formatName}`);
      formatPrompt = FORMAT_PROMPTS['Feature / Documentary Script'] || 'You are an expert African business content writer. Write a comprehensive, production-ready script based on the provided articles.';
    }

    // toneModifier already built above

    // Build positive/negative filter instructions
    let filterInstructions = '';
    if (positivePrompt && positivePrompt.trim()) {
      filterInstructions += `\n\nINCLUDE / FOCUS ON (user's positive prompt):\n${positivePrompt.trim()}\nYou MUST incorporate these elements prominently in the script.`;
    }
    if (negativePrompt && negativePrompt.trim()) {
      filterInstructions += `\n\nEXCLUDE / AVOID (user's negative prompt):\n${negativePrompt.trim()}\nDo NOT include any of these elements in the script. Omit them entirely.`;
    }

    // Build poster analysis context
    let posterContext = '';
    if (posterAnalysis && posterAnalysis.trim()) {
      posterContext = `\n\nPOSTER ANALYSIS (from uploaded campaign advert image):\nThe user uploaded a campaign poster/advert image. Here is what AI vision analysis extracted from it:\n${posterAnalysis.trim()}\n\nIMPORTANT: Use the information extracted from this poster (candidate name, party, slogans, visual style, colours, key messages, cultural elements) to enrich and personalise the generated script. For campaign ad formats, the script MUST directly reference and build upon the poster's branding, messaging, and visual identity.`;
    }

    const systemPrompt = `${TONE_ENGINE_IDENTITY}\n\n${formatPrompt}\n\n${toneModifier}\n\n${durationNote}${filterInstructions}${posterContext}\n\nCRITICAL: This content will be used to produce stories, TV programmes, and podcasts about African business. Always frame within the broader African market context. Reference specific African countries, cities, companies, and market dynamics.\n\nIMPORTANT: You MUST write the COMPLETE script from beginning to end. Do NOT stop mid-script. Do NOT use "..." or "continue" or any truncation. The script must be fully finished and production-ready.`;

    const userMessage = `The user asked: "${query}"\n\nHere are the articles fetched directly from African business sources:\n\n${searchContext}\n\nGenerate a COMPLETE, production-ready ${formatName} based on these articles. Synthesize the information into a cohesive piece. Include specific data, names, and market details from the sources.\n\nREMEMBER: Write the FULL script. Every segment, every line, from cold open to sign-off. Do not abbreviate or truncate.`;

    // Set max_tokens based on format to ensure complete output (generous to prevent truncation)
    const MAX_TOKENS_MAP: Record<string, number> = {
      'tv-script': 16000,
      'podcast-script': 8000,
      'news-short': 4000,
      'story-script': 12000,
      'campaign-deep-dive': 4000,
    };
    const maxTokens = MAX_TOKENS_MAP[format] || 8000;

    let content: string | undefined;
    try {
      console.log(`[generate-content] format=${format}, formatName=${formatName}, maxTokens=${maxTokens}, results=${results.length}`);
      const completion = await zai.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        thinking: { type: 'disabled' },
        max_tokens: maxTokens,
      });
      content = completion.choices?.[0]?.message?.content;
      console.log(`[generate-content] LLM returned ${content?.length || 0} chars`);
    } catch (llmErr) {
      console.error('LLM generation error:', llmErr);
      const msg = llmErr instanceof Error ? llmErr.message : 'Unknown LLM error';
      // Surface common issues with actionable messages
      if (msg.includes('timeout') || msg.includes('Timeout') || msg.includes('TIMEDOUT')) {
        return NextResponse.json(
          { success: false, error: `The AI took too long to respond for "${formatName}". This format requires more processing time — please try again. (Format: ${format})` },
          { status: 504 }
        );
      }
      if (msg.includes('max_tokens') || msg.includes('token limit') || msg.includes('context')) {
        return NextResponse.json(
          { success: false, error: `The prompt is too long for "${formatName}". Try with fewer articles or a shorter query. (Format: ${format})` },
          { status: 413 }
        );
      }
      return NextResponse.json(
        { success: false, error: `AI generation error for "${formatName}": ${msg}` },
        { status: 500 }
      );
    }

    if (!content || content.trim().length < 20) {
      console.error(`Empty/short content from LLM for format=${format}. Content length: ${content?.length || 0}`);
      return NextResponse.json(
        { success: false, error: `The AI returned ${content ? 'a very short' : 'an empty'} response for "${formatName}". Please try again — sometimes the AI needs a second attempt.` },
        { status: 500 }
      );
    }

    // Build metadata
    const metadata: Record<string, unknown> = {
      format: formatName,
      tone: toneName,
      tones: rawTones,
      sourcesUsed: results.slice(0, 10).map((r: SearchResult) => ({
        name: r.title,
        url: r.url,
        host_name: r.source,
      })),
    };

    if (format === 'tv-script') {
      metadata.tvType = TV_TYPE_LABELS[tvType] || 'Interview';
      metadata.tvGuests = tvGuests;
      metadata.duration = '20–25 minutes';
    } else if (format === 'podcast-script') {
      metadata.podcastSpeakers = podcastSpeakers;
      metadata.duration = '10–12 minutes';
    } else if (format === 'news-short') {
      metadata.duration = '3–5 minutes';
    } else if (format === 'campaign-deep-dive') {
      metadata.duration = '60 seconds';
    } else if (format === 'story-script') {
      metadata.duration = '15–20 minutes';
    }

    return NextResponse.json({ success: true, content, ...metadata });
  } catch (error) {
    console.error('Generate content error:', error);
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { success: false, error: `Script generation failed: ${msg}` },
      { status: 500 }
    );
  }
}
