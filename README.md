# NO JERRY

A tiny cartoon browser game inspired by Bluesky's **"Jerry no"** running gag.

Both **bad things** and **good things** drop into the room and Jerry happily walks over to them (the item he's heading toward is softly highlighted):
- Hit the red **NO JERRY** button to fling Jerry's target out of the room before he gets to it—Jerry stops right where he is.
- Hit the blue **JUMP JERRY** button so Jerry leaps over any bad things sitting between him and his target—running into any bad thing on the ground kills him, even if it wasn't his target.
- Hit the green **JERRY YES** button when he's going for a good thing so he grabs it, pops it away, and scores points.
- As the run goes on, items fall faster and several good and bad things drop at the same time.
- If Jerry hits a bad thing, its short cartoon animation plays and he simply goes horizontal (with the exact same smile).

## Play

This is a static zero-build HTML/CSS/ES-module web app hosted on **GitHub Pages** (`main` / root).

- **Local preview:**
  ```bash
  python3 -m http.server 8000
  ```
  Then open `http://localhost:8000`.

## Project Structure

```text
├── index.html                   # Minimal stage + NO JERRY, JUMP JERRY, JERRY YES buttons
├── style.css                    # Cartoon styling
├── assets/
│   └── jerry-face.png           # Jerry's avatar face
└── js/
    ├── main.js                  # Game loop, escalation, targeting, jumping, collision, scoring
    ├── jerry.js                 # Jerry cartoon figure + jump pose + horizontal death pose
    ├── sound.js                 # Procedural Web Audio cartoon SFX
    ├── goods/
    │   └── index.js             # Registry of all good things (shared pop + points animation)
    └── dangers/
        ├── index.js             # Registry of all active dangers
        ├── _template.js         # Copy-paste template for adding new dangers
        └── *.js                 # Individual danger animation modules
```

## Adding New Items (For Agents & Contributors)

### Adding a New Bad Thing (Danger)
1. **Create a danger module** in `js/dangers/<yourDanger>.js` (copy `js/dangers/_template.js`) implementing `id`, `label`, `interactDistance`, `harmDuration`, `fallAt`, `sound`, `drawIdle`, optional `updateJerry`, optional `drawHarmBack`, and `drawHarmFront`.
2. **Register it** in `js/dangers/index.js` by importing it and appending it to `DANGERS`.

### Adding a New Good Thing
1. **Append an entry** to `GOODS` in `js/goods/index.js` with `id`, `label`, `points`, and `draw(ctx, item, time)`. Every good thing automatically uses the shared pop-away + floating points animation.

### Design Rules to Preserve
- Keep the UI strictly minimal: no instructional text or control descriptions—only **NO JERRY**, **JUMP JERRY**, **JERRY YES**, the numeric score badge, and the basic label for each falling item.
- When Jerry is harmed, he always tips horizontal (`deadProgress: 0 -> 1`) with his face expression unchanged.
