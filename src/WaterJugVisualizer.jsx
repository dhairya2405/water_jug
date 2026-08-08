// import React, { useState, useRef, useCallback } from "react";

// // ---------------------------------------------------------------------------
// // This component reuses the exact same BFS logic as water_jug_solver.py,
// // just written in JS so it can drive the animation. See that file's
// // comments for a full breakdown of WHY each part works — the structure
// // here mirrors it 1:1 (getNextStates <-> get_next_states, solve <-> solve_water_jug)
// // ---------------------------------------------------------------------------

// const LABELS = ["A", "B", "C"];

// // Generates every state reachable from `state` in exactly one move,
// // along with a human-readable description of that move.
// function getNextStates(state, capacities) {
//   const moves = [];
//   const n = state.length;

//   for (let i = 0; i < n; i++) {
//     // Fill jug i completely
//     if (state[i] !== capacities[i]) {
//       const next = [...state];
//       next[i] = capacities[i];
//       moves.push({ state: next, move: `Fill Jug ${LABELS[i]}`, type: "fill", jug: i });
//     }
//     // Empty jug i completely
//     if (state[i] !== 0) {
//       const next = [...state];
//       next[i] = 0;
//       moves.push({ state: next, move: `Empty Jug ${LABELS[i]}`, type: "empty", jug: i });
//     }
//     // Pour jug i -> jug j
//     for (let j = 0; j < n; j++) {
//       if (i === j) continue;
//       if (state[i] === 0 || state[j] === capacities[j]) continue;
//       const amount = Math.min(state[i], capacities[j] - state[j]);
//       const next = [...state];
//       next[i] -= amount;
//       next[j] += amount;
//       moves.push({
//         state: next,
//         move: `Pour Jug ${LABELS[i]} -> Jug ${LABELS[j]}`,
//         type: "pour",
//         from: i,
//         to: j,
//       });
//     }
//   }
//   return moves;
// }

// // BFS: explores states level-by-level via a FIFO queue, guaranteeing the
// // shortest (fewest-move) sequence that reaches `target` in any jug.
// function solveWaterJug(start, target, capacities) {
//   if (start.includes(target)) return [{ state: start, move: "Start" }];

//   const key = (s) => s.join(",");
//   const queue = [start];
//   const visited = new Set([key(start)]);
//   const parent = new Map();
//   parent.set(key(start), null);

//   while (queue.length > 0) {
//     const current = queue.shift(); // FIFO -> breadth-first order

//     for (const { state: next, move, type, jug, from, to } of getNextStates(current, capacities)) {
//       const k = key(next);
//       if (visited.has(k)) continue;
//       visited.add(k);
//       parent.set(k, { state: current, move, type, jug, from, to });

//       if (next.includes(target)) {
//         // reconstruct path backwards
//         const path = [];
//         let cur = next;
//         let curKey = k;
//         while (curKey !== key(start)) {
//           const p = parent.get(curKey);
//           path.unshift({ state: cur, move: p.move, type: p.type, jug: p.jug, from: p.from, to: p.to });
//           cur = p.state;
//           curKey = key(cur);
//         }
//         path.unshift({ state: start, move: "Start" });
//         return path;
//       }
//       queue.push(next);
//     }
//   }
//   return null; // unreachable
// }

// // ---------------------------------------------------------------------------
// // Jug SVG component — draws a jug body + an animated water level rectangle.
// // Water height/y are CSS-transitioned so filling/pouring/emptying reads as
// // smooth motion rather than an instant jump.
// // ---------------------------------------------------------------------------
// function Jug({ label, capacity, amount, capacityInput, onCapacityChange, active, jugWidth = 90, jugHeight = 170 }) {
//   const pct = capacity > 0 ? amount / capacity : 0;
//   const waterHeight = pct * (jugHeight - 14);
//   const waterY = jugHeight - waterHeight - 6;

