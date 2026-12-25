# A Midnight Birthday Wish ✨
Live Demo - https://midnight-birthday-project.vercel.app

Ek cinematic, single-page birthday website — 9 chapters, 3D scenes, loading curtain, original music-box tune aur Hinglish copy ke saath.

Ye ek **clean, config-driven template** hai: saara demo content placeholder hai (recipient `Aarohi`, sender `YOUR NAME`, 6 original SVG polaroids, generated placeholder voice notes). Naam, date, photos, voice notes, letter, notes — sab `src/config.ts` + `public/` se control hota hai, kisi ke liye bhi reuse karo.

> **Public repo note:** ye repo clean template ke liye ready hai. Real photos, voice notes ya personal letter add karne se pehle repo **private** karo (ya sirf private deployment use karo) — public repo me daala content sabko dikhta hai.

## Experience

0. **Loading curtain** — glowing ring, twinkling stars aur cross-fading lines (~5–6 sec, thoda cinematic pause), phir curtain lift hoke landing reveal hota hai
1. **Hero** — 3D glossy heart + greeting, age & days-together pills
2. **Wish** — 3D drip cake, 5 candles; hold-to-blow progress ring ya real mic se phoonk (live level meter ke saath)
3. **Celebrate** — 8 clickable 3D balloons, counter, confetti
4. **Memories** — 6 polaroids (photo ya original SVG art), lightbox
5. **Lanterns** — 6 clickable lanterns with hidden notes + apni wish likh kar aasman me bhejo
6. **Letter** — wax-sealed envelope → full-screen paper letter (Esc ya "Envelope" se wapas)
7. **Finale** — fireworks, greeting aur sirf ek CTA: "One last thing" (→ voice notes)
8. **Voice notes** — ending se just pehle 2 playable voice notes; har note ke side me **Context** button, tap karne par hi hidden context + speech-bubble transcript khulta hai
9. **Ending** — simple, warm "Enjoy your day" closing page with "Replay it", "More fireworks" aur "Back to voice notes"

## Run

```powershell
cd midnight-birthday-wish

npm install
npm run dev      # dev server → http://localhost:5173
npm run build    # typecheck + production build → dist/
npm run preview  # dist/ preview → http://localhost:4173
```

> Agar kisi machine pe `npm` wrapper issue kare, to direct node se bhi chala sakte ho:
> `node node_modules/typescript/bin/tsc --noEmit` · `node node_modules/vite/bin/vite.js dev` · `node node_modules/vite/bin/vite.js build`

## Personalize — `src/config.ts`

Template me jo placeholder hai, pehle woh replace karo:

| Field | Template value | Kya badalna hai |
| --- | --- | --- |
| `name` | `Aarohi` | Birthday person ka naam (hero, envelope, finale, ending) |
| `age` | `20` | Kitne saal ke ho rahe hain — `null` se "20th birthday" pill hide |
| `sender` | `YOUR NAME` | Tumhara naam (all-caps, signature font) — letter, lantern notes, finale & ending |
| `senderInitial` | `Y` | Wax seal ka initial |
| `since` | `2024-06-15` | `YYYY-MM-DD` (days-together pill) — `'lifetime'` se "lifetime together", `null` se hide |
| `loader`, `intro` | demo copy | Loading screen lines aur landing copy |
| `hero`, `wish`, `chapters`, `lanterns` | demo copy | Har chapter ki copy + controls |
| `voiceNote` | 2 generated placeholder notes | `items`: url, context, transcript + `Context`/player labels |
| `letter` | demo letter | Salutation (`{name}` auto-replace hota hai), paragraphs, closing, `signature` (`YOUR NAME`), P.S. |
| `lanternNotes` | 6 sample notes | 6 lantern notes |
| `photos` | 6 SVG art cards (`src: null`) | `src: '/photos/us-1.jpg'` + `caption` + `note` |
| `finale`, `ending` | demo copy | Finale + closing page ki copy aur buttons |
| `songUrl` | `null` | Optional apna song (URL ya `/song.mp3`); `null` par original procedural music-box tune |

### Placeholder checklist

- [ ] `name`, `age`, `since` apne hisaab se set karo
- [ ] `sender`, `senderInitial` aur `letter.signature` me apna naam daalo (`YOUR NAME` / `Y` hatao)
- [ ] `letter` ke paragraphs + P.S. apne words me likho
- [ ] `lanternNotes`, polaroid captions/notes aur `loader`/`intro` copy personalize karo
- [ ] Photos `public/photos/` me daal ke `photos[i].src` update karo (ya SVG art rehne do)
- [ ] 2 voice recordings `public/audio/` me daal ke `voiceNote.items[i].url`, `context` aur `transcript` update karo

### Photos kaise lagayein

1. Apni photos `public/photos/` me daalo (folder na ho to bana lo, e.g. `public/photos/us-1.jpg`)
2. `src/config.ts` me us polaroid ka `src` badlo: `src: '/photos/us-1.jpg'`
3. `art` field tab fallback ban jaata hai; `caption` aur `note` bhi update karo

### Do voice notes kaise lagayein

