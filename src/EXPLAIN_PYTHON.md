# EXPLAIN_PYTHON.md — `water_jug_solver.py`, line by line

This walks through **every line** of `water_jug_solver.py` in order. Line
numbers match the file exactly, so you can follow along side by side.

---

## Lines 1–40 — Module docstring

```python
"""
3 Water Jug Problem — solved using Breadth-First Search (BFS)
...
"""
```
A triple-quoted string at the very top of a file is Python's convention for
a **module docstring** — it documents what the file does before any code
runs. It isn't executed as an instruction; Python just stores it as the
module's `__doc__` metadata. Everything from line 1 to line 40 is this one
string, explaining the problem, what a "state" means, the 3 allowed moves,
and why BFS is the right algorithm. This is for humans reading the file —
it has zero effect on program behavior.

---

## Line 42 — Import

```python
from collections import deque
```
Imports `deque` (double-ended queue) from Python's built-in `collections`
module. We use it as our BFS queue because `deque.popleft()` runs in O(1)
time — a plain Python `list.pop(0)` would be O(n), slowing the search down
as the queue grows.

---

## Lines 48–50 — Configuration constants

```python
CAPACITIES = (8, 5, 3)   # (capacity of Jug A, Jug B, Jug C)
TARGET = 4                # the amount of water we want in ANY jug
START_STATE = (0, 0, 0)   # all jugs start empty
```
- `CAPACITIES` — a tuple holding each jug's maximum capacity in liters. Index 0 = Jug A, index 1 = Jug B, index 2 = Jug C.
- `TARGET` — the amount of water we're trying to measure into any single jug.
- `START_STATE` — the initial state of the world: all three jugs at 0 liters. Written as a **tuple** (not a list) because tuples are immutable and hashable, which lets us store them directly in a `set()` for the `visited` check later.

These are placed as module-level constants (not hardcoded inside functions) specifically so you can edit them here without touching any algorithm code.

---

## `get_next_states()` function — lines 56–97

```python
def get_next_states(state, capacities):
```
Defines a function taking the current `state` (a 3-tuple) and the jug
`capacities`, and returning every state reachable in exactly one move.

```python
    """
    Given a state (a, b, c), generate every state reachable in ONE move.

    Returns a list of (next_state, move_description) tuples so we can
    both search AND explain the solution afterwards.
    """
```
A **function docstring** — same idea as the module docstring, but scoped to
this function. Accessible via `get_next_states.__doc__` if needed; otherwise
just documentation for readers.

```python
    moves = []
```
An empty list that will collect every possible `(next_state, move_description)` pair generated below.

```python
    n = len(state)
```
`n` = number of jugs (3 in our case). Using `len(state)` instead of hardcoding `3` means this function would still work correctly if you changed the project to 2 or 4 jugs.

```python
    for i in range(n):
```
Outer loop: `i` takes values `0, 1, 2` — one iteration per jug, treating jug `i` as the "active" jug for fill/empty, and as the pour *source* below.

### Move 1: Fill jug `i` — lines 67–71

```python
        # --- Move 1: FILL jug i completely ---------------------------
        if state[i] != capacities[i]:
```
Only generate a "fill" move if jug `i` isn't already full — filling an already-full jug produces no new state, so skipping it keeps the search efficient.

```python
            new_state = list(state)
```
Tuples are immutable in Python — you can't do `state[i] = capacities[i]` directly. So we convert the tuple to a `list` first, which *can* be mutated.

```python
            new_state[i] = capacities[i]
```
Set jug `i` to its maximum capacity — this is the "fill" operation.

```python
            moves.append((tuple(new_state), f"Fill Jug {chr(65+i)}"))
```
Convert `new_state` back to a tuple (so it stays hashable/comparable later) and append `(next_state, description)` to `moves`. `chr(65+i)` converts the jug index to a letter: `chr(65)` = `'A'`, `chr(66)` = `'B'`, `chr(67)` = `'C'` (65 is the ASCII/Unicode code point for `'A'`). This is how the code labels jugs A/B/C without a separate lookup list.

### Move 2: Empty jug `i` — lines 73–77

```python
        # --- Move 2: EMPTY jug i completely ---------------------------
        if state[i] != 0:
```
Only generate an "empty" move if jug `i` currently has water — emptying an already-empty jug is a no-op.

```python
            new_state = list(state)
            new_state[i] = 0
            moves.append((tuple(new_state), f"Empty Jug {chr(65+i)}"))
```
Same pattern as Fill: copy to a mutable list, set jug `i` to `0`, convert back to a tuple, and record the move.

### Move 3: Pour jug `i` → jug `j` — lines 79–95

```python
        # --- Move 3: POUR jug i -> jug j -------------------------------
        for j in range(n):
```
Inner loop: for the current source jug `i`, try pouring into every other jug `j`.

```python
            if i == j:
                continue
```
Skip pouring a jug into itself — meaningless. `continue` jumps straight to the next loop iteration.