//   return (
//     <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
//       <svg width={jugWidth} height={jugHeight + 10} viewBox={`0 0 ${jugWidth} ${jugHeight + 10}`}>
//         {/* jug outline */}
//         <path
//           d={`M 10 6 L 10 ${jugHeight - 10} Q 10 ${jugHeight} 20 ${jugHeight} L ${jugWidth - 20} ${jugHeight} Q ${jugWidth - 10} ${jugHeight} ${jugWidth - 10} ${jugHeight - 10} L ${jugWidth - 10} 6`}
//           fill="none"
//           stroke={active ? "var(--accent)" : "var(--border)"}
//           strokeWidth={active ? 2.5 : 2}
//           style={{ transition: "stroke 0.2s ease" }}
//         />
//         {/* clipped water fill */}
//         <clipPath id={`clip-${label}`}>
//           <path
//             d={`M 10 6 L 10 ${jugHeight - 10} Q 10 ${jugHeight} 20 ${jugHeight} L ${jugWidth - 20} ${jugHeight} Q ${jugWidth - 10} ${jugHeight} ${jugWidth - 10} ${jugHeight - 10} L ${jugWidth - 10} 6 Z`}
//           />
//         </clipPath>
//         <rect
//           x="10"
//           y={waterY}
//           width={jugWidth - 20}
//           height={waterHeight}
//           fill="var(--water)"
//           clipPath={`url(#clip-${label})`}
//           style={{ transition: "y 0.6s cubic-bezier(.4,0,.2,1), height 0.6s cubic-bezier(.4,0,.2,1)" }}
//         />
//         {/* capacity tick lines */}
//         {Array.from({ length: capacity }, (_, i) => {
//           const y = jugHeight - 6 - ((i + 1) / capacity) * (jugHeight - 14);
//           return (
//             <line key={i} x1="10" y1={y} x2="16" y2={y} stroke="var(--text-dim)" strokeWidth="1" />
//           );
//         })}
//         {/* amount label */}
//         <text
//           x={jugWidth / 2}
//           y={jugHeight / 2}
//           textAnchor="middle"
//           fontSize="18"
//           fontWeight="700"
//           fill={pct > 0.4 ? "#0a0e17" : "var(--text)"}
//           fontFamily="'JetBrains Mono', monospace"
//           style={{ transition: "fill 0.3s ease" }}
//         >
//           {amount}L
//         </text>
//       </svg>
//       <div style={{ fontSize: "12px", color: "var(--text-dim)", fontWeight: 700 }}>
//         Jug {label}
//       </div>
//       <input
//         type="number"
//         min="1"
//         max="20"
//         value={capacityInput}
//         onChange={(e) => onCapacityChange(Number(e.target.value))}
//         style={{
//           width: "50px",
//           background: "var(--surface)",
//           border: "1px solid var(--border)",
//           borderRadius: "4px",
//           color: "var(--text)",
//           fontSize: "11px",
//           padding: "3px 4px",
//           textAlign: "center",
//           fontFamily: "inherit",
//         }}
//       />
//       <div style={{ fontSize: "9px", color: "var(--text-dim)" }}>capacity (L)</div>
//     </div>
//   );
// }

// export default function WaterJugVisualizer() {
//   const [capacities, setCapacities] = useState([8, 5, 3]);
//   const [target, setTarget] = useState(4);
//   const [amounts, setAmounts] = useState([0, 0, 0]);
//   const [path, setPath] = useState(null);
//   const [stepIndex, setStepIndex] = useState(0);
//   const [status, setStatus] = useState("idle"); // idle | solved | no-solution | playing
//   const [activeJugs, setActiveJugs] = useState([]);
//   const [speed, setSpeed] = useState(900);
//   const playRef = useRef(false);

//   const handleCapacityChange = (i, val) => {
//     if (status === "playing") return;
//     setCapacities((c) => {
//       const next = [...c];
//       next[i] = Math.max(1, val || 1);
//       return next;
//     });
//   };

//   const handleSolve = () => {
//     playRef.current = false;
//     const result = solveWaterJug([0, 0, 0], target, capacities);
//     if (!result) {
//       setStatus("no-solution");
//       setPath(null);
//       setAmounts([0, 0, 0]);
//       return;
//     }
//     setPath(result);
//     setStepIndex(0);
//     setAmounts(result[0].state);
//     setStatus("solved");
//     setActiveJugs([]);
//   };