1. Apni 2 recordings `public/audio/` me daalo (`.mp3` ya `.wav`). Template me `/audio/voice-note-1.wav` aur `/audio/voice-note-2.wav` generated placeholder notes hain — real recordings se replace kar dena.
2. `src/config.ts` → `voiceNote.items[0]` aur `[1]` me `url`, `context` aur `transcript` update karo. `transcript` wahi baatein honi chahiye jo recording me hain (speech bubble me dikhega).
3. **Privacy by default**: har note ka context + transcript bubble hidden rehta hai. Side me "Context" button hai — tap karne par hi bubble khulta hai (dobara tap / "Hide" se band). Family ke aas-paas sirf play mat karo, kuch bhi reveal nahi hoga.
4. `items[i].url: null` rakhne par us note ka player disabled rahega (Context bubble phir bhi khul sakta hai).
5. Ek time par sirf ek note play hota hai; doosra play karte hi pehla pause. Chapter se bahar jaate hi playback pause aur background music wapas full volume pe.

### Kisi aur ke liye reuse

- Notes, letter aur voice-note transcript neutral second-person ("tum") me hain — kisi specific rishte ya gender pe depend nahi karte. Bas `name`, `age`, `sender`, `senderInitial`, `since`, `photos`, `letter`, `lanternNotes`, `voiceNote` badlo; site kisi ke liye bhi ready.
- `age` ya `since` `null` → corresponding pill hide.
- `photos[i].src: null` → original generated polaroid art dikhta hai.

## Copy style

- **Instructions / controls / hints** → English (e.g. "Tap the balloons to pop them", "Write your wish...", "Play voice note", "Replay it")
- **Headings** → Hinglish (e.g. "Ek wish maango", "Kuch pyaari yaadein", "Do chhoti si voice notes", "Ek chitthi")
- **Context, notes & feelings** → aesthetic Gen-Z Hinglish with English words, written professionally (letter, lantern notes, polaroid captions, quotes)
- **Loader**: Hinglish script heading + English label + Hinglish context lines

## Controls

- **Next / Prev**: bottom nav buttons ya keyboard `←` `→`
- **Kisi bhi chapter pe jump**: bottom nav ke dots (9 dots)
- **Modal**: `Esc` se band, open modal me `←` `→` se prev/next
- **Letter**: seal tap → letter khulta hai; `Esc` ya "Envelope" button se band; reading ke waqt chrome hide rehta hai
- **Wish**: hold button (press & hold) ya "Blow with mic" → mic permission do aur candles ke towards steadily phoonk maaro (live meter fill hoga)
- **Lanterns**: kisi bhi lantern par tap karo → uski note khulti hai (modal me arrows/`←` `→` se next note); neeche wish likh ke "Send it up" se apna lantern launch karo. Mobile pe "Tap a lantern to read its note" hint dikhta hai.
- **Voice notes**: play/pause button, seek slider; side ka "Context" button tap karo → context + readable transcript bubble khulta hai (default hidden); doosra note play karte hi pehla pause; chapter chhodte hi pause
- **Ending**: "Replay it" (replay), "More fireworks" (extra salvo) ya "Back to voice notes"
- **Sound**: top-right speaker button
- **Reduced motion**: OS setting respect hoti hai (preloader chhota, animations/confetti halke)

## Stack

Vite 8 · React 19 · TypeScript 6 · Tailwind CSS 4 · Motion · Zustand · three.js · @react-three/fiber · @react-three/drei · procedural Web Audio

## Mobile performance

Phones pe heavy effects ko static equivalents se swap kiya gaya hai (visuals same rehte hain, lag nahi hota):

- `src/index.css` → `MOBILE PERFORMANCE`: live `backdrop-filter` blur ki jagah matched translucent glass fills, film grain ka full-screen blend-mode off, gradient-text shimmer aur 3-layer drop-shadow hold karna.
- `src/three/Scene3D.tsx` + `src/lib/device.ts`: WebGL canvas sirf Intro / Hero / Wish / Celebrate me continuously render karta hai, baaki chapters me `frameloop="demand"` (sirf zaroorat par ek frame). Phones par DPR cap 1.4, MSAA off, kam stars/sparkles aur lighter moon geometry. Agar koi phone sustained ~3s tak 48fps se neeche jaye (thermal throttle / heavy skin), `AdaptiveQuality` pixel ratio khud 1.4 → 1.12 → 0.9 step down kar deta hai (kabhi upar nahi jaata, isliye oscillation nahi).
- `src/components/Confetti.tsx` + `Fireworks.tsx`: rAF loop tabhi chalta hai jab tak particles screen par hain; chapter chhodte hi particles clear ho jaate hain (aage ke calm pages par kuch animate nahi hota).
- **Lanterns (page 05)**: phone pe 6 SVG lamps ke double `drop-shadow` filters off (SVG ka apna radial aura + static floor glow kaafi hai), blur spans → radial gradients, touch tap pe sticky hover/filter transition nahi hota, aur note modal khulte hi background lantern/ember/twinkle animations pause ho jaati hain — isliye lamp tap smooth feel hota hai.
- `src/lib/audio.ts`: audio scheduler 80ms interval + 320ms lookahead (kam wake-ups, same tight timing).

## Deploy

`npm run build` (ya `node node_modules/vite/bin/vite.js build`) ke baad `dist/` folder kisi bhi static host pe daal do (Netlify / Vercel / GitHub Pages).

- Photos `public/photos/` me aur voice notes `public/audio/` me hone chahiye build se pehle.
- **GitHub Pages project site** (`username.github.io/repo-name/`) ke liye `vite.config.ts` me `base: '/repo-name/'` add karo; custom domain ya Vercel/Netlify root deploy pe default `/` hi theek hai.
- Real content wali build private repo/host se deploy karo — public template repo me sirf placeholder content rakho.
