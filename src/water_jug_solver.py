"""
3 Water Jug Problem — solved using Breadth-First Search (BFS)
----------------------------------------------------------------
AI Individual Project

PROBLEM
-------
Given 3 jugs with fixed capacities and unlimited water from a tap,
find the minimum sequence of moves needed to measure out an exact
target amount of water in ANY one of the jugs.

STATE
-----
A "state" is simply a snapshot of how much water is currently in
each jug, represented as a tuple: (amount_in_A, amount_in_B, amount_in_C)

The starting state is always (0, 0, 0) — all jugs empty.
We are searching for ANY state where target_amount appears in the tuple.

MOVES (allowed operations)
---------------------------
From any state, at every jug pair (i, j) where i != j, we can:
  1. FILL jug i completely from the tap
  2. EMPTY jug i completely (pour it all out)
  3. POUR from jug i into jug j, until either:
        - jug i becomes empty, OR
        - jug j becomes full
     whichever happens first

WHY BFS?
--------
Each state is a node, and each valid move is an edge to a new state.
This turns the puzzle into a graph-search problem identical in shape
to grid pathfinding. Since every move has equal "cost" (1 move),
BFS is guaranteed to find the path with the FEWEST moves — exactly
like it finds the shortest path on an unweighted grid.

Run:
    python water_jug_solver.py
"""

from collections import deque


# ----------------------------------------------------------------------
# Configuration — edit these to try different jug sizes / targets
# ----------------------------------------------------------------------
CAPACITIES = (8, 5, 3)   # (capacity of Jug A, Jug B, Jug C)
TARGET = 4                # the amount of water we want in ANY jug
START_STATE = (0, 0, 0)   # all jugs start empty


# ----------------------------------------------------------------------
# Move generation
# ----------------------------------------------------------------------
def get_next_states(state, capacities):
    """
    Given a state (a, b, c), generate every state reachable in ONE move.

    Returns a list of (next_state, move_description) tuples so we can
    both search AND explain the solution afterwards.
    """
    moves = []
    n = len(state)

    for i in range(n):
        # --- Move 1: FILL jug i completely ---------------------------
        if state[i] != capacities[i]:
            new_state = list(state)
            new_state[i] = capacities[i]
            moves.append((tuple(new_state), f"Fill Jug {chr(65+i)}"))

        # --- Move 2: EMPTY jug i completely ---------------------------
        if state[i] != 0:
            new_state = list(state)
            new_state[i] = 0
            moves.append((tuple(new_state), f"Empty Jug {chr(65+i)}"))

        # --- Move 3: POUR jug i -> jug j -------------------------------
        for j in range(n):
            if i == j:
                continue
            if state[i] == 0 or state[j] == capacities[j]:
                # nothing to pour, or destination already full
                continue

            # Pour the smaller of: (what's available) or (space left)
            amount_to_pour = min(state[i], capacities[j] - state[j])

            new_state = list(state)
            new_state[i] -= amount_to_pour
            new_state[j] += amount_to_pour
            moves.append(
                (tuple(new_state), f"Pour Jug {chr(65+i)} -> Jug {chr(65+j)}")
            )

    return moves


# ----------------------------------------------------------------------
# BFS search
# ----------------------------------------------------------------------
def solve_water_jug(start_state, target, capacities):
    """
    Standard BFS over the state graph.

    - `queue` holds states waiting to be expanded (FIFO -> breadth-first)
    - `visited` prevents revisiting the same state (avoids infinite loops,
       e.g. Fill A -> Empty A -> Fill A -> ... forever)
    - `parent` maps state -> (previous_state, move_description) so we can
       walk backwards from the goal to reconstruct the full solution path
    """
    if target in start_state:
        return [(start_state, "Start")]

    queue = deque([start_state])
    visited = {start_state}
    parent = {start_state: (None, None)}

    while queue:
        current = queue.popleft()   # FIFO pop -> breadth-first order

        for next_state, move in get_next_states(current, capacities):
            if next_state in visited:
                continue

            visited.add(next_state)
            parent[next_state] = (current, move)

            if target in next_state:
                return reconstruct_path(parent, next_state)

            queue.append(next_state)

    return None  # target is unreachable with these jug sizes


def reconstruct_path(parent, goal_state):
    """Walk backwards through the parent map to build the move sequence."""
    path = []
    state = goal_state
    while state is not None:
        prev_state, move = parent[state]
        path.append((state, move))
        state = prev_state
    path.reverse()
    return path


# ----------------------------------------------------------------------
# Display helpers
# ----------------------------------------------------------------------
def print_solution(path, capacities, target):
    labels = [chr(65 + i) for i in range(len(capacities))]
    print(f"Jugs: " + ", ".join(f"{l}={c}L" for l, c in zip(labels, capacities)))
    print(f"Target: {target}L in any jug\n")

    if path is None:
        print("No solution exists for this target with these jug capacities.")
        print("(Tip: a target is only reachable if it's expressible as a")
        print(" combination of the jug capacities — related to their GCD.)")
        return

    print(f"Solved in {len(path) - 1} moves:\n")
    for step, (state, move) in enumerate(path):
        state_str = ", ".join(f"{l}={v}" for l, v in zip(labels, state))
        move_label = move if move else "Start"
        print(f"  Step {step:>2}: {move_label:<22} -> ({state_str})")


# ----------------------------------------------------------------------
# Main
# ----------------------------------------------------------------------
if __name__ == "__main__":
    solution_path = solve_water_jug(START_STATE, TARGET, CAPACITIES)
    print_solution(solution_path, CAPACITIES, TARGET)