//   const goToStep = useCallback((idx, p) => {
//     const seq = p || path;
//     if (!seq || idx < 0 || idx >= seq.length) return;
//     setStepIndex(idx);
//     setAmounts(seq[idx].state);
//     const step = seq[idx];
//     if (step.type === "pour") setActiveJugs([step.from, step.to]);
//     else if (step.jug !== undefined) setActiveJugs([step.jug]);
//     else setActiveJugs([]);
//   }, [path]);

//   const handlePlay = () => {
//     if (!path || status === "playing") return;
//     playRef.current = true;
//     setStatus("playing");
//     let i = stepIndex >= path.length - 1 ? 0 : stepIndex;

//     const tick = () => {
//       if (!playRef.current) return;
//       goToStep(i, path);
//       i++;
//       if (i >= path.length) {
//         playRef.current = false;
//         setStatus("solved");
//         return;
//       }
//       setTimeout(tick, speed);
//     };
//     tick();
//   };

//   const handlePause = () => {
//     playRef.current = false;
//     setStatus("solved");
//   };

//   const handleReset = () => {
//     playRef.current = false;
//     setPath(null);
//     setStepIndex(0);
//     setAmounts([0, 0, 0]);
//     setStatus("idle");
//     setActiveJugs([]);
//   };

//   const currentStep = path ? path[stepIndex] : null;

//   return (
//     <div
//       style={{
//         "--bg": "#0a0e17",
//         "--surface": "#121a2b",
//         "--border": "#1f2b45",
//         "--water": "#38bdf8",
//         "--accent": "#7c8cf8",
//         "--good": "#34d399",
//         "--bad": "#fb7185",
//         "--amber": "#f5b942",
//         "--text": "#dbe4f3",
//         "--text-dim": "#5c6b8a",
//         background: "var(--bg)",
//         color: "var(--text)",
//         fontFamily: "'JetBrains Mono', 'Space Mono', monospace",
//         padding: "28px",
//         borderRadius: "12px",
//         maxWidth: "1000px",
//         margin: "0 auto",
//       }}
//     >
//       <div style={{ marginBottom: "18px" }}>
//         <div style={{ fontSize: "11px", letterSpacing: "3px", color: "var(--accent)", marginBottom: "4px" }}>
//           STATE SPACE SEARCH // BFS
//         </div>
//         <h1 style={{ fontSize: "22px", margin: 0, fontWeight: 700 }}>
//           3 Water Jug Problem
//         </h1>
//       </div>

//       {/* Config row */}
//       <div
//         style={{
//           display: "flex",
//           gap: "16px",
//           alignItems: "center",
//           flexWrap: "wrap",
//           background: "var(--surface)",
//           border: "1px solid var(--border)",
//           borderRadius: "8px",
//           padding: "12px 16px",
//           marginBottom: "20px",
//           fontSize: "12px",
//         }}
//       >
//         <span style={{ color: "var(--text-dim)" }}>TARGET (any jug)</span>
//         <input
//           type="number"
//           min="1"
//           value={target}
//           onChange={(e) => setTarget(Number(e.target.value))}
//           disabled={status === "playing"}
//           style={{
//             width: "50px",
//             background: "var(--bg)",
//             border: "1px solid var(--border)",
//             borderRadius: "4px",
//             color: "var(--amber)",
//             fontWeight: 700,
//             padding: "5px",
//             textAlign: "center",
//             fontFamily: "inherit",
//           }}
//         />
//         <span style={{ color: "var(--text-dim)" }}>Liters</span>

//         <div style={{ width: "1px", height: "20px", background: "var(--border)" }} />

//         <button
//           onClick={handleSolve}
//           disabled={status === "playing"}
//           style={{
//             background: "var(--good)",
//             color: "#0a0e17",
//             border: "none",
//             borderRadius: "6px",
//             padding: "8px 16px",
//             fontWeight: 700,
//             fontFamily: "inherit",
//             cursor: "pointer",
//           }}
//         >
//           ▶ Solve with BFS
//         </button>

