# EXPLAIN_REACT.md — `WaterJugVisualizer.jsx`, line by line

This walks through **every line** of `WaterJugVisualizer.jsx` in order.
Line numbers match the file exactly. If you haven't read `EXPLAIN_PYTHON.md`
yet, the BFS logic here mirrors that file almost exactly — this doc focuses
on what's *different*: JS syntax, React state, and the animation mechanics.

---

## Line 1 — Import

```jsx
import React, { useState, useRef, useCallback } from "react";
```
Imports the React library itself (needed for JSX to compile) plus three
**hooks**:
- `useState` — lets a function component hold data that persists between renders and triggers a re-render when changed.
- `useRef` — lets a component hold a mutable value that does **not** trigger a re-render when changed (used here to control the animation loop).
- `useCallback` — memoizes a function so it isn't recreated on every render (used for `goToStep`, since it's passed around and depended on).

## Lines 3–8 — Comment block

A plain JS comment (`//`) explaining that the BFS logic below mirrors
`water_jug_solver.py` 1:1. Has no effect on execution.

## Line 10 — Labels constant

```jsx
const LABELS = ["A", "B", "C"];
```
A plain array of jug letters. Unlike the Python version's `chr(65+i)` trick,
here we just keep a lookup array — `LABELS[i]` gives the same result.

---

## `getNextStates()` — lines 14–49

This is the JS equivalent of Python's `get_next_states()`.

```jsx
function getNextStates(state, capacities) {
```
A standard JS function declaration. `state` here is a plain **array**
`[a, b, c]` (JS has no built-in tuple type, so arrays play that role).

```jsx
  const moves = [];
  const n = state.length;
```
Same as Python: an empty array to collect results, and `n` = number of jugs.

```jsx
  for (let i = 0; i < n; i++) {
```
A classic C-style `for` loop — JS doesn't have Python's `range()`, so loops
over indices are written explicitly: initialize `i = 0`, keep going while
`i < n`, increment `i` each iteration.

### Fill — lines 19–24

