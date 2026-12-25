/**
 * ─────────────────────────────────────────────────────────────
 *  BIRTHDAY MASTERPIECE — PERSONALISE EVERYTHING FROM THIS FILE
 * ─────────────────────────────────────────────────────────────
 *  Every name, date, photo, note and line on the site lives here.
 *  Replace the placeholder details marked "TODO" with the real ones.
 *
 *  Reusable by anyone: the notes & letter are written in a universal,
 *  gender-neutral second person — just change name, date and photos.
 *
 *  Copy style used across the site:
 *  · instructions / controls → English
 *  · headings → Hinglish
 *  · context, notes & feelings → aesthetic Gen-Z Hinglish with English words
 */

export type PolaroidArt = 'moon' | 'ferris' | 'cups' | 'hearts' | 'sunset' | 'stars'

/** One voice note: player + hidden context/transcript bubble. */
export interface VoiceNoteItem {
  /** small English tag above the title */
  tag: string
  /** Hinglish heading for this note */
  title: string
  /** Hidden by default — revealed only when "Context" is tapped */
  context: string
  /** Audio file in `public/audio/` (mp3/wav). `null` disables the player. */
  url: string | null
  /** Read-along text shown inside the speech bubble once Context is opened */
  transcript: string
}

export interface PhotoMemory {
  /** Put files in `public/photos/` then use e.g. '/photos/us-1.jpg'. Leave null for original canvas art. */
  src: string | null
  caption: string
  note: string
  art: PolaroidArt
  accent: string
}