//         {path && status !== "playing" && (
//           <button
//             onClick={handlePlay}
//             style={{
//               background: "var(--accent)",
//               color: "#0a0e17",
//               border: "none",
//               borderRadius: "6px",
//               padding: "8px 16px",
//               fontWeight: 700,
//               fontFamily: "inherit",
//               cursor: "pointer",
//             }}
//           >
//             ⏵ Animate
//           </button>
//         )}
//         {status === "playing" && (
//           <button
//             onClick={handlePause}
//             style={{
//               background: "var(--bad)",
//               color: "#0a0e17",
//               border: "none",
//               borderRadius: "6px",
//               padding: "8px 16px",
//               fontWeight: 700,
//               fontFamily: "inherit",
//               cursor: "pointer",
//             }}
//           >
//             ⏸ Pause
//           </button>
//         )}

//         <button
//           onClick={handleReset}
//           style={{
//             background: "var(--bg)",
//             color: "var(--text-dim)",
//             border: "1px solid var(--border)",
//             borderRadius: "6px",
//             padding: "8px 12px",
//             fontFamily: "inherit",
//             cursor: "pointer",
//           }}
//         >
//           Reset
//         </button>

//         {path && (
//           <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
//             <span style={{ color: "var(--text-dim)" }}>SPEED</span>
//             <input
//               type="range"
//               min="200"
//               max="1800"
//               value={1900 - speed}
//               onChange={(e) => setSpeed(1900 - Number(e.target.value))}
//               style={{ accentColor: "var(--accent)" }}
//             />
//           </div>
//         )}
//       </div>

//       {/* Status banner */}
//       {status === "no-solution" && (
//         <div style={{ background: "rgba(251,113,133,0.1)", border: "1px solid var(--bad)", borderRadius: "6px", padding: "10px 14px", marginBottom: "16px", fontSize: "12px", color: "var(--bad)" }}>
//           No solution exists for target {target}L with jugs {capacities.join("L, ")}L. Try a different target or capacities.
//         </div>
//       )}

//       {/* Jugs */}
//       <div style={{ display: "flex", gap: "18px" }}>
//         <div
//           style={{
//             display: "flex",
//             gap: "28px",
//             justifyContent: "center",
//             flex: 2,
//             background: "var(--surface)",
//             border: "1px solid var(--border)",
//             borderRadius: "10px",
//             padding: "24px 16px",
//           }}
//         >
//           {LABELS.map((label, i) => (
//             <Jug
//               key={label}
//               label={label}
//               capacity={capacities[i]}
//               amount={amounts[i]}
//               capacityInput={capacities[i]}
//               onCapacityChange={(v) => handleCapacityChange(i, v)}
//               active={activeJugs.includes(i)}
//             />
//           ))}
//         </div>

//         {/* Move log / stats */}
//         <div
//           style={{
//             flex: 1,
//             minWidth: "220px",
//             background: "var(--surface)",
//             border: "1px solid var(--border)",
//             borderRadius: "8px",
//             padding: "16px",
//             display: "flex",
//             flexDirection: "column",
//           }}
//         >
//           <div style={{ fontSize: "11px", color: "var(--accent)", letterSpacing: "2px", marginBottom: "10px" }}>
//             ┌─ CURRENT MOVE
//           </div>
//           <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--amber)", minHeight: "20px" }}>
//             {currentStep ? currentStep.move : "—"}
//           </div>

//           <div style={{ fontSize: "11px", color: "var(--accent)", letterSpacing: "2px", margin: "16px 0 8px 0" }}>
//             ┌─ PROGRESS
//           </div>
//           <div style={{ fontSize: "12px", display: "flex", justifyContent: "space-between" }}>
//             <span style={{ color: "var(--text-dim)" }}>step</span>
//             <span style={{ fontWeight: 700 }}>{path ? `${stepIndex} / ${path.length - 1}` : "—"}</span>
//           </div>

//           {path && (
//             <div
//               style={{
//                 marginTop: "12px",
//                 flex: 1,
//                 overflowY: "auto",
//                 maxHeight: "220px",
//                 fontSize: "11px",
//                 borderTop: "1px solid var(--border)",
//                 paddingTop: "10px",
//               }}
//             >
//               {path.map((step, idx) => (
//                 <div
//                   key={idx}
//                   onClick={() => status !== "playing" && goToStep(idx)}
//                   style={{
//                     padding: "4px 6px",
//                     borderRadius: "4px",
//                     marginBottom: "2px",
//                     cursor: status !== "playing" ? "pointer" : "default",
//                     background: idx === stepIndex ? "rgba(124,140,248,0.15)" : "transparent",
//                     color: idx === stepIndex ? "var(--accent)" : "var(--text-dim)",
//                     display: "flex",
//                     justifyContent: "space-between",
//                   }}
//                 >
//                   <span>{idx}. {step.move}</span>
//                   <span>({step.state.join(",")})</span>
//                 </div>
//               ))}
//             </div>
//           )}

