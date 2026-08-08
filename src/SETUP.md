# SETUP.md — Environment Setup Guide

This guide walks you through setting up your machine from scratch to run
**any** of these AI projects (A* Pathfinding, 3 Water Jug, or similar
Python + React pairs). Follow it once, and every project's `README.md`
"How to run" section will just work.

---

## 1. Prerequisites

You need two things installed: **Python** (for the algorithm script) and
**Node.js** (for the React visualizer).

### Check what you already have

Open a terminal (Command Prompt / PowerShell on Windows, Terminal on
macOS/Linux) and run:

```bash
python --version
node --version
npm --version
```

- If `python --version` shows `Python 3.7` or higher → you're good.
- If `node --version` shows `v18` or higher → you're good.
- If any command says "not recognized" / "command not found" → install it using the steps below.

---

## 2. Installing Python (if needed)

1. Go to [python.org/downloads](https://www.python.org/downloads/)
2. Download the latest **Python 3.x** installer for your OS.
3. **Windows only:** during install, check the box **"Add Python to PATH"** before clicking Install — this is the most common thing people forget.
4. Verify: close and reopen your terminal, then run `python --version` again.

> On some systems (mainly macOS/Linux) the command is `python3` instead of `python`. If `python --version` fails, try `python3 --version`.

No extra packages are needed for these projects — they only use Python's
standard library (`heapq`, `collections`, `time`).

---

## 3. Installing Node.js (if needed)

1. Go to [nodejs.org](https://nodejs.org/)
2. Download the **LTS** version (not "Current") for your OS.
3. Run the installer with default options.
4. Verify: close and reopen your terminal, run `node --version` and `npm --version`.

npm (Node Package Manager) comes bundled with Node — you don't install it separately.

---

## 4. Getting the Project Files

Place the project's files in a folder, e.g.:

```
my-ai-project/
├── algorithm_solver.py     (the .py file)
├── Visualizer.jsx           (the .jsx file)
└── README.md
```

---

## 5. Running the Python Script

No setup required beyond having Python installed.

```bash
cd my-ai-project
python algorithm_solver.py
```

(Use `python3` instead of `python` if that's what your system uses.)

You should see console output immediately — a grid, a move sequence, or similar, depending on the project.

**Editing behavior:** open the `.py` file in any text editor (VS Code, Notepad++, etc.), change the constants near the top (grid layout, jug capacities, target, etc.), save, and re-run.

---

## 6. Running the React Visualizer

The `.jsx` file is a single React component — it needs a React project
"shell" around it to actually run in a browser. The fastest way to get
that shell is **Vite**.

### Step-by-step (first time only)

```bash
# 1. Create a new React project (choose any folder name)
npm create vite@latest my-visualizer -- --template react

# 2. Move into the new project folder
cd my-visualizer

# 3. Install dependencies
npm install

# 4. Start the dev server
npm run dev
```

After `npm run dev`, your terminal will print a local URL, typically:
```
Local:   http://localhost:5173/
```
Open that in your browser — you'll see the default Vite starter page.

### Dropping in the visualizer

1. Copy the project's `.jsx` file (e.g. `WaterJugVisualizer.jsx`) into `my-visualizer/src/`.
2. Open `my-visualizer/src/App.jsx` and replace its contents with:

```jsx
import WaterJugVisualizer from "./WaterJugVisualizer";

function App() {
  return <WaterJugVisualizer />;
}

export default App;
```

(Swap the import name/path for whichever visualizer file you're using — e.g. `AStarVisualizer`.)

3. Save. The dev server auto-reloads — your browser should immediately show the interactive visualizer.

> No extra npm packages are required for these specific visualizers — they're built with plain React (`useState`, `useRef`, `useCallback`) and inline SVG, so `npm install` (step 3 above) is the only install you need.

### Stopping the dev server

Press `Ctrl + C` in the terminal where `npm run dev` is running.

---

## 7. Recommended Editor

**VS Code** ([code.visualstudio.com](https://code.visualstudio.com/)) is a solid free choice for both the Python and React files:
- Syntax highlighting for `.py` and `.jsx` out of the box
- Built-in terminal (`` Ctrl+` ``) so you don't need to switch windows to run commands
- Optional extensions: **Python** (by Microsoft) and **ES7+ React/Redux/React-Native snippets**

---

## 8. Common Issues & Fixes

| Problem | Fix |
|---|---|
| `python: command not found` | Use `python3` instead, or reinstall Python with "Add to PATH" checked |
| `npm: command not found` | Node.js isn't installed / didn't install correctly — reinstall from nodejs.org |
| Blank white page in browser after `npm run dev` | Check the terminal for a red error — usually a typo in the import path in `App.jsx` |
| `Module not found: Can't resolve './WaterJugVisualizer'` | The `.jsx` file isn't in `src/`, or the filename in the `import` line doesn't match exactly (case-sensitive) |
| Port 5173 already in use | Another Vite server is running — close it, or Vite will automatically offer the next free port |
| Animation looks instant / not smooth | Make sure you didn't strip out the inline `style={{ transition: ... }}` props while copying the file |
| Python script runs but prints nothing | Make sure you're running the file directly (`python file.py`), not importing it |

---

## 9. Quick Reference — Full Setup From Zero

```bash
# One-time installs
# -> install Python from python.org (check "Add to PATH" on Windows)
# -> install Node.js LTS from nodejs.org

# Run the Python algorithm
cd my-ai-project
python water_jug_solver.py

# Run the React visualizer
npm create vite@latest my-visualizer -- --template react
cd my-visualizer
npm install
# copy the .jsx file into src/, update src/App.jsx to import it
npm run dev
# open the printed localhost URL in your browser
```

That's it — both halves of the project running locally.
