# 3 Water Jug Problem — Solved with BFS

An AI project that finds the shortest sequence of moves to measure an exact
target amount of water using **3 jugs** of different capacities, delivered
two ways:

- **`water_jug_solver.py`** — a standalone Python script (console output) implementing the search + heavily commented.
- **`WaterJugVisualizer.jsx`** — an interactive React component with animated jugs that visually fill, empty, and pour.

Both use the exact same algorithm (BFS over a state graph), so you can explain the logic once and demo it two ways.

---

## The Problem

You have 3 jugs with fixed capacities and unlimited water from a tap.
Using only **fill**, **empty**, and **pour** operations, find the minimum
number of moves needed to get an exact target amount of water into **any**
one of the jugs.

**Example:**
- Jug A = 8L, Jug B = 5L, Jug C = 3L
- Target = 4L
- Start: all jugs empty → `(0, 0, 0)`

## Why This Is a Search Problem

Every possible combination of water levels — e.g. `(0, 5, 0)`, `(3, 2, 3)`,
etc. — is a **state**. Every fill/empty/pour operation is an **edge**
connecting one state to another. The starting state `(0, 0, 0)` is the root,
and we're searching for *any* state where the target amount appears.

This is structurally identical to grid pathfinding (like the A* project) —
just with "water-level combinations" instead of "grid cells" as the nodes.

## The 3 Allowed Moves

| Move | Effect |
|---|---|
| **Fill** jug *i* | Jug *i* becomes completely full |
| **Empty** jug *i* | Jug *i* becomes completely empty |
| **Pour** jug *i* → jug *j* | Water moves from *i* to *j* until *i* is empty OR *j* is full (whichever comes first) |

With 3 jugs, each state has up to **12 possible next moves** (3 fills + 3
empties + 6 pour directions), compared to only 6 for the classic 2-jug
version.

## Why BFS (and not DFS)?

- Every move has equal cost (1 move), so this is an **unweighted** search — exactly the condition where BFS guarantees the shortest path.
- BFS explores the state graph **level by level** using a FIFO queue, so the first time it reaches a state containing the target, that's guaranteed to be reachable in the **minimum possible number of moves**.
- DFS would find *a* solution, but not necessarily the shortest one — it could wander down a long chain of fills/empties before stumbling on the target.

## Why some targets are unsolvable

Not every target is reachable. This connects to a number theory result: a
target `T` is only reachable if it can be expressed as an integer
combination of the jug capacities — related to their **GCD (greatest
common divisor)**. If `T` isn't a multiple of `gcd(cap_A, cap_B, cap_C)`,
or `T` exceeds every jug's capacity, no sequence of moves can produce it.
Both implementations detect this automatically (BFS simply exhausts all
reachable states without ever finding the target).

---

## Part 1 — Python Implementation (`water_jug_solver.py`)

No external dependencies — uses only `collections.deque`.

### How to run

```bash
python water_jug_solver.py
```

Requires Python 3.7+.

### What it does

1. Defines jug capacities and a target amount (edit these constants at the top of the file).
2. Runs BFS from `(0, 0, 0)` to find the shortest move sequence reaching the target.
3. Prints each step: the move taken and the resulting state of all 3 jugs.

### Customizing

Edit these constants at the top of the file:
```python
CAPACITIES = (8, 5, 3)   # jug sizes in liters
TARGET = 4                 # amount you want to measure
```

### Code structure

| Function | Purpose |
|---|---|
| `get_next_states(state, capacities)` | Generates every state reachable in exactly one move (fill/empty/pour), with a human-readable move description |
| `solve_water_jug(start, target, capacities)` | Core BFS — explores states via a FIFO queue, returns the shortest path once the target is found |
| `reconstruct_path(parent, goal_state)` | Walks backward through the `parent` map to rebuild the full move sequence from start to goal |
| `print_solution(...)` | Formats and prints the result to the console |