//           <div style={{ marginTop: "12px", fontSize: "10px", color: "var(--text-dim)", lineHeight: 1.5 }}>
//             Click any step in the list to jump to it directly.
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useState, useRef, useCallback } from "react";

// ---------------------------------------------------------------------------
// Algorithm layer — unchanged from the original. See EXPLAIN_REACT.md for a
// full line-by-line breakdown; only the presentation below has been redesigned.
// ---------------------------------------------------------------------------

const LABELS = ["A", "B", "C"];

function getNextStates(state, capacities) {
  const moves = [];
  const n = state.length;

  for (let i = 0; i < n; i++) {
    if (state[i] !== capacities[i]) {
      const next = [...state];
      next[i] = capacities[i];
      moves.push({ state: next, move: `Fill Jug ${LABELS[i]}`, type: "fill", jug: i });
    }
    if (state[i] !== 0) {
      const next = [...state];
      next[i] = 0;
      moves.push({ state: next, move: `Empty Jug ${LABELS[i]}`, type: "empty", jug: i });
    }
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      if (state[i] === 0 || state[j] === capacities[j]) continue;
      const amount = Math.min(state[i], capacities[j] - state[j]);
      const next = [...state];
      next[i] -= amount;
      next[j] += amount;
      moves.push({
        state: next,
        move: `Pour Jug ${LABELS[i]} -> Jug ${LABELS[j]}`,
        type: "pour",
        from: i,
        to: j,
      });
    }
  }
  return moves;
}

