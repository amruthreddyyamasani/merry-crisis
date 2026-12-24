# Merry Crisis! 🎄

An intentionally infuriating, handcrafted vintage Christmas greeting built for the **Festive Frustration / Rage Click Challenge**.

*Beautiful art direction. Infuriating interactions. Reliable engineering.*

---

## Concept

On the surface, **Merry Crisis!** looks like a cozy, illustrated North Pole Post Office Christmas card complete with snowfall, chimney smoke, swinging fairy lights, wandering reindeer, Santa, and Gary the elf. Trying to actually *open* it reveals a escalating series of playful, deceptive, and comedic interactions—each solvable through curiosity, observation, and Gary's reluctantly helpful hints.

There is no real cookie collection, login, analytics, or tracking anywhere in the experience.

---

## Puzzle Mechanics

1. **The Opening Envelope**
   - The big red **OPEN YOUR GREETING** button and the blue underlined **Click here** link are purely decorative decoys with varied sarcastic reactions from Gary.
   - Hidden in plain sight inside `"Click here if it's not working."` is the word **`working`**—styled identically to ordinary text, and the only control that advances.

2. **Fictional Cookie Consent (Dodge Field)**
   - A classic privacy banner powered by an adapted React Bits `DodgeField` component.
   - The **Accept all cookies** button aggressively flees the cursor with escalating taunts before eventually relenting (keyboard activation via `Enter`/`Space` is also supported).

3. **999 kg Counterweight Loading**
   - Manual loading is stuck at `0%` behind an immovable `999 kg` gift.
   - Drag the **Snowman** onto the empty right-hand balance pan to tip the beam to `100%`.

4. **Snow-Covered Card**
   - Use the shovel to discover snow stubbornly refilling itself, or drag the entire snowy card directly into the warm **fireplace** to melt it away.

5. **Self-Healing Ice (V3 Upgrade)**
   - Every tap adds procedural branching SVG cracks and flying ice shards/snow dust rendered on Canvas.
   - **Self-healing**: Pause for a moment and cracks visually retract while crystalline frost regrows across the card. Healing resistance gradually eases after setbacks and after Hint 2 so completion always remains fair.
   - **Gary's interference**: Gary dons his protective helmet, walks up with his fictional **ice-repair spray**, and repairs cracks up to two times on Layer 1 with visible frost mist and proud reactions.
   - **Fake victory**: Breaking Layer 1 (~95%) triggers a convincing shatter before revealing a thinner, intimidating **Layer 2** at `0%`.
   - **Final betrayal**: At `99%` on Layer 2, a North Pole Safety Notice asks *"Are you sure you want to break the ice?"*. Confirming arms one final tap that permanently shatters the ice.

6. **Missing-X Star Puzzle**
   - Drag any **X-shaped** (cross-shaped) star from the sky into the missing gap in `Merry _MAS!` (plus-shaped stars are politely rejected). No rotation required.

7. **Santa's Impossible Gift & Seamless Replay**
   - Santa arrives with one last gift that stubbornly refuses to open.
   - After trying to open it, Gary approaches to deliver the punchline and offers **Replay experience** (Santa scoops the gift back up and walks away for a seamless in-place state reset preserving mute preferences) or **I've had enough** (dismisses the prompt and leaves the greeting peacefully visible).

---

## Accessibility & Controls

- **Keyboard navigation**: All interactive controls and draggable items can be focused and activated with `Tab` and `Enter` / `Space`.
- **Two-stage hints**: Gary's **Hint** button offers a gentle nudge first and a direct solution second in every scene.
- **Reduced motion**: Respects `prefers-reduced-motion: reduce`, disabling aggressive dodging, screen shake, and intense particle motion.
- **Audio toggle**: Functional mute/unmute button (preserved across replays). Uses both `effects.mp3` and subtle procedural Web Audio ice-cracking/shattering/spray effects.
- **Quick navigation**: Footer includes **Replay** and **Skip to card**.

---

## Tech Stack

- **Framework**: React 19, TypeScript 5.9
- **Build Tool**: Vite 7
- **Animation**: GSAP 3, Motion (`motion/react`), SVG, HTML5 Canvas
- **Audio**: HTML Audio (`public/effects.mp3`) + procedural Web Audio API (`src/sound.ts`)
- **Typography**: Fraunces, Caveat, DM Sans (bundled locally in `public/`)

---

## Local Setup

### Prerequisites
- Node.js `22.12+` or `24+` (also tested locally with Node `26`)

### Commands
```bash
# Install exact dependencies
npm ci

# Start local development server
npm run dev

# Type-check and build for production
npm run build
```

Deploy the generated `dist/` folder to any static hosting provider. For an offline single-file snapshot of the previous release, open `Merry-Crisis-V2.html` directly in a modern browser.

---

## Project Structure

```text
├── public/               # Fonts, village artwork, and sound effects
├── src/
│   ├── main.tsx          # Scene orchestration, puzzles, and seamless replay
│   ├── IcePuzzle.tsx     # Self-healing ice puzzle (SVG cracks + Canvas frost/shards)
│   ├── art.tsx           # Expressive SVG characters (Gary, spray can, garland, gifts)
│   ├── world.tsx         # Walking Santa, reindeer, and fireplace SVG components
│   ├── sound.ts          # Audio wrapper + Web Audio procedural ice SFX
│   ├── DodgeField.tsx    # Adapted React Bits cursor-dodging component
│   ├── DodgeField.css    # DodgeField styles
│   └── style.css         # Vintage North Pole styling & responsive layouts
├── licenses/             # Third-party license files
├── THIRD_PARTY.md        # Attribution notes
├── index.html            # Entry HTML
├── package.json          # Scripts & dependencies
├── tsconfig.json         # TypeScript configuration
└── vite.config.ts        # Vite configuration
```

---

## Credits & Licenses

See [THIRD_PARTY.md](THIRD_PARTY.md) and the included license files under `licenses/` and `public/`.