Every function has inline comments explaining **why** each line exists —
particularly the `visited` set (prevents infinite loops like Fill → Empty →
Fill → ...) and the pour-amount calculation (`min(available, space left)`).

---

## Part 2 — React Visualizer (`WaterJugVisualizer.jsx`)

An interactive, animated version for live demos — 3 SVG jugs whose water
level smoothly transitions with each move.

### How to run

Single React component (default export), inline-styled, no external
UI libraries — only React itself.

**Option A — drop into an existing React app:**
```jsx
import WaterJugVisualizer from "./WaterJugVisualizer";

function App() {
  return <WaterJugVisualizer />;
}
```

**Option B — quick standalone sandbox (Vite):**
```bash
npm create vite@latest waterjug-demo -- --template react
cd waterjug-demo
# replace src/App.jsx contents with (or import) WaterJugVisualizer.jsx
npm install
npm run dev
```

No extra npm packages needed — pure React (`useState`, `useRef`, `useCallback`) + inline SVG.

### How to use the demo

1. **Set jug capacities** — type new values into the number box under each jug (1–20L).
2. **Set target** — type the amount you want to measure into the TARGET field.
3. **Solve with BFS** — runs the algorithm instantly and loads the full move sequence.
4. **Animate** — plays through the solution step by step; jugs fill/empty/pour with a smooth animated water level, and the active jug(s) glow indigo during each move.
5. **Pause** — stop the animation at any point.
6. **Speed slider** — controls time between animated steps.
7. **Click any step in the move list** — jump directly to that point in the solution (also works while paused).

### How the animation works

- Water level is drawn as an SVG `<rect>` clipped to the jug's shape. Its `y` and `height` are set from `amount / capacity`.
- A CSS `transition` on `y` and `height` (`0.6s cubic-bezier`) means every fill/empty/pour **animates smoothly** instead of jumping instantly — React just updates the target values each step, and the browser interpolates the motion.
- The jug(s) involved in the current move (`from`/`to` for a pour, or the single jug for a fill/empty) get a highlighted border via the `active` prop.

### Code structure

| Part | Purpose |
|---|---|
| `getNextStates()`, `solveWaterJug()` | Same BFS logic as the Python version, translated to JS, additionally tagging each move with `type`/`jug`/`from`/`to` so the UI knows what to animate |
| `Jug` component | Renders one jug as SVG: outline, clipped animated water rect, capacity tick marks, and a liters label |
| `handleSolve()` | Runs BFS immediately when clicked, stores the full path |
| `handlePlay()` / `goToStep()` | Steps through the path on a timer, updating `amounts` and `activeJugs` state each tick — this is what drives the animation |

### Design notes

Same dark, monospace, indigo/cyan/amber terminal aesthetic as the A* project, for visual consistency across your AI project submissions.

---

## Viva / Report Talking Points

- **State representation:** a tuple `(a, b, c)` fully describes a state — no other memory is needed, which keeps the search space small and finite.
- **Why BFS guarantees optimality here:** every move costs exactly 1, so the first time BFS reaches the target, it's provably the shortest sequence — same reasoning as unweighted grid pathfinding.
- **Why `visited` is essential:** without it, the search would loop forever between the same few states (e.g. Fill A → Empty A → Fill A...).
- **Unsolvable cases:** relate back to GCD of jug capacities — a nice bit of theory to mention if asked "what if there's no solution?"
- **Two implementations, one algorithm:** the same `get_next_states`/`solve_water_jug` logic appears in both Python and JS — demonstrates the algorithm itself is language-agnostic.
- **Comparison to your other projects:** same state-graph-search family as BFS traversal, A* pathfinding, and the 8-puzzle — worth mentioning that you've now implemented this pattern three ways.

---

## File Summary

```
.
├── water_jug_solver.py       # Python BFS implementation
├── WaterJugVisualizer.jsx    # React animated visualizer
└── README.md                 # This file
```