```python
            if state[i] == 0 or state[j] == capacities[j]:
                # nothing to pour, or destination already full
                continue
```
Two conditions that make a pour pointless, checked together with `or`:
- `state[i] == 0` — source jug is empty, nothing to pour out.
- `state[j] == capacities[j]` — destination jug is already full, nothing can be added.

If either is true, skip this `(i, j)` pair.

```python
            # Pour the smaller of: (what's available) or (space left)
            amount_to_pour = min(state[i], capacities[j] - state[j])
```
The core physics of a pour: you can pour at most **whatever is currently in jug i** (`state[i]`), but never more than **the empty space remaining in jug j** (`capacities[j] - state[j]`). `min()` picks whichever constraint is tighter — this single line correctly captures both "pour until source is empty" and "pour until destination is full."

```python
            new_state = list(state)
            new_state[i] -= amount_to_pour
            new_state[j] += amount_to_pour
```
Copy state to a mutable list, subtract the poured amount from the source jug, add it to the destination jug. Water is conserved — nothing is created or destroyed.

```python
            moves.append(
                (tuple(new_state), f"Pour Jug {chr(65+i)} -> Jug {chr(65+j)}")
            )
```
Record this pour as a `(next_state, description)` pair, same pattern as the other two move types. The parentheses/line break here is just formatting — Python allows splitting a function call across multiple lines as long as it's inside brackets.

```python
    return moves
```
After both loops finish (all jugs tried as source, all pairs tried for pouring), return the full list of every valid next state from the given `state`.

---

## `solve_water_jug()` function — lines 103–135

```python
def solve_water_jug(start_state, target, capacities):
```
The core BFS algorithm. Takes the starting state, the target amount, and the jug capacities; returns the shortest move sequence (or `None` if unreachable).

```python
    """
    Standard BFS over the state graph.
    ...
    """
```
Function docstring explaining the three key data structures used below (`queue`, `visited`, `parent`) before you even see the code — useful for a reader (or examiner) skimming quickly.

```python
    if target in start_state:
        return [(start_state, "Start")]
```
Edge case: if the target is already present in the starting state (e.g. target = 0, and every jug starts at 0), no search is needed — return immediately with a single-step "path" containing just the start state.

```python
    queue = deque([start_state])
```
Initialize the BFS queue with a **list containing one item**: the start state. `deque([...])` builds a deque from that list.

```python
    visited = {start_state}
```
A `set` containing states we've already discovered (queued or processed). Curly braces `{start_state}` create a set literal with one element — sets give O(1) average-time membership checks (`in`), which is why we use a `set` here instead of a `list`.

```python
    parent = {start_state: (None, None)}
```
A dictionary mapping `state -> (previous_state, move_that_led_here)`. The start state maps to `(None, None)` since it has no predecessor — this is the base case for path reconstruction later.

```python
    while queue:
```
Loop while the queue is non-empty. In Python, an empty `deque` is falsy and a non-empty one is truthy, so `while queue:` is idiomatic for "while there are still states to process."

```python
        current = queue.popleft()   # FIFO pop -> breadth-first order
```
Remove and return the **front** item of the queue. This is what makes the search breadth-first: items are processed in the exact order they were discovered (First In, First Out), so all states at "distance 1" from start are fully processed before any state at "distance 2" begins.

```python
        for next_state, move in get_next_states(current, capacities):
```
For the state we just popped, generate every state reachable in one move (calling the function explained above), and loop over each `(next_state, move)` pair.

```python
            if next_state in visited:
                continue
```
If we've already discovered this state before (via some other path), skip it — this is what prevents infinite loops (e.g. repeatedly filling and emptying the same jug) and redundant work.

```python
            visited.add(next_state)
            parent[next_state] = (current, move)
```
Mark `next_state` as discovered, and record how we got there: `current` is the state we came from, `move` is the action that produced `next_state`. This is what lets us reconstruct the full path later.

```python
            if target in next_state:
                return reconstruct_path(parent, next_state)
```
Goal check: if the target amount appears anywhere in `next_state` (any of the 3 jug values), we've found a solution. Because this is BFS, the **first** time we reach any state containing the target is guaranteed to be via the shortest possible path — so we can return immediately without exploring further.

```python
            queue.append(next_state)
```
If `next_state` wasn't the goal, add it to the back of the queue so it will be expanded later (once all states discovered before it have been processed — maintaining breadth-first order).

```python
    return None  # target is unreachable with these jug sizes
```
If the `while` loop exits naturally (queue became empty without ever finding the target), every reachable state has been examined and none contained the target — so it's provably unreachable with these jug capacities. Return `None` to signal "no solution."

---

## `reconstruct_path()` function — lines 138–147

```python
def reconstruct_path(parent, goal_state):
```
Takes the `parent` map built during BFS and the state where the target was found; rebuilds the full sequence of moves from start to goal.

```python
    """Walk backwards through the parent map to build the move sequence."""
```
One-line docstring — short functions often just get a single summary sentence.