function solveWaterJug(start, target, capacities) {
  if (start.includes(target)) return [{ state: start, move: "Start" }];

  const key = (s) => s.join(",");
  const queue = [start];
  const visited = new Set([key(start)]);
  const parent = new Map();
  parent.set(key(start), null);

  while (queue.length > 0) {
    const current = queue.shift();

    for (const { state: next, move, type, jug, from, to } of getNextStates(current, capacities)) {
      const k = key(next);
      if (visited.has(k)) continue;
      visited.add(k);
      parent.set(k, { state: current, move, type, jug, from, to });

      if (next.includes(target)) {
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
      queue.push(next);
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Flask — a conical apothecary flask rendered in SVG: brass neck ring, a
// stopper, etched capacity gradations, and a liquid fill with a hand-drawn
// wavy meniscus line at the surface instead of a flat rectangle edge.
// ---------------------------------------------------------------------------
function Flask({ label, capacity, amount, capacityInput, onCapacityChange, active }) {
  const TOP = 14;      // y of the neck opening
  const NECK_END = 56; // y where the flask begins to widen
  const BASE = 176;     // y of the flask floor
  const usable = BASE - TOP;

  const pct = capacity > 0 ? amount / capacity : 0;
  const waterHeight = pct * usable;
  const waterTop = BASE - waterHeight;

  const outline =
    "M40,14 L40,56 L14,164 Q9,176 24,176 L76,176 Q91,176 86,164 L60,56 L60,14 Z";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
      <svg width="112" height="200" viewBox="0 0 100 194">
        <defs>
          <clipPath id={`clip-${label}`}>
            <path d={outline} />
          </clipPath>
          <linearGradient id={`glass-${label}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--ink)" stopOpacity="0.06" />
            <stop offset="50%" stopColor="var(--ink)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--ink)" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* stopper */}
        <rect x="42" y="2" width="16" height="9" rx="2" fill="var(--brass)" opacity={active ? 1 : 0.85} />
        <ellipse cx="50" cy="11" rx="9" ry="2.4" fill="var(--brass-bright)" opacity={active ? 1 : 0.85} />

        {/* liquid, clipped to the flask silhouette */}
        <g clipPath={`url(#clip-${label})`}>
          <rect
            x="0"
            y={waterTop}
            width="100"
            height={Math.max(waterHeight, 0)}
            fill="var(--liquid)"
            style={{ transition: "y 0.7s cubic-bezier(.4,0,.2,1), height 0.7s cubic-bezier(.4,0,.2,1)" }}
          />
          {/* wavy meniscus riding the surface of the liquid */}
          <path
            d={`M -10 ${waterTop} Q 0 ${waterTop - 3} 12.5 ${waterTop} T 37.5 ${waterTop} T 62.5 ${waterTop} T 87.5 ${waterTop} T 112 ${waterTop}`}
            fill="none"
            stroke="var(--liquid-bright)"
            strokeWidth="2.4"
            className="meniscus"
            style={{ transition: "d 0.7s cubic-bezier(.4,0,.2,1)" }}
          />
        </g>

        {/* glass outline on top, with a soft directional sheen */}
        <path d={outline} fill={`url(#glass-${label})`} />
        <path
          d={outline}
          fill="none"
          stroke={active ? "var(--brass-bright)" : "var(--brass)"}
          strokeWidth={active ? 2.4 : 1.6}
          style={{ transition: "stroke 0.25s ease, stroke-width 0.25s ease" }}
        />
        <line x1="40" y1="14" x2="60" y2="14" stroke={active ? "var(--brass-bright)" : "var(--brass)"} strokeWidth="2.2" />

        {/* etched capacity gradations */}
        {Array.from({ length: capacity }, (_, i) => {
          const y = BASE - ((i + 1) / capacity) * usable;
          const isMajor = (i + 1) % 5 === 0 || i + 1 === capacity;
          const xInset = 14 + (1 - (BASE - y) / usable) * 3;
          return (
            <line
              key={i}
              x1={12 + xInset}
              y1={y}
              x2={12 + xInset + (isMajor ? 9 : 5)}
              y2={y}
              stroke="var(--ink-dim)"
              strokeWidth={isMajor ? 1.1 : 0.7}
              opacity={0.75}
            />
          );
        })}

        {/* amount, set like a brass plate reading */}
        <text
          x="50"
          y="128"
          textAnchor="middle"
          fontSize="17"
          fontWeight="700"
          fill={pct > 0.45 ? "#1c130d" : "var(--ink)"}
          fontFamily="'IBM Plex Mono', 'Courier New', monospace"
          style={{ transition: "fill 0.35s ease" }}
        >
          {amount}
        </text>
      </svg>

      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "15px", color: "var(--ink)", letterSpacing: "0.5px" }}>
        Vessel {label}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
        <span style={{ fontSize: "9px", color: "var(--ink-dim)", letterSpacing: "1.5px", textTransform: "uppercase" }}>Cap.</span>
        <input
          type="number"
          min="1"
          max="20"
          value={capacityInput}
          onChange={(e) => onCapacityChange(Number(e.target.value))}
          style={{
            width: "42px",
            background: "var(--bg)",
            border: "1px solid var(--brass)",
            borderRadius: "3px",
            color: "var(--brass-bright)",
            fontSize: "12px",
            fontWeight: 700,
            padding: "3px 4px",
            textAlign: "center",
            fontFamily: "'IBM Plex Mono', monospace",
          }}
        />
        <span style={{ fontSize: "9px", color: "var(--ink-dim)" }}>L</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ornamental divider — a thin brass rule with a small diamond mark at
// center, used in place of a plain horizontal line.
// ---------------------------------------------------------------------------
function Divider() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "18px 0" }}>
      <div style={{ flex: 1, height: "1px", background: "linear-gradient(90deg, transparent, var(--gold-line))" }} />
      <div style={{ width: "6px", height: "6px", background: "var(--brass)", transform: "rotate(45deg)" }} />
      <div style={{ flex: 1, height: "1px", background: "linear-gradient(90deg, var(--gold-line), transparent)" }} />
    </div>
  );
}

export default function WaterJugVisualizer() {
  const [capacities, setCapacities] = useState([8, 5, 3]);
  const [target, setTarget] = useState(4);
  const [amounts, setAmounts] = useState([0, 0, 0]);
  const [path, setPath] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | solved | no-solution | playing
  const [activeJugs, setActiveJugs] = useState([]);
  const [speed, setSpeed] = useState(900);
  const playRef = useRef(false);

  const handleCapacityChange = (i, val) => {
    if (status === "playing") return;
    setCapacities((c) => {
      const next = [...c];
      next[i] = Math.max(1, val || 1);
      return next;
    });
  };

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

  const handlePause = () => {
    playRef.current = false;
    setStatus("solved");
  };

  const handleReset = () => {
    playRef.current = false;
    setPath(null);
    setStepIndex(0);
    setAmounts([0, 0, 0]);
    setStatus("idle");
    setActiveJugs([]);
  };

  const currentStep = path ? path[stepIndex] : null;

  const brassButton = (bg, textColor = "#1c130d") => ({
    background: bg,
    color: textColor,
    border: "1px solid var(--gold-line)",
    borderRadius: "20px",
    padding: "9px 20px",
    fontWeight: 700,
    fontSize: "11px",
    letterSpacing: "1px",
    textTransform: "uppercase",
    fontFamily: "'IBM Plex Mono', monospace",
    cursor: "pointer",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25), 0 2px 4px rgba(0,0,0,0.3)",
  });

  return (
    <div
      style={{
        "--bg": "#1c130d",
        "--panel": "#2a1d13",
        "--brass": "#c79552",
        "--brass-bright": "#e6b975",
        "--liquid": "#5f9e8f",
        "--liquid-bright": "#8fd0bd",
        "--ink": "#ece0c8",
        "--ink-dim": "#a08f6c",
        "--danger": "#a3453f",
        "--good": "#8ea968",
        "--gold-line": "#8a6a3a",
        background:
          "radial-gradient(ellipse at 20% 0%, #24190f 0%, var(--bg) 55%), var(--bg)",
        color: "var(--ink)",
        fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
        padding: "32px",
        borderRadius: "14px",
        maxWidth: "1020px",
        margin: "0 auto",
        border: "1px solid #3a2a19",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,600&family=IBM+Plex+Mono:wght@400;500;700&display=swap');
        @keyframes bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-1.2px); }
        }
        .meniscus { animation: bob 2.6s ease-in-out infinite; transform-origin: center; }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "6px" }}>
        <div
          style={{
            fontSize: "10px",
            letterSpacing: "3px",
            color: "var(--brass)",
            textTransform: "uppercase",
            marginBottom: "8px",
          }}
        >
          Measure ⋅ Pour ⋅ Solve
        </div>
        <h1
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: "30px",
            margin: 0,
            color: "var(--ink)",
          }}
        >
          The Three Jugs
        </h1>
        <div style={{ fontSize: "11px", color: "var(--ink-dim)", marginTop: "4px" }}>
          a breadth-first measure of water, by the vessel
        </div>
      </div>

      <Divider />

      {/* Config row */}
      <div
        style={{
          display: "flex",
          gap: "14px",
          alignItems: "center",
          flexWrap: "wrap",
          justifyContent: "center",
          marginBottom: "22px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "var(--panel)",
            border: "1px solid var(--gold-line)",
            borderRadius: "20px",
            padding: "6px 14px",
          }}
        >
          <span style={{ fontSize: "10px", color: "var(--ink-dim)", letterSpacing: "1px", textTransform: "uppercase" }}>
            Sought Volume
          </span>
          <input
            type="number"
            min="1"
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            disabled={status === "playing"}
            style={{
              width: "44px",
              background: "var(--bg)",
              border: "1px solid var(--brass)",
              borderRadius: "4px",
              color: "var(--brass-bright)",
              fontWeight: 700,
              padding: "4px",
              textAlign: "center",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "12px",
            }}
          />
          <span style={{ fontSize: "10px", color: "var(--ink-dim)" }}>L</span>
        </div>

        <button onClick={handleSolve} disabled={status === "playing"} style={brassButton("var(--brass-bright)")}>
          Solve
        </button>

        {path && status !== "playing" && (
          <button onClick={handlePlay} style={brassButton("var(--liquid-bright)")}>
            Animate
          </button>
        )}
        {status === "playing" && (
          <button onClick={handlePause} style={brassButton("var(--danger)", "var(--ink)")}>
            Pause
          </button>
        )}

        <button
          onClick={handleReset}
          style={{
            ...brassButton("transparent", "var(--ink-dim)"),
            boxShadow: "none",
            border: "1px solid var(--gold-line)",
          }}
        >
          Reset
        </button>

        {path && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "9px", color: "var(--ink-dim)", letterSpacing: "1px", textTransform: "uppercase" }}>
              Pace
            </span>
            <input
              type="range"
              min="200"
              max="1800"
              value={1900 - speed}
              onChange={(e) => setSpeed(1900 - Number(e.target.value))}
              style={{ accentColor: "var(--brass)" }}
            />
          </div>
        )}
      </div>

      {status === "no-solution" && (
        <div
          style={{
            background: "rgba(163,69,63,0.12)",
            border: "1px solid var(--danger)",
            borderRadius: "6px",
            padding: "10px 16px",
            marginBottom: "18px",
            fontSize: "12px",
            color: "#e0a9a4",
            textAlign: "center",
          }}
        >
          No measure of {target}L is possible with vessels of {capacities.join("L, ")}L.
        </div>
      )}

      {/* Workbench */}
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <div
          style={{
            display: "flex",
            gap: "26px",
            justifyContent: "center",
            flex: "2 1 380px",
            background:
              "linear-gradient(180deg, var(--panel) 0%, #241a10 100%)",
            border: "1px solid var(--gold-line)",
            borderRadius: "10px",
            padding: "26px 18px 18px 18px",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "8px",
              background:
                "repeating-linear-gradient(90deg, #1a1109 0, #1a1109 2px, transparent 2px, transparent 14px)",
              opacity: 0.5,
              borderRadius: "0 0 10px 10px",
            }}
          />
          {LABELS.map((label, i) => (
            <Flask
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

        {/* Notebook panel */}
        <div
          style={{
            flex: "1 1 240px",
            minWidth: "230px",
            background: "var(--panel)",
            border: "1px solid var(--gold-line)",
            borderRadius: "8px",
            padding: "18px 16px",
            display: "flex",
            flexDirection: "column",
            position: "relative",
          }}
        >
          <div
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontStyle: "italic",
              fontSize: "13px",
              color: "var(--brass-bright)",
              marginBottom: "4px",
            }}
          >
            Laboratory Notes
          </div>
          <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--ink)", minHeight: "20px", marginBottom: "12px" }}>
            {currentStep ? currentStep.move : "— awaiting instruction —"}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "var(--ink-dim)", borderTop: "1px dashed var(--gold-line)", paddingTop: "8px" }}>
            <span style={{ textTransform: "uppercase", letterSpacing: "1px" }}>Step</span>
            <span style={{ color: "var(--brass-bright)", fontWeight: 700 }}>
              {path ? `${stepIndex} of ${path.length - 1}` : "—"}
            </span>
          </div>

          {path && (
            <div
              style={{
                marginTop: "10px",
                paddingLeft: "14px",
                borderLeft: "1px dashed var(--gold-line)",
                flex: 1,
                overflowY: "auto",
                maxHeight: "230px",
                fontSize: "11px",
              }}
            >
              {path.map((step, idx) => (
                <div
                  key={idx}
                  onClick={() => status !== "playing" && goToStep(idx)}
                  style={{
                    position: "relative",
                    padding: "5px 8px",
                    marginBottom: "3px",
                    borderRadius: "4px",
                    cursor: status !== "playing" ? "pointer" : "default",
                    background: idx === stepIndex ? "rgba(199,149,82,0.15)" : "transparent",
                    color: idx === stepIndex ? "var(--brass-bright)" : "var(--ink-dim)",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: "-18px",
                      top: "9px",
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background: idx === stepIndex ? "var(--brass-bright)" : "var(--gold-line)",
                    }}
                  />
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>{step.move}</span>
                    <span>({step.state.join(",")})</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: "12px", fontSize: "9px", color: "var(--ink-dim)", fontStyle: "italic" }}>
            tap any entry to revisit that measure
          </div>
        </div>
      </div>
    </div>
  );
}
