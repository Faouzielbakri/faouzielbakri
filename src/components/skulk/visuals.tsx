"use client";

/**
 * One small working visual per Skulk part page. Each shows the idea of that
 * page instead of describing it: a race you can watch, a canvas you can read
 * back, a set of keys you can pick up.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { useReducedMotionSafe } from "@/lib/hooks";
import { SKULK, skulkKeys } from "@/content/skulk";

const frame = "rounded-2xl border p-5 sm:p-7";
const frameStyle = {
  borderColor: SKULK.lineStrong,
  background: "linear-gradient(160deg, rgba(255,250,243,0.06), rgba(255,250,243,0.015))",
};
const mono = "font-mono text-[11px] uppercase tracking-[0.18em]";

/* ── App: the path a request takes, and the four-way race ─────────────── */

export function RelayPath() {
  const hops = [
    { name: "Browser", note: "no proxy login" },
    { name: "Local relay", note: "socket file, this user only" },
    { name: "Your proxy", note: "login added here" },
    { name: "The site", note: "sees the proxy" },
  ];
  return (
    <div className={frame} style={frameStyle}>
      <p className={mono} style={{ color: SKULK.muted }}>
        One request, four hops
      </p>
      <ol className="mt-6 grid gap-3 sm:grid-cols-4 sm:gap-0">
        {hops.map((hop, i) => (
          <li key={hop.name} className="relative sm:pr-6">
            <div className="flex items-center gap-3">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full font-mono text-xs"
                style={{
                  background: i === 1 ? SKULK.fox : "rgba(255,250,243,0.08)",
                  color: i === 1 ? SKULK.night : SKULK.cream,
                }}
              >
                {i + 1}
              </span>
              {i < hops.length - 1 && (
                <span
                  aria-hidden
                  className="hidden h-px flex-1 sm:block"
                  style={{ background: `linear-gradient(90deg, ${SKULK.lineStrong}, transparent)` }}
                />
              )}
            </div>
            <p className="mt-3 font-display text-lg font-bold" style={{ color: SKULK.cream }}>
              {hop.name}
            </p>
            <p className="mt-1 text-sm" style={{ color: SKULK.muted }}>
              {hop.note}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Four lookups leave together; the first to answer is kept. Times are illustrative. */
const LANES = [
  { name: "Lookup A", ms: 412 },
  { name: "Lookup B", ms: 187 },
  { name: "Lookup C", ms: 655 },
  { name: "Lookup D", ms: 298 },
];

export function ExitRace() {
  const reduced = useReducedMotionSafe();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const [run, setRun] = useState(0);
  const slowest = Math.max(...LANES.map((l) => l.ms));
  const fastest = Math.min(...LANES.map((l) => l.ms));

  useEffect(() => {
    if (reduced || !inView) return;
    const timer = window.setInterval(() => setRun((r) => r + 1), 4200);
    return () => window.clearInterval(timer);
  }, [reduced, inView]);

  return (
    <div ref={ref} className={frame} style={frameStyle}>
      <div className="flex items-baseline justify-between gap-4">
        <p className={mono} style={{ color: SKULK.muted }}>
          Four lookups, sent at once
        </p>
        <p className={mono} style={{ color: SKULK.fox }}>
          first valid answer wins
        </p>
      </div>
      <ul className="mt-6 space-y-4">
        {LANES.map((lane) => {
          const won = lane.ms === fastest;
          return (
            <li key={lane.name} className="grid grid-cols-[5.5rem_1fr_3.5rem] items-center gap-3">
              <span className="font-mono text-xs" style={{ color: won ? SKULK.cream : SKULK.muted }}>
                {lane.name}
              </span>
              <span className="relative h-2 overflow-hidden rounded-full" style={{ background: "rgba(255,250,243,0.08)" }}>
                <motion.span
                  key={run}
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{ background: won ? SKULK.fox : "rgba(255,250,243,0.28)" }}
                  initial={{ width: reduced ? `${(lane.ms / slowest) * 100}%` : "0%" }}
                  animate={{ width: `${(lane.ms / slowest) * 100}%` }}
                  transition={{ duration: reduced ? 0 : (lane.ms / slowest) * 2.2, ease: "linear" }}
                />
              </span>
              <span
                className="text-right font-mono text-xs"
                style={{ color: won ? SKULK.fox : SKULK.muted }}
              >
                {lane.ms} ms
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-sm" style={{ color: SKULK.muted }}>
        Illustrative timings. The slow ones are simply dropped; nothing waits for them.
      </p>
    </div>
  );
}

/* ── Engine: draw text a fraction of a pixel off and read it back ─────── */

function hashPixels(data: Uint8ClampedArray): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** Same ranges the patch uses: 0.02–0.12 px off, 0.04–0.18% larger. */
function nudge(seed: number) {
  if (seed === 0) return { dx: 0, dy: 0, scale: 1 };
  const a = Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
  const b = Math.abs(Math.sin(seed * 78.233) * 12543.123) % 1;
  const c = Math.abs(Math.sin(seed * 39.425) * 96321.777) % 1;
  return { dx: 0.02 + a * 0.1, dy: 0.02 + b * 0.1, scale: 1 + (0.04 + c * 0.14) / 100 };
}

const SEEDS = [0, 12, 21, 7, 18];

export function CanvasSeedDemo() {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [seed, setSeed] = useState(0);
  const [reads, setReads] = useState<string[]>([]);
  const [prints, setPrints] = useState<Record<number, string>>({});

  const draw = useCallback((s: number): string => {
    const c = canvas.current;
    const ctx = c?.getContext("2d", { willReadFrequently: true });
    if (!c || !ctx) return "blocked";
    const { dx, dy, scale } = nudge(s);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#140b2e";
    ctx.fillRect(0, 0, c.width, c.height);
    // A solid block: has a known answer, so it is never touched.
    ctx.fillStyle = "#ff7a3d";
    ctx.fillRect(24, 24, 56, 56);
    ctx.fillStyle = "#fffaf3";
    ctx.textBaseline = "alphabetic";
    ctx.font = "600 34px Georgia, serif";
    ctx.setTransform(scale, 0, 0, scale, dx, dy);
    ctx.fillText("A whole skulk of browsers", 104, 64);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    try {
      return hashPixels(ctx.getImageData(0, 0, c.width, c.height).data);
    } catch {
      return "blocked";
    }
  }, []);

  useEffect(() => {
    // Draws on mount and on each profile change; the print is what was read back.
    const print = draw(seed);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReads([print]);
    setPrints((p) => (p[seed] === print ? p : { ...p, [seed]: print }));
  }, [seed, draw]);

  const current = reads[0] ?? "········";
  const stable = reads.length > 1 && reads.every((r) => r === reads[0]);

  return (
    <div className={frame} style={frameStyle}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className={mono} style={{ color: SKULK.muted }}>
          Try it: same words, different pixels
        </p>
        <p className={mono} style={{ color: SKULK.muted }}>
          a browser sketch of the idea, not the patch itself
        </p>
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border" style={{ borderColor: SKULK.line }}>
        <canvas ref={canvas} width={620} height={104} className="block h-auto w-full" />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {SEEDS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSeed(s)}
            aria-pressed={seed === s}
            className="rounded-full border px-4 py-2 font-mono text-xs transition-colors duration-200"
            style={{
              borderColor: seed === s ? SKULK.fox : SKULK.line,
              background: seed === s ? SKULK.fox : "transparent",
              color: seed === s ? SKULK.night : SKULK.body,
            }}
          >
            {s === 0 ? "Stock browser" : `Profile #${s}`}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <p className="text-sm" style={{ color: SKULK.muted }}>
            Read back from the canvas
          </p>
          <p className="mt-1 font-mono text-3xl tracking-tight sm:text-4xl" style={{ color: SKULK.amber }}>
            {current}
          </p>
          <p className="mt-2 min-h-5 text-sm" style={{ color: stable ? SKULK.teal : SKULK.muted }}>
            {stable
              ? `Read ${reads.length} times: the same every time.`
              : "It looks identical to the eye. The number says it is not."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReads((r) => [...r, draw(seed)])}
          className="rounded-full border px-5 py-2.5 text-sm font-medium transition-colors duration-200 hover:bg-white/5"
          style={{ borderColor: SKULK.lineStrong, color: SKULK.cream }}
        >
          Read it again
        </button>
      </div>

      {Object.keys(prints).length > 1 && (
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 border-t pt-4 font-mono text-xs" style={{ borderColor: SKULK.line, color: SKULK.muted }}>
          {SEEDS.filter((s) => prints[s]).map((s) => (
            <li key={s}>
              {s === 0 ? "stock" : `#${s}`} <span style={{ color: SKULK.body }}>{prints[s]}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ── Server: the check-in, message by message ─────────────────────────── */

export function CheckInFlow() {
  const messages = [
    { from: "app", text: "This is install 7f3a. What may I do?" },
    { from: "server", text: "Plan, limits, oldest version allowed, ask again by Friday. Signed." },
    { from: "app", text: "Signature matches the key I was built with. Saved to disk." },
    { from: "app", text: "Offline until Friday? Still working, from the saved answer." },
  ];
  return (
    <div className={frame} style={frameStyle}>
      <div className="flex justify-between">
        <p className={mono} style={{ color: SKULK.fox }}>
          The app
        </p>
        <p className={mono} style={{ color: SKULK.cream }}>
          The server
        </p>
      </div>
      <ol className="mt-5 space-y-3">
        {messages.map((m, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.45, delay: i * 0.12 }}
            className={`flex ${m.from === "server" ? "justify-end" : "justify-start"}`}
          >
            <span
              className="max-w-[85%] rounded-2xl border px-4 py-3 text-sm leading-relaxed sm:text-[15px]"
              style={{
                borderColor: m.from === "server" ? "rgba(255,250,243,0.22)" : "rgba(255,122,61,0.45)",
                background: m.from === "server" ? "rgba(255,250,243,0.05)" : "rgba(255,122,61,0.09)",
                color: SKULK.cream,
              }}
            >
              {m.text}
            </span>
          </motion.li>
        ))}
      </ol>
      <p className="mt-6 text-sm" style={{ color: SKULK.muted }}>
        Edit the saved answer, or point the app at a different server, and the signature no longer
        matches.
      </p>
    </div>
  );
}

/* ── Security: pick up a key ──────────────────────────────────────────── */

export function KeysMap() {
  const [active, setActive] = useState<(typeof skulkKeys)[number]["id"]>("release");
  const key = skulkKeys.find((k) => k.id === active) ?? skulkKeys[0];
  const rows = [
    { label: "Lives", value: key.lives },
    { label: "Signs", value: key.signs },
    { label: "Checked by", value: key.checkedBy },
    { label: "Why it is kept apart", value: key.ifStolen },
  ];
  return (
    <div className={frame} style={frameStyle}>
      <p className={mono} style={{ color: SKULK.muted }}>
        Pick a key
      </p>
      <div role="tablist" aria-label="Signing keys" className="mt-4 grid gap-2 sm:grid-cols-3">
        {skulkKeys.map((k) => {
          const on = k.id === active;
          return (
            <button
              key={k.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setActive(k.id)}
              className="rounded-xl border px-4 py-4 text-left transition-colors duration-200"
              style={{
                borderColor: on ? k.color : SKULK.line,
                background: on ? "rgba(255,250,243,0.05)" : "transparent",
              }}
            >
              <span className="block size-2.5 rounded-full" style={{ background: k.color }} />
              <span className="mt-3 block font-display text-lg font-bold" style={{ color: SKULK.cream }}>
                {k.name}
              </span>
              <span className="mt-1 block text-sm" style={{ color: SKULK.muted }}>
                {k.lives}
              </span>
            </button>
          );
        })}
      </div>
      <motion.dl
        key={key.id}
        role="tabpanel"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mt-6"
      >
        {rows.map((row, i) => (
          <div
            key={row.label}
            className="grid gap-1 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6"
            style={{ borderTop: i ? `1px solid ${SKULK.line}` : undefined }}
          >
            <dt className="text-sm" style={{ color: SKULK.muted }}>
              {row.label}
            </dt>
            <dd className="text-[15px] leading-relaxed" style={{ color: SKULK.cream }}>
              {row.value}
            </dd>
          </div>
        ))}
      </motion.dl>
    </div>
  );
}