```python
    path = []
```
Will hold `(state, move)` pairs in order from start to goal.

```python
    state = goal_state
```
Start the walk-back from the goal state we just found.

```python
    while state is not None:
```
Keep walking backward until we hit the start state, whose `parent` entry is `(None, None)` (set on line 118) — that `None` is our stopping signal.

```python
        prev_state, move = parent[state]
```
Look up how we arrived at the current `state`: unpack the stored tuple into `prev_state` (what came before) and `move` (the action taken).

```python
        path.append((state, move))
```
Record this `(state, move)` pair. Note: we're appending in **backward** order right now (goal first, start last) — that's fixed on the next line.

```python
        state = prev_state
```
Step backward: now examine the state that led to the one we just processed. This is what drives the `while` loop toward `None` (the start state's marker).

```python
    path.reverse()
```
Since we built `path` by walking backward from goal to start, it's currently in reverse order. `.reverse()` flips it in place so it reads start → ... → goal, matching how a human would want to read the solution.

```python
    return path
```
Return the ordered list of `(state, move)` pairs — this is what `solve_water_jug()` hands back to the caller.

---

## `print_solution()` function — lines 153–168

```python
def print_solution(path, capacities, target):
```
Takes the solved path (or `None`), the jug capacities, and the target; formats and prints everything to the console. Purely for display — has no effect on the algorithm.

```python
    labels = [chr(65 + i) for i in range(len(capacities))]
```
A **list comprehension**: builds `['A', 'B', 'C']` by converting each index `0, 1, 2` to its letter via `chr(65 + i)` (same trick as in `get_next_states`). This means the labels automatically adjust if you add a 4th jug.

```python
    print(f"Jugs: " + ", ".join(f"{l}={c}L" for l, c in zip(labels, capacities)))
```
Builds a summary line like `Jugs: A=8L, B=5L, C=3L`. `zip(labels, capacities)` pairs up `('A', 8), ('B', 5), ('C', 3)`; the generator expression `f"{l}={c}L" for l, c in ...` formats each pair; `", ".join(...)` glues them together with commas.

```python
    print(f"Target: {target}L in any jug\n")
```
Prints the target amount. The `\n` inside the f-string adds an extra blank line after this, for visual spacing before the results.

```python
    if path is None:
        print("No solution exists for this target with these jug capacities.")
        print("(Tip: a target is only reachable if it's expressible as a")
        print(" combination of the jug capacities — related to their GCD.)")
        return
```
If `solve_water_jug()` returned `None` (unreachable target), print an explanation (including the GCD hint from the theory) and `return` early — skip the rest of the function since there's no path to print.

```python
    print(f"Solved in {len(path) - 1} moves:\n")
```
`len(path)` counts every entry including the starting state, so `len(path) - 1` gives the actual number of *moves* taken (a path of `[start, step1, step2]` is 2 moves, but has 3 entries).

```python
    for step, (state, move) in enumerate(path):
```
`enumerate(path)` yields `(0, path[0]), (1, path[1]), ...` — pairing each entry with its index. We further unpack each entry's `(state, move)` tuple directly in the loop header, so `step` = the step number, `state` = the jug amounts, `move` = the description.

```python
        state_str = ", ".join(f"{l}={v}" for l, v in zip(labels, state))
```
Same pattern as the `Jugs:` line above — builds a string like `A=0, B=5, C=0` for this particular step's state.

```python
        move_label = move if move else "Start"
```
A **conditional expression** (ternary). The very first entry in `path` has `move = None` (set back on line 82 in the React version / here it comes from the initial `(start_state, "Start")` — actually in this Python version the first tuple already has the string `"Start"` from `reconstruct_path`'s base case, but this line defends against any `None`/falsy move value being printed literally as `None`). If `move` is truthy, use it; otherwise fall back to the string `"Start"`.

```python
        print(f"  Step {step:>2}: {move_label:<22} -> ({state_str})")
```
Prints one formatted line per step. The format-spec mini-language is doing alignment here:
- `{step:>2}` — right-align `step` within a 2-character-wide field (so step `9` and step `10` line up).
- `{move_label:<22}` — left-align `move_label` within a 22-character-wide field, padding with spaces, so the `->` arrows all line up in a column regardless of how long the move description is.

---

## Lines 174–176 — Entry point

```python
if __name__ == "__main__":
```
A standard Python idiom. `__name__` is a special variable Python sets automatically: it equals `"__main__"` only when this file is **run directly** (`python water_jug_solver.py`), and equals the module's name if this file is instead **imported** by another script. This guard means the code below only runs when you execute the file directly — not if someone imports `get_next_states` or `solve_water_jug` from this file into their own program.

```python
    solution_path = solve_water_jug(START_STATE, TARGET, CAPACITIES)
```
Runs the full BFS search using the configuration constants defined at the top of the file (lines 48–50), storing the result (a path, or `None`).

```python
    print_solution(solution_path, CAPACITIES, TARGET)
```
Passes the result to the display function, which prints everything to the console.
