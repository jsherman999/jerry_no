# NO JERRY

A tiny cartoon browser game inspired by Bluesky's **"Jerry no"** running gag.

Both **bad things** and **good things** drop into the room and Jerry happily walks over to them:
- Hit the red **NO JERRY** button to fling a danger out of the room before he gets to it—Jerry stops right where he is.
- Hit the green **JERRY YES** button when he's going for a good thing so he grabs it, pops it away, and scores points.
- As the run goes on, items fall faster and several good and bad things drop at the same time until it gets tricky to tell what Jerry is walking toward.
- If Jerry interacts with a bad thing, its short cartoon animation plays and he simply goes horizontal (with the exact same smile).

## Play

This is a static zero-build HTML/CSS/ES-module web app hosted on **GitHub Pages** (`main` / root).

- **Local preview:**
  ```bash
  python3 -m http.server 8000
  ```
  Then open `http://localhost:8000`.

## Project Structure

```text
├── index.html                   # Minimal stage + "NO JERRY" & "JERRY YES" buttons
├── style.css                    # Cartoon styling
├── assets/
│   └── jerry-face.png           # Jerry's avatar face
└── js/
    ├── main.js                  # Game loop, escalation, multi-item targeting, scoring
    ├── jerry.js                 # Jerry cartoon figure + horizontal death pose
    ├── sound.js                 # Procedural Web Audio cartoon SFX
    ├── goods/
    │   └── index.js             # Registry of all good things (shared pop + points animation)
    └── dangers/
        ├── index.js             # Registry of all active dangers
        ├── _template.js         # Copy-paste template for adding new dangers
        ├── radioactiveHelmet.js # Radioactive helmet
        ├── boulderStick.js      # Huge boulder propped up by a stick
        ├── giantMousetrap.js    # Giant mousetrap with cheese
        ├── mysteryPotion.js     # Bubbling green mystery potion
        └── litDynamite.js       # Sizzling bundle of dynamite
```

## Adding New Items (For Agents & Contributors)

### Adding a New Bad Thing (Danger)
1. **Create a danger module** in `js/dangers/<yourDanger>.js` (copy `js/dangers/_template.js`) implementing `id`, `label`, `interactDistance`, `harmDuration`, `fallAt`, `sound`, `drawIdle`, optional `updateJerry`, optional `drawHarmBack`, and `drawHarmFront`.
2. **Register it** in `js/dangers/index.js` by importing it and appending it to `DANGERS`.

### Adding a New Good Thing
1. **Append an entry** to `GOODS` in `js/goods/index.js` with `id`, `label`, `points`, and `draw(ctx, item, time)`. Every good thing automatically uses the shared pop-away + floating points animation.

### Design Rules to Preserve
- Keep the UI strictly minimal: no instructional text or control descriptions—only **NO JERRY**, **JERRY YES**, the numeric score badge, and the basic label for each falling item.
- When Jerry is harmed, he always tips horizontal (`deadProgress: 0 -> 1`) with his face expression unchanged.