export const birthday = {
  /** TODO: their name — used in the hero heading, envelope, voice note, finale & ending */
  name: 'Aarohi',
  /** TODO: age they are turning — set null to hide the "20th birthday" pill */
  age: 20 as number | null,
  /** TODO: your name — signature on the letter, lantern notes, finale & ending */
  sender: 'YOUR NAME',
  senderInitial: 'Y',
  /** TODO: the day you two became close (YYYY-MM-DD) — powers the days-together pill. Use 'lifetime' to show "lifetime together", or null to hide it. */
  since: '2024-06-15' as string | null,

  /** Text on the paper bunting (letters only, spaces are fine) */
  buntingText: 'HAPPY BIRTHDAY',

  /** Loading screen copy (shown for ~5–6 seconds on first open) */
  loader: {
    /** Hinglish script heading */
    title: 'thoda sa intezaar...',
    /** Small English label */
    label: 'Loading a little magic',
    /** Context lines that cross-fade while loading */
    lines: [
      'Stars ko jagaa rahe hain...',
      'Thodi si midnight magic mix ho rahi hai...',
      'Almost there — sab kuch tumhare liye ready ho raha hai ✨',
    ],
  },

  /** Landing / intro screen copy */
  intro: {
    label: 'Ek midnight surprise',
    titleTop: 'Something special today...',
    titleScript: 'sirf tumhare liye',
    subtitle: 'Lights off, headphones on — ek chhoti si midnight duniya tumhara wait kar rahi hai.',
    cta: 'Open Your Surprise',
    hint: 'Best experienced with sound on 🎧',
  },

  /** Hero screen copy */
  hero: {
    eyebrow: 'Ek midnight wish',
    line: 'Aaj ka din duniya ke sabse khaas insaan ka hai — and the universe knows it.',
    sub: 'Sit back, make a wish — baaki celebration hum sambhaal lenge.',
    foreverLabel: 'lifetime together',
  },

  /** Candle-blowing chapter controls (instructions: English) */
  wish: {
    bubble: 'Whisper it to the stars',
    grantedTitle: 'Wish ho gayi ✨',
    grantedSub: 'Dekho na, aasman bhi tumhare liye celebrate kar raha hai...',
    micOn: 'Turn on mic & blow',
    micOff: 'Turn mic off',
    micBusy: 'Waiting for mic permission...',
    micIntro: 'Allow mic — ek chhota tutorial batayega kaise blow karna hai 🌬️',
    micSkip: 'No mic? Use press & hold instead',
    micLive: 'Mic is on ✨',
    micWaiting: 'Blow steadily towards the mic 🌬️',
    micBlowing: "That's it — keep blowing! 💨",
    micTutorialTitle: 'Ab mic ki taraf blow karo 🌬️',
    micTutorialBody:
      'Hold your phone close and blow softly towards the mic — the candles will blow out in a moment.',
    micTutorialGotIt: "Got it, let's blow",
    hold: 'Press & hold to blow out the candles',
    holdHint: 'Hold it down for a moment — candles will blow out ✨',
    micRetry: 'Try mic instead',
    micInsecure:
      'Mic needs a secure link (https) — the browser blocks the mic on plain HTTP. Open the site on https or just use this hold button 😊',
    next: 'Start the celebration',
  },

  /** Balloon-popping tutorial pop-up (chapter 03) */
  celebrate: {
    tutorialTitle: 'Balloons pe tap karke pop karo 🎈',
    tutorialBody: 'Just tap each balloon to pop it — pop all 8 to unlock the next chapter ✨',
    tutorialGotIt: 'Got it!',
  },

  /** Photo-memories tutorial pop-up (chapter 04) */
  memories: {
    tutorialTitle: 'Tap a photo 📸',
    tutorialBody: 'Every photo hides a little note behind it — tap any photo to read it ✨',
    tutorialGotIt: 'Got it!',
  },

  /** Chapter headings (Hinglish titles, English instructions) */
  chapters: {
    wish: { title: 'Ek wish maango', sub: 'Close your eyes, make a wish — then blow out the candles.' },
    celebrate: {
      title: 'Chalo celebrate karein',
      sub: 'All these balloons are floating just for you — pop every single one! 🎈',
    },
    memories: { title: 'Kuch pyaari yaadein', sub: 'Tap any polaroid — every photo hides a little story behind it.' },
    voicenote: {
      title: 'Do chhoti si voice notes',
      sub: 'Tap play to listen — or open Context to read along. Both stay hidden until you tap.',
    },
    lanterns: { title: 'Aasman me wishes', sub: 'Tap a glowing lantern — each one hides a little note ✨' },
    letter: { title: 'Ek chitthi', sub: 'Break the wax seal — everything I wanted to say is inside.' },
  },

  /** Voice notes chapter (chapter 08, just before the ending) — 2 notes + hidden context bubbles */
  voiceNote: {
    /**
     * TODO: apni 2 recordings `public/audio/` me daalo (mp3 ya wav) aur `items[i].url` update karo.
     * Abhi dono generated placeholder voice notes hain — real recordings se replace kar dena.
     */
    intro:
      'Do chhoti si baatein, sirf tumhare liye. Headphones laga ke, jab aas-paas koi na ho — tab play karna. 🎧',
    items: [
      {
        tag: 'Voice note 01',
        title: 'Jo roz kehna mushkil hota hai',
        url: '/audio/voice-note-1.wav' as string | null,
        context:
          'Yeh note ek aisi raat me record kiya tha jab koi occasion nahi tha — bas yeh yaad dilana tha ki tumhari presence kitni special hai. Jab aas-paas koi na ho aur headphones lage ho, tab play karna.',
        transcript:
          "Hey... ek simple si baat hai, jo shayad roz kehna mushkil hota hai. Tumhari presence se din thoda aur halka lagta hai, aur jab tumhari smile dikhti hai — I mean, sach me — sab kuch thoda better lagne lagta hai. So, just wanted you to know: you matter, a lot. Aur aaj ke din, bas yeh sun ke ek baar smile kar dena.",
      },
      {
        tag: 'Voice note 02',
        title: 'Aage ke liye ek chhoti si dua',
        url: '/audio/voice-note-2.wav' as string | null,
        context:
          'Yeh note future ke liye hai — un dino ke liye jab sab kuch thoda heavy ya confusing lage. Jab tumhe ek chhote se reminder ki zaroorat ho, tab sunna.',
        transcript:
          'Aur yeh doosri note... thoda aage ki baaton ke liye. Life me kabhi kabhi sab kuch thoda heavy lagta hai, aur tab hum khud ko sabse zyada underestimate kar lete hain. So, yeh bas ek reminder hai: tum usse zyada capable ho jitna tumhe lagta hai. Jo bhi tum is saal try karo — naya start, naya goal, kuch bhi — I genuinely hope ki woh tumhare liye kaam kare. Aur agar kabhi thoda slow lage, toh ek baar yeh note wapas sun lena. Main yahin hoon. Always.',
      },
    ] as VoiceNoteItem[],
    /** Context button labels — the bubble stays hidden until tapped */
    contextLabel: 'Context',
    hideContextLabel: 'Hide',
    /** Spoken label for the toggle once the bubble is open */
    hideContextAriaLabel: 'Hide context',
    contextHeading: 'Context',
    /** Shown inside the revealed speech bubble above the transcript */
    bubbleLabel: 'Poori baat, likhit me 👇',
    play: 'Play voice note',
    pause: 'Pause voice note',
    seekLabel: 'Seek voice note',
    playingLabel: 'Now playing',
    readyLabel: 'Tap to listen',
    error: "Couldn't play this voice note — try again in a moment.",
    /** Button at the bottom of this chapter → ending page */
    next: 'One last page',
  },

  /** Lantern chapter controls (instructions: English) */
  lanterns: {
    inputPlaceholder: 'Write your wish...',
    send: 'Send it up',
    hint: 'Open every lantern to read its note, then send up a wish of your own ✨',
    tapHint: 'Tap a lantern to read its note',
    inputLabel: 'Write your wish',
    tutorialTitle: 'Glowing lantern pe tap karo 🏮',
    tutorialBody:
      'Each lantern hides a little note inside — tap to read it, and send up a wish of your own ✨',
    tutorialGotIt: 'Got it!',
  },

  /** The letter inside the wax-sealed envelope. Each item is one paragraph. */
  letter: {
    /** `{name}` is replaced with `birthday.name` automatically */
    salutation: 'Hey {name},',
    paragraphs: [
      'Happy Birthday! Aaj ka din mere liye sirf ek date nahi hai — yeh woh din hai jab meri duniya ka sabse favourite insaan is duniya me aaya tha. And honestly, life has felt a little brighter ever since.',
      'Tumse judi har chhoti si baat — late-night talks, random jokes, woh bina matlab ki baatein, aur chhoti si naraazgi ke baad wapas normal ho jaana — sab kuch mere liye sabse precious hai.',
      'Main chahta hoon ki is saal tumhare har sapne poore hon, tumhari smile kabhi fade na ho, aur tum dil khol ke haso. You deserve every good thing coming your way — and then some.',
      'Aur haan, aaj ek wish zaroor maangna. Main hamesha tumhare saath hoon — har din, har pal, no matter what.',
    ],
    closing: 'Always,',
    signature: 'YOUR NAME',
    ps: 'P.S. Yeh website sirf tumhare liye banayi hai — literally sirf tumhare liye. 😉',
  },

  /** 6 short notes that appear when a sky lantern is clicked */
  lanternNotes: [
    'Tumhari hansi — meri absolute favourite jagah.',
    'Tumhari energy — honestly, contagious hai.',
    'Tum jahan bhi ho, wahan thodi si extra roshni rehti hai.',
    'Tumse baat karke hamesha halka sa feel hota hai — in the best way.',
    'Tumhari woh smile... instant mood-lifter, every single time.',
    'Aur sabse zyada... tumhari aadat, mera comfort zone. Always.',
  ],

  /** 6 polaroid cards. Use your own photos via `src` or keep the original canvas art. */
  photos: [
    {
      src: null,
      caption: 'Pehli mulaqat',
      note: 'Jab se tum mile, sab kuch thoda aur better lagne laga — in the best way possible.',
      art: 'moon',
      accent: '#f7b9c8',
    },
    {
      src: null,
      caption: 'Late-night baatein',
      note: 'Woh 2 baje ki baatein... ek alag hi duniya thi.',
      art: 'cups',
      accent: '#f2c98f',
    },
    {
      src: null,
      caption: 'Chhoti adventures',
      note: 'Tumhare saath raaste bhi manzil lagte hain — every detour worth it.',
      art: 'ferris',
      accent: '#f0a37b',
    },
    {
      src: null,
      caption: 'Woh endless hansi',
      note: 'Tumhari hasi ka koi replacement nahi — seriously, none.',
      art: 'hearts',
      accent: '#f58fb4',
    },
    {
      src: null,
      caption: 'Golden shaamein',
      note: 'Suraj dhal jata tha, par tumhara glow kabhi dull nahi hua.',
      art: 'sunset',
      accent: '#f6b07a',
    },
    {
      src: null,
      caption: 'Hum, hamesha',
      note: 'Tumhara har version mera favourite hai — no exceptions.',
      art: 'stars',
      accent: '#b8a1ff',
    },
  ] as PhotoMemory[],

  /** Finale */
  finale: {
    eyebrow: 'Aur yeh din sirf tumhara hai',
    titleTop: 'Happy Birthday,',
    quote: 'Yeh saal tumhari smile se bhi zyada beautiful ho.',
    footer: 'Poora dil laga ke banaya hai — only for you.',
    continue: 'One last thing',
  },

  /** Simple, warm closing page after the voice notes — replay + extra fireworks live here */
  ending: {
    eyebrow: 'Ek aakhri chhoti si baat',
    titleTop: 'Enjoy your day,',
    line: 'Aaj ka din poora tumhara hai — khao, haso, ghoomo, aur bas apna best time banao. No filters, no overthinking.',
    note: "Duniya thodi aur bright ho jaaye tumhare liye — that's all I wish for you. ✨",
    signoff: 'Always,',
    replay: 'Replay it',
    moreFireworks: 'More fireworks',
    back: 'Back to voice notes',
  },

  /**
   * Optional: path/URL to your own song (e.g. '/music/our-song.mp3' — put it in `public/music/`).
   * When null, an original Web-Audio music-box melody plays instead.
   */
  songUrl: null as string | null,
}

export const PHASES = [
  'hero',
  'wish',
  'celebrate',
  'memories',
  'lanterns',
  'letter',
  'finale',
  'voicenote',
  'ending',
] as const
export type Phase = (typeof PHASES)[number]

/** 8 balloons float in the Celebrate scene — keep in sync with the 3D layout. */
export const TOTAL_BALLOONS = 8

export const CHAPTER_META: Record<Phase, { short: string; index: string }> = {
  hero: { short: 'Shuruaat', index: '01' },
  wish: { short: 'Wish', index: '02' },
  celebrate: { short: 'Celebration', index: '03' },
  memories: { short: 'Yaadein', index: '04' },
  lanterns: { short: 'Aasmani wishes', index: '05' },
  letter: { short: 'Chitthi', index: '06' },
  finale: { short: 'Hamesha', index: '07' },
  voicenote: { short: 'Voice notes', index: '08' },
  ending: { short: 'Aakhri panna', index: '09' },
}
