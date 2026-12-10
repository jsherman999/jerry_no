# NO JERRY

A tiny cartoon browser game inspired by Bluesky's **"Jerry no"** running gag.

Dangers drop into the room and Jerry happily walks right over to use them. Hit the big red **NO JERRY** button to fling the danger out of the room before he gets to it—otherwise he interacts with it and simply goes horizontal (with the exact same smile).

## Play

This is a static zero-build HTML/CSS/ES-module web app ready for **GitHub Pages**.

- **GitHub Pages:** Enable Pages in repository **Settings → Pages → Deploy from a branch (`main` / root)**.
- **Local preview:** Serve the folder with any static server, e.g.:
  ```bash
  python3 -m http.server 8000
  ```
  Then open `http://localhost:8000`.

## Project Structure

```text
├── index.html                   # Minimal stage + "NO JERRY" button
├── style.css                    # Cartoon styling
├── assets/
│   └── jerry-face.png           # Jerry's avatar face
└── js/
    ├── main.js                  # Game loop, room renderer, state machine
    ├── jerry.js                 # Jerry cartoon figure + horizontal death pose
    ├── sound.js                 # Procedural Web Audio cartoon SFX
    └── dangers/
        ├── index.js             # Registry of all active dangers
        ├── _template.js         # Copy-paste template for adding new dangers
        ├── radioactiveHelmet.js # Radioactive helmet
        ├── boulderStick.js      # Huge boulder propped up by a stick
        ├── giantMousetrap.js    # Giant mousetrap with cheese
        ├── mysteryPotion.js     # Bubbling green mystery potion
        └── litDynamite.js       # Sizzling bundle of dynamite
```

## Adding New Dangers (For Agents & Contributors)

The app is designed so adding a new bad thing requires only **2 steps**:

1. **Create a danger module** in `js/dangers/<yourDanger>.js` (copy `js/dangers/_template.js`). Export a default object implementing:
   - `id` (`string`): unique slug.
   - `label` (`string`): short basic label shown when the danger drops in.
   - `interactDistance` (`number`): px distance from `danger.x` where Jerry stops to interact.
   - `harmDuration` (`number`): duration in seconds of the harm animation.
   - `fallAt` (`number`, `0..1`): normalized progress when Jerry tips horizontal.
   - `sound` (`'zap' | 'crash' | 'snap' | 'gulp' | 'boom'`, optional): procedural sound effect cue.
   - `drawIdle(ctx, danger, time)`: draws the danger while dropping, waiting on the floor, or spinning away when saved.
   - `updateJerry(jerry, progress, time)` *(optional)*: poses Jerry (`armReach`, `armRaise`, `shakeX`, `tint`) during harm.
   - `drawHarmBack(ctx, danger, jerry, progress, time)` *(optional)*: draws behind Jerry during harm.
   - `drawHarmFront(ctx, danger, jerry, progress, time)`: draws in front of Jerry during harm (e.g., helmet on his head via `getJerryHeadPos(jerry)`, falling boulder, explosion).
2. **Register it** in `js/dangers/index.js` by importing the module and adding it to the `DANGERS` array.

### Design Rules to Preserve
- Keep the UI strictly minimal: no instructional text, scoreboards, or control descriptions—only **NO JERRY** on the red button and the basic label for each bad thing when it drops in.
- When Jerry is harmed, he always tips horizontal (`deadProgress: 0 -> 1`) with his face expression unchanged.