```jsx
    // Fill jug i completely
    if (state[i] !== capacities[i]) {
      const next = [...state];
      next[i] = capacities[i];
      moves.push({ state: next, move: `Fill Jug ${LABELS[i]}`, type: "fill", jug: i });
    }
```
- `state[i] !== capacities[i]` — only fill if not already full (`!==` is JS's strict inequality, checking both value and type).
- `const next = [...state];` — the **spread operator** `...state` copies every element of `state` into a new array. This is JS's equivalent of Python's `list(state)` — arrays in JS are mutable, but we still copy first so we don't accidentally mutate the original `state` that's still needed elsewhere (React state should never be mutated directly).
- `next[i] = capacities[i];` — set jug `i` to full.
- `moves.push({...})` — instead of a tuple like Python, this pushes a plain **object** with named fields: `state` (the new array), `move` (description string), `type` (`"fill"` — extra metadata Python doesn't need, but the animation uses this to know what to highlight), and `jug` (which jug index is involved).

### Empty — lines 25–30

```jsx
    // Empty jug i completely
    if (state[i] !== 0) {
      const next = [...state];
      next[i] = 0;
      moves.push({ state: next, move: `Empty Jug ${LABELS[i]}`, type: "empty", jug: i });
    }
```
Same pattern as Fill, just setting `next[i] = 0` instead.

### Pour — lines 31–46

```jsx
    // Pour jug i -> jug j
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      if (state[i] === 0 || state[j] === capacities[j]) continue;
```
Inner loop over every possible destination `j`. `continue` skips to the next
`j` — same meaning as Python's `continue`. Same two guard conditions as the
Python version: can't pour into yourself, and can't pour if source is empty
or destination is full.

```jsx
      const amount = Math.min(state[i], capacities[j] - state[j]);
```
`Math.min()` is JS's equivalent of Python's `min()` — same physics as before:
pour whichever is smaller, what's available vs. what space remains.

```jsx
      const next = [...state];
      next[i] -= amount;
      next[j] += amount;
```
Copy the array, subtract from source, add to destination — water conservation, same as Python.

```jsx
      moves.push({
        state: next,
        move: `Pour Jug ${LABELS[i]} -> Jug ${LABELS[j]}`,
        type: "pour",
        from: i,
        to: j,
      });
```
Push the pour move. Note this object has `from`/`to` instead of a single
`jug` field (since a pour involves two jugs) — the animation code later
checks `type === "pour"` to know which field(s) to read.

```jsx
    }
  }
  return moves;
}
```
Close both loops, return the full list of possible next moves — same role as the Python version's `return moves`.

---

## `solveWaterJug()` — lines 53–89

The JS equivalent of Python's `solve_water_jug()` + `reconstruct_path()`
combined into one function.

```jsx
function solveWaterJug(start, target, capacities) {
  if (start.includes(target)) return [{ state: start, move: "Start" }];
```
`.includes()` is JS's array method for "does this array contain this value" — equivalent to Python's `target in start_state`. Same early-exit edge case as Python.

```jsx
  const key = (s) => s.join(",");
```
**This line has no Python equivalent, and it's important.** JS objects/`Map`/`Set` compare arrays **by reference**, not by value — so `[0,0,0]` and `[0,0,0]` are treated as *different* keys even though they look identical (unlike Python tuples, which compare by value and can be used directly in a `set`). To work around this, `key()` converts an array like `[3, 2, 0]` into the string `"3,2,0"`, which *does* compare by value — so we use these strings as our `visited`/`parent` keys instead of the raw arrays.

```jsx
  const queue = [start];
```
A plain JS array used as the queue. (JS doesn't have a built-in deque; see the note on `.shift()` below for the performance trade-off.)

```jsx
  const visited = new Set([key(start)]);
```
A JS `Set` — same role as Python's `set`, but seeded with the **string key** of the start state (not the array itself), per the note above.

```jsx
  const parent = new Map();
  parent.set(key(start), null);
```
A JS `Map` — same role as Python's `dict`. `.set(key, value)` stores an entry; here the start state's key maps to `null` (marking it as having no predecessor, same idea as Python's `(None, None)`).

```jsx
  while (queue.length > 0) {
```
Loop while the queue isn't empty. JS arrays don't have Python's truthy/falsy shortcut for "non-empty," so this checks `.length` explicitly.

```jsx
    const current = queue.shift(); // FIFO -> breadth-first order
```
`.shift()` removes and returns the **first** element of the array — giving FIFO order, same effect as Python's `deque.popleft()`. (Note: unlike `deque.popleft()`, JS's `Array.shift()` is O(n) because every remaining element has to shift down an index — fine for a state space this small, but worth knowing if you ever profile a much bigger search.)

```jsx
    for (const { state: next, move, type, jug, from, to } of getNextStates(current, capacities)) {
```
A `for...of` loop with **destructuring** in the loop variable. Each item from `getNextStates()` is an object like `{ state, move, type, jug }`; this line pulls out those fields directly into local variables in one step — and renames `state` to `next` (`state: next` means "take the `state` field, but call it `next` locally") to avoid shadowing the outer `state` parameter name.

```jsx
      const k = key(next);
      if (visited.has(k)) continue;
      visited.add(k);
```
Convert the candidate state to its string key, skip if already seen (`.has()` is `Set`'s membership check, equivalent to Python's `in`), otherwise mark it visited.

```jsx
      parent.set(k, { state: current, move, type, jug, from, to });
```
Record how we reached this state: an object holding the previous state and everything about the move (needed later to both walk backward *and* know what to animate). `{ state: current, move, type, jug, from, to }` uses JS's **shorthand property syntax** — writing just `move` instead of `move: move` when the variable name and the desired key name match.

```jsx
      if (next.includes(target)) {
```
Goal check — same as Python's `if target in next_state`.

```jsx
        // reconstruct path backwards
        const path = [];
        let cur = next;
        let curKey = k;
        while (curKey !== key(start)) {
          const p = parent.get(curKey);
          path.unshift({ state: cur, move: p.move, type: p.type, jug: p.jug, from: p.from, to: p.to });
          cur = p.state;
          curKey = key(cur);
        }
        path.unshift({ state: start, move: "Start" });
        return path;
      }
```
This block is doing what Python split into a separate `reconstruct_path()` function — walking backward via the `parent` map until reaching the start state's key.
- `path.unshift(...)` — adds an item to the **front** of the array. This is the JS equivalent of Python's `path.append()` followed by `path.reverse()` — by inserting at the front each time, the path ends up in correct start→goal order without needing a separate reverse step.
- `p = parent.get(curKey)` — look up the stored predecessor info.
- After the loop, `path.unshift({ state: start, move: "Start" })` manually prepends the starting state (since the loop above only processes states that have a `parent` entry, and never adds the start state itself).

```jsx
      queue.push(next);
    }
  }
  return null; // unreachable
}
```
If not the goal, add to the back of the queue for later expansion (`.push()` = Python's `.append()`). If the outer `while` loop exhausts the queue without finding the target, return `null` (JS's `None` equivalent) — unreachable, same as Python.

---

## `Jug` component — lines 96–172

This is a **React component** with no Python equivalent — it's the visual
rendering logic. A React component is just a function that returns JSX
(a syntax that looks like HTML but compiles to JS function calls).

```jsx
function Jug({ label, capacity, amount, capacityInput, onCapacityChange, active, jugWidth = 90, jugHeight = 170 }) {
```
This function receives one argument — a **props object** — and immediately
**destructures** it into named variables. `jugWidth = 90` and
`jugHeight = 170` are **default values**: if the caller doesn't pass those
props, these defaults are used instead.

```jsx
  const pct = capacity > 0 ? amount / capacity : 0;
```
A ternary expression: what fraction full is this jug? Guards against
division by zero if `capacity` were ever `0`.

```jsx
  const waterHeight = pct * (jugHeight - 14);
  const waterY = jugHeight - waterHeight - 6;
```
Converts the fraction into actual pixel measurements for the SVG: how tall
the water rectangle should be, and its `y` position (SVG `y` coordinates
grow *downward*, so a fuller jug means a *smaller* `y`, i.e. the water rect
starts higher up).

```jsx
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
```
JSX's `style` prop takes a JS **object** (hence the double curly braces —
outer `{}` means "this is JS", inner `{}` is the object literal itself),
unlike HTML where `style` is a string. Property names are camelCase
(`flexDirection`, not `flex-direction`).

```jsx
      <svg width={jugWidth} height={jugHeight + 10} viewBox={`0 0 ${jugWidth} ${jugHeight + 10}`}>
```
An inline SVG element. `viewBox` defines the SVG's internal coordinate
system — set dynamically here using a **template literal** (backtick
string with `${}` interpolation) based on the jug's dimensions.

```jsx
        {/* jug outline */}
```
JSX comment syntax — has to be wrapped in `{/* ... */}` because JSX treats
`{}` as "insert a JS expression here," and a comment is technically a JS
expression-adjacent construct that needs that wrapper.

```jsx
        <path
          d={`M 10 6 L 10 ${jugHeight - 10} Q 10 ${jugHeight} 20 ${jugHeight} L ${jugWidth - 20} ${jugHeight} Q ${jugWidth - 10} ${jugHeight} ${jugWidth - 10} ${jugHeight - 10} L ${jugWidth - 10} 6`}
          fill="none"
          stroke={active ? "var(--accent)" : "var(--border)"}
          strokeWidth={active ? 2.5 : 2}
          style={{ transition: "stroke 0.2s ease" }}
        />
```
Draws the jug's outline as an SVG `<path>`. The `d` attribute is SVG's
"drawing instructions" mini-language: `M` = move to a point, `L` = draw a
line to a point, `Q` = draw a quadratic curve (used here for the two rounded
bottom corners). `stroke={active ? "var(--accent)" : "var(--border)"}` — the
outline color depends on whether this jug is currently "active" (part of
the move being animated), switching between the indigo accent color and the
default border color. `style={{ transition: "stroke 0.2s ease" }}` tells the
browser to animate that color change smoothly over 0.2 seconds instead of
snapping instantly.

```jsx
        {/* clipped water fill */}
        <clipPath id={`clip-${label}`}>
          <path
            d={`M 10 6 L 10 ${jugHeight - 10} Q 10 ${jugHeight} 20 ${jugHeight} L ${jugWidth - 20} ${jugHeight} Q ${jugWidth - 10} ${jugHeight} ${jugWidth - 10} ${jugHeight - 10} L ${jugWidth - 10} 6 Z`}
          />
        </clipPath>
```
An SVG `<clipPath>` defines a shape that gets used as a "cookie cutter" for
another element — anything drawn "through" this clip only shows up where it
overlaps the path. This reuses the same outline shape (plus `Z`, which
closes the path into a solid region) so that the water rectangle below gets
automatically cropped into the jug's rounded shape instead of drawing as a
plain rectangle overflowing past the jug's curved bottom. `id={`clip-${label}`}`
gives each jug's clip path a unique ID (e.g. `clip-A`, `clip-B`) so the three
jugs don't interfere with each other.

```jsx
        <rect
          x="10"
          y={waterY}
          width={jugWidth - 20}
          height={waterHeight}
          fill="var(--water)"
          clipPath={`url(#clip-${label})`}
          style={{ transition: "y 0.6s cubic-bezier(.4,0,.2,1), height 0.6s cubic-bezier(.4,0,.2,1)" }}
        />
```
The actual water rectangle, using the `waterY`/`waterHeight` computed
earlier. `clipPath={`url(#clip-${label})`}` applies the clip path defined
above by referencing its ID. **This `style` line is the heart of the
animation**: it tells the browser "whenever `y` or `height` changes on this
element, animate the transition over 0.6 seconds using this easing curve,"
instead of jumping instantly. Since React just updates `y`/`height` to new
values each time `amount` changes (driven by state, explained below), the
browser handles the smooth motion automatically — no manual animation frame
code needed.

```jsx
        {/* capacity tick lines */}
        {Array.from({ length: capacity }, (_, i) => {
          const y = jugHeight - 6 - ((i + 1) / capacity) * (jugHeight - 14);
          return (
            <line key={i} x1="10" y1={y} x2="16" y2={y} stroke="var(--text-dim)" strokeWidth="1" />
          );
        })}
```
`Array.from({ length: capacity }, (_, i) => ...)` generates an array of
`capacity` items (one per liter mark) by calling the given function once
per index — a common JS pattern for "loop `capacity` times and collect
JSX." The `_` parameter name is a convention meaning "I don't need this
argument" (the array is empty, so each element would be `undefined`
anyway — we only care about the index `i`). Each iteration computes a `y`
position for one tick mark and returns a small `<line>` SVG element.
`key={i}` is a **required React prop** whenever you render a list of
elements — it helps React efficiently figure out which items changed
between renders.

```jsx
        {/* amount label */}
        <text
          x={jugWidth / 2}
          y={jugHeight / 2}
          textAnchor="middle"
          fontSize="18"
          fontWeight="700"
          fill={pct > 0.4 ? "#0a0e17" : "var(--text)"}
          fontFamily="'JetBrains Mono', monospace"
          style={{ transition: "fill 0.3s ease" }}
        >
          {amount}L
        </text>
```
An SVG `<text>` element showing the current liter amount, centered in the
jug. `fill={pct > 0.4 ? "#0a0e17" : "var(--text)"}` — a small readability
trick: once the jug is more than 40% full (water rising behind the text),
switch the text color to dark so it stays legible against the light-blue
water instead of blending into the dark background. `{amount}L` inside the
tag is JSX's way of inserting a dynamic value into the rendered content —
anything inside `{}` in JSX's "children" position is evaluated as JS.

```jsx
      </svg>
      <div style={{ fontSize: "12px", color: "var(--text-dim)", fontWeight: 700 }}>
        Jug {label}
      </div>
```
Closes the SVG, then a plain label below it showing "Jug A" / "Jug B" / "Jug C".

```jsx
      <input
        type="number"
        min="1"
        max="20"
        value={capacityInput}
        onChange={(e) => onCapacityChange(Number(e.target.value))}
        style={{ ... }}
      />
```
A **controlled input** — its `value` is driven entirely by React state
(`capacityInput`, passed down from the parent), not by the browser's own
internal input state. `onChange={(e) => onCapacityChange(Number(e.target.value))}`
fires every time the user types: `e` is the browser's change event,
`e.target.value` is the raw text typed (always a string), `Number(...)`
converts it to a numeric type, and `onCapacityChange` (a function passed in
as a prop) is called with that number — bubbling the change back up to the
parent component, which is what actually updates state (see
`handleCapacityChange` below).

```jsx
      <div style={{ fontSize: "9px", color: "var(--text-dim)" }}>capacity (L)</div>
    </div>
  );
}
```
A small caption label, then closing tags for the outer `<div>`, the
`return (...)`, and the function itself.

---

## `WaterJugVisualizer()` — the main component, lines 174–511

```jsx
export default function WaterJugVisualizer() {
```
`export default` marks this as the file's main export — what you import
elsewhere via `import WaterJugVisualizer from "./WaterJugVisualizer"`.

### State declarations — lines 175–183

```jsx
  const [capacities, setCapacities] = useState([8, 5, 3]);
  const [target, setTarget] = useState(4);
  const [amounts, setAmounts] = useState([0, 0, 0]);
  const [path, setPath] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | solved | no-solution | playing
  const [activeJugs, setActiveJugs] = useState([]);
  const [speed, setSpeed] = useState(900);
  const playRef = useRef(false);
```
Each `useState(initialValue)` call returns a pair: `[currentValue, setterFunction]`,
destructured via array syntax. Calling the setter (e.g. `setAmounts(...)`)
tells React "re-render this component with this new value" — this is the
mechanism that drives every visual update, including the water animation
(changing `amounts` re-renders `<Jug>` with new props, which changes the
SVG's `y`/`height`, which the CSS `transition` then animates smoothly).

- `capacities` — current jug sizes, editable via the number inputs.
- `target` — the liters the user wants to measure.
- `amounts` — the *current* water level in each jug (this is what's actually drawn).
- `path` — the full BFS solution once solved (or `null` before solving).
- `stepIndex` — which step of the path we're currently displaying.
- `status` — a simple state machine controlling which buttons are enabled/visible.
- `activeJugs` — which jug index/indices should glow, based on the current step's move.
- `speed` — milliseconds between animation steps, controlled by the slider.
- `playRef = useRef(false)` — **not** `useState`, deliberately. This is a flag checked/set from inside a `setTimeout` chain (the animation loop below); using a `ref` here (rather than state) avoids stale-closure bugs, since `.current` always reads the latest value immediately, whereas a `useState` value captured inside a callback can be "frozen" at the value it had when that callback was created.

### `handleCapacityChange` — lines 185–192

```jsx
  const handleCapacityChange = (i, val) => {
    if (status === "playing") return;
    setCapacities((c) => {
      const next = [...c];
      next[i] = Math.max(1, val || 1);
      return next;
    });
  };
```
Called when a jug's capacity input changes. `if (status === "playing") return;`
blocks edits mid-animation. `setCapacities((c) => {...})` uses the
**functional update** form — instead of passing a new value directly, you
pass a function that receives the *previous* state (`c`) and returns the
next state. This is safer when the new value depends on the old one. Inside:
copy the array, set index `i` to `Math.max(1, val || 1)` — `val || 1` falls
back to `1` if `val` is `0`/`NaN`/falsy (e.g. the user cleared the input box),
and `Math.max(1, ...)` additionally guards against negative numbers, so
capacity never drops below 1.

### `handleSolve` — lines 194–208

```jsx
  const handleSolve = () => {
    playRef.current = false;
    const result = solveWaterJug([0, 0, 0], target, capacities);
    if (!result) {
      setStatus("no-solution");
      setPath(null);
      setAmounts([0, 0, 0]);
      return;
    }
    setPath(result);
    setStepIndex(0);
    setAmounts(result[0].state);
    setStatus("solved");
    setActiveJugs([]);
  };
```
Runs when the "Solve with BFS" button is clicked. `playRef.current = false`
stops any animation currently in progress. `solveWaterJug([0,0,0], target, capacities)`
runs the algorithm explained earlier, starting from all-empty jugs.
`if (!result)` — `null` is falsy in JS, so this catches the "unreachable"
case and sets `status` to `"no-solution"`, resetting the jugs to empty.
Otherwise: store the full `path`, reset to `stepIndex = 0`, set the jugs to
the very first step's state (`result[0].state`), mark `status` as `"solved"`,
and clear any active-jug highlighting.

### `goToStep` — lines 210–219

```jsx
  const goToStep = useCallback((idx, p) => {
    const seq = p || path;
    if (!seq || idx < 0 || idx >= seq.length) return;
    setStepIndex(idx);
    setAmounts(seq[idx].state);
    const step = seq[idx];
    if (step.type === "pour") setActiveJugs([step.from, step.to]);
    else if (step.jug !== undefined) setActiveJugs([step.jug]);
    else setActiveJugs([]);
  }, [path]);
```
Wrapped in `useCallback(fn, [path])` — memoizes this function so it isn't
recreated every render, only when `path` changes (its one dependency).
`const seq = p || path;` — allows an optional second argument `p` to
override which path to use (needed because, as we'll see in `handlePlay`,
the animation loop calls this with the freshly-solved path directly, to
avoid relying on React state that might not have updated yet inside the
same synchronous function call). Bounds-checks `idx`, then:
- Updates `stepIndex` and `amounts` — this is what makes the jugs visually update to this step (via the `<Jug>` props → SVG → CSS transition chain).
- Reads the step's `type` to decide which jug(s) to highlight: both `from`/`to` for a pour, just `jug` for a fill/empty, or none.

### `handlePlay` — lines 221–239

```jsx
  const handlePlay = () => {
    if (!path || status === "playing") return;
    playRef.current = true;
    setStatus("playing");
    let i = stepIndex >= path.length - 1 ? 0 : stepIndex;

    const tick = () => {
      if (!playRef.current) return;
      goToStep(i, path);
      i++;
      if (i >= path.length) {
        playRef.current = false;
        setStatus("solved");
        return;
      }
      setTimeout(tick, speed);
    };
    tick();
  };
```
Runs when "Animate" is clicked. Guards against playing with no solved path,
or double-playing. `playRef.current = true` flips the flag that `tick()`
checks each iteration — this is the on/off switch for the whole loop.
`let i = stepIndex >= path.length - 1 ? 0 : stepIndex;` — if you're already
at (or past) the last step, restart from `0`; otherwise resume from wherever
you paused.

`tick` is a **recursive `setTimeout` loop** — the standard JS pattern for
"do something, wait, then do it again," used instead of `setInterval` because
it naturally supports being stopped mid-flight and having a dynamic delay:
1. `if (!playRef.current) return;` — bail out immediately if paused/reset.
2. `goToStep(i, path);` — jump the visuals to step `i`.
3. `i++;` — advance to the next step for *next* time.
4. If we've gone past the last step, stop and mark `status` as `"solved"` (finished, but not "idle" — the completed path stays visible).
5. Otherwise, `setTimeout(tick, speed)` schedules this same function to run again after `speed` milliseconds — creating the step-by-step animation rhythm.

`tick();` at the end kicks off the very first iteration immediately.

### `handlePause` — lines 241–244

```jsx
  const handlePause = () => {
    playRef.current = false;
    setStatus("solved");
  };
```
Sets the flag that stops the `tick()` loop on its next check, and returns
status to `"solved"` (paused, with the solution still available to resume or step through manually).

### `handleReset` — lines 246–253

```jsx
  const handleReset = () => {
    playRef.current = false;
    setPath(null);
    setStepIndex(0);
    setAmounts([0, 0, 0]);
    setStatus("idle");
    setActiveJugs([]);
  };
```
Stops any animation and clears every piece of state back to its initial values — a full reset of the visualizer.

### Derived value — line 255

```jsx
  const currentStep = path ? path[stepIndex] : null;
```
Not state — just a plain variable recomputed fresh on every render:
whatever step object is currently being displayed, or `null` if nothing's solved yet. Used below to show the "current move" text.

---

## The rendered JSX — lines 257–511

```jsx
  return (
    <div
      style={{
        "--bg": "#0a0e17",
        "--surface": "#121a2b",
        ...
        "--text-dim": "#5c6b8a",
        background: "var(--bg)",
        color: "var(--text)",
        ...
      }}
    >
```
The outer wrapper `<div>` defines a set of **CSS custom properties**
(variables) directly in its inline `style` object — keys starting with `--`
are CSS's syntax for custom properties. Every other element in the
component then references these via `var(--name)` instead of hardcoding
colors, so the whole theme can be changed by editing just this one block.

### Header — lines 279–286

```jsx
      <div style={{ marginBottom: "18px" }}>
        <div style={{ fontSize: "11px", letterSpacing: "3px", color: "var(--accent)", marginBottom: "4px" }}>
          STATE SPACE SEARCH // BFS
        </div>
        <h1 style={{ fontSize: "22px", margin: 0, fontWeight: 700 }}>
          3 Water Jug Problem
        </h1>
      </div>
```
Plain static header text — a small eyebrow label and the title.

### Config row — lines 289–406

```jsx
      <div style={{ display: "flex", gap: "16px", ... }}>
        <span style={{ color: "var(--text-dim)" }}>TARGET (any jug)</span>
        <input
          type="number"
          min="1"
          value={target}
          onChange={(e) => setTarget(Number(e.target.value))}
          disabled={status === "playing"}
          style={{ ... }}
        />
```
Another controlled input, same pattern as the capacity inputs: `value={target}`
ties it to state, `onChange` parses the typed text back into a number and
updates state. `disabled={status === "playing"}` greys it out and blocks
edits while an animation is running.

```jsx
        <button
          onClick={handleSolve}
          disabled={status === "playing"}
          style={{ ... }}
        >
          ▶ Solve with BFS
        </button>
```
A button wiring `onClick` directly to the handler function defined earlier — this is React's standard event-handling pattern (pass a function reference, not a string, unlike old-school HTML `onclick="..."`).

```jsx
        {path && status !== "playing" && (
          <button onClick={handlePlay} style={{ ... }}>
            ⏵ Animate
          </button>
        )}
```
**Conditional rendering** using `&&`. In JS, `a && b` evaluates to `b` if
`a` is truthy, otherwise to `a` itself (which React simply doesn't render if
it's falsy). So this button only appears once `path` exists (truthy, meaning
a solution has been found) AND `status` isn't `"playing"`.

```jsx
        {status === "playing" && (
          <button onClick={handlePause} style={{ ... }}>
            ⏸ Pause
          </button>
        )}
```
Same pattern — the Pause button only renders while actively playing,
swapping in place of the Animate button (never both shown at once).

```jsx
        <button onClick={handleReset} style={{ ... }}>
          Reset
        </button>
```
Always visible, wired to the reset handler.

```jsx
        {path && (
          <div style={{ marginLeft: "auto", ... }}>
            <span style={{ color: "var(--text-dim)" }}>SPEED</span>
            <input
              type="range"
              min="200"
              max="1800"
              value={1900 - speed}
              onChange={(e) => setSpeed(1900 - Number(e.target.value))}
              style={{ accentColor: "var(--accent)" }}
            />
          </div>
        )}
```
Speed slider, only shown once a path exists. `value={1900 - speed}` and the
inverse subtraction in `onChange` **flip the slider's direction** — so
dragging right (visually, toward "faster") actually *decreases* the stored
`speed` value (which is a delay in milliseconds — smaller delay = faster
animation), even though the underlying `<input type="range">` itself always
reports increasing numbers as you drag right.

### Status banner — lines 409–413

```jsx
      {status === "no-solution" && (
        <div style={{ background: "rgba(251,113,133,0.1)", ... }}>
          No solution exists for target {target}L with jugs {capacities.join("L, ")}L. Try a different target or capacities.
        </div>
      )}
```
Only rendered when `status === "no-solution"`. `{capacities.join("L, ")}`
turns the array `[8,5,3]` into the string `"8L, 5L, 3"` — JS's `.join()` is
the equivalent of Python's `", ".join(...)`, just called as a method on the
array instead of the separator string.

### Jugs display — lines 416–440

```jsx
      <div style={{ display: "flex", gap: "18px" }}>
        <div style={{ display: "flex", gap: "28px", ... }}>
          {LABELS.map((label, i) => (
            <Jug
              key={label}
              label={label}
              capacity={capacities[i]}
              amount={amounts[i]}
              capacityInput={capacities[i]}
              onCapacityChange={(v) => handleCapacityChange(i, v)}
              active={activeJugs.includes(i)}
            />
          ))}
        </div>
```
`LABELS.map((label, i) => (...))` — JS's `.map()` transforms each array
element into a piece of JSX, exactly the mechanism React uses to render
lists. For each of the 3 labels (`"A"`, `"B"`, `"C"`), it renders one
`<Jug>` component, passing down: which capacity/amount belongs to it (by
index `i`), a callback that reports capacity changes back up with the
correct index baked in (`(v) => handleCapacityChange(i, v)` — a closure
capturing `i`), and whether it should currently glow (`activeJugs.includes(i)`).
`key={label}` is React's required list-item identifier, same role as
`key={i}` seen earlier.

### Move log / stats panel — lines 443–507

```jsx
        <div style={{ flex: 1, minWidth: "220px", ... }}>
          <div style={{ ... }}>┌─ CURRENT MOVE</div>
          <div style={{ ..., color: "var(--amber)", minHeight: "20px" }}>
            {currentStep ? currentStep.move : "—"}
          </div>
```
Displays the description of whatever step is currently active, falling back to an em-dash if nothing's solved yet.

```jsx
          <div style={{ ... }}>┌─ PROGRESS</div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--text-dim)" }}>step</span>
            <span style={{ fontWeight: 700 }}>{path ? `${stepIndex} / ${path.length - 1}` : "—"}</span>
          </div>
```
Shows "current step / total steps" as a small progress readout.

```jsx
          {path && (
            <div style={{ ... maxHeight: "220px", ... }}>
              {path.map((step, idx) => (
                <div
                  key={idx}
                  onClick={() => status !== "playing" && goToStep(idx)}
                  style={{
                    ...
                    background: idx === stepIndex ? "rgba(124,140,248,0.15)" : "transparent",
                    color: idx === stepIndex ? "var(--accent)" : "var(--text-dim)",
                    ...
                  }}
                >
                  <span>{idx}. {step.move}</span>
                  <span>({step.state.join(",")})</span>
                </div>
              ))}
            </div>
          )}
```
The full scrollable move list. `path.map((step, idx) => ...)` renders one
row per step. `onClick={() => status !== "playing" && goToStep(idx)}` —
clicking a row jumps directly to that step, but only if not currently
animating (blocking manual jumps mid-playback would otherwise fight with
the running `tick()` loop). The current row is visually highlighted by
comparing `idx === stepIndex` and swapping in the accent color/background.
`step.state.join(",")` prints the jug amounts as e.g. `"0,5,0"`.

```jsx
          <div style={{ ... }}>
            Click any step in the list to jump to it directly.
          </div>
        </div>
      </div>
    </div>
  );
}
```
A small hint label, then closing tags all the way back out to the
component's top-level `<div>`, closing the `return (...)` statement and the
function itself.
