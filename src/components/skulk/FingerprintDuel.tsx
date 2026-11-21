"use client";

/**
 * The Skulk hero: "you vs. the tracker".
 *
 * The page reads a handful of signals from the visitor's own browser, the same
 * ones any site can read, and shows them. As the visitor scrolls, each row is
 * rewritten into the values of a Skulk profile, so the visitor watches their
 * own machine turn into someone else's.
 *
 * Everything is read in the browser and kept in component state; this
 * component sends nothing anywhere.
 */
import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useReducedMotionSafe } from "@/lib/hooks";
import { SKULK } from "@/content/skulk";

type Row = { id: string; label: string; profile: string };

/** The profile the readout turns into: profile #12 from the app's own screenshot. */
const ROWS: Row[] = [
  { id: "system", label: "System", profile: "Windows" },
  { id: "screen", label: "Screen", profile: "1920 × 1080" },
  { id: "timezone", label: "Timezone", profile: "Europe/Berlin" },
  { id: "language", label: "Language", profile: "de-DE" },
  { id: "cores", label: "CPU threads", profile: "8" },
  { id: "graphics", label: "Graphics", profile: "Intel UHD Graphics 630" },
  { id: "ratio", label: "Pixel ratio", profile: "1" },
  { id: "canvas", label: "Canvas print", profile: "07be9c41" },
];

const GLYPHS = "0123456789abcdef·/×";

function fnv(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function systemName(): string {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const raw = nav.userAgentData?.platform || navigator.platform || "";
  const ua = navigator.userAgent;
  if (/iPhone|iPad/.test(ua)) return "iOS";
  if (/Android/.test(ua)) return "Android";
  if (/mac/i.test(raw)) return "macOS";
  if (/win/i.test(raw)) return "Windows";
  if (/linux/i.test(raw)) return "Linux";
  return raw || "Unknown";
}

function graphicsName(): string {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return "Not exposed";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(
      info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    );
    // "ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)" → "Apple M2"
    const inner = name.match(/Renderer:\s*([^,)]+)/)?.[1] ?? name.replace(/^ANGLE \(|\)$/g, "");
    return inner.trim().slice(0, 34) || "Not exposed";
  } catch {
    return "Not exposed";
  }
}

function canvasPrint(): string {
  try {
    const c = document.createElement("canvas");
    c.width = 220;
    c.height = 40;
    const ctx = c.getContext("2d");
    if (!ctx) return "blocked";
    ctx.textBaseline = "top";
    ctx.font = "16px Arial";
    ctx.fillStyle = "#f60";
    ctx.fillRect(100, 2, 60, 20);
    ctx.fillStyle = "#069";
    ctx.fillText("Skulk, a quick fox 12", 2, 12);
    return fnv(c.toDataURL());
  } catch {
    return "blocked";
  }
}

function readBrowser(): Record<string, string> {
  return {
    system: systemName(),
    screen: `${window.screen.width} × ${window.screen.height}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown",
    language: navigator.language || "Unknown",
    cores: String(navigator.hardwareConcurrency || "Hidden"),
    graphics: graphicsName(),
    ratio: String(Math.round(window.devicePixelRatio * 100) / 100),
    canvas: canvasPrint(),
  };
}

/** Text that shuffles through glyphs for a moment whenever its value changes. */
function Shuffle({ value, still }: { value: string; still: boolean }) {
  const [shown, setShown] = useState(value);
  const first = useRef(true);

  useEffect(() => {
    if (first.current || still) {
      first.current = false;
      setShown(value);
      return;
    }
    let frame = 0;
    const frames = 12;
    const timer = window.setInterval(() => {
      frame++;
      if (frame >= frames) {
        window.clearInterval(timer);
        setShown(value);
        return;
      }
      const settled = Math.floor((frame / frames) * value.length);
      let out = value.slice(0, settled);
      for (let i = settled; i < value.length; i++) {
        out += value[i] === " " ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setShown(out);
    }, 34);
    return () => window.clearInterval(timer);
  }, [value, still]);

  return <>{shown}</>;
}

export function FingerprintDuel() {
  const reduced = useReducedMotionSafe();
  const scene = useRef<HTMLDivElement | null>(null);
  const [mine, setMine] = useState<Record<string, string> | null>(null);
  const [scrolled, setScrolled] = useState(0);

  useEffect(() => {
    // Reads the visitor's own browser; only possible after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMine(readBrowser());
  }, []);

  const { scrollYProgress } = useScroll({ target: scene, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    // The first 12% of the scene is a held beat on the visitor's real values.
    const next = Math.max(0, Math.min(ROWS.length, Math.floor(((p - 0.12) / 0.7) * (ROWS.length + 1))));
    setScrolled((prev) => (prev === next ? prev : next));
  });

  // Without motion there is no scroll scene: every row is shown rewritten.
  const rewritten = reduced ? ROWS.length : scrolled;
  const done = rewritten >= ROWS.length;

  return (
    <div ref={scene} className={reduced ? "relative" : "relative h-[300vh]"}>
      <div
        className={`overflow-hidden ${reduced ? "py-28" : "sticky top-0 flex min-h-screen items-center py-24"}`}
        style={{ background: SKULK.night }}
      >
        {/* glow + grid */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div
            className="absolute -left-40 top-[-10%] size-[42rem] rounded-full opacity-50 blur-[120px]"
            style={{ background: "radial-gradient(circle, #7c3aed 0%, transparent 65%)" }}
          />
          <div
            className="absolute -right-40 bottom-[-20%] size-[38rem] rounded-full blur-[130px] transition-opacity duration-700"
            style={{
              background: `radial-gradient(circle, ${done ? SKULK.teal : SKULK.pink} 0%, transparent 65%)`,
              opacity: 0.28,
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,250,243,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,250,243,0.6) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
              maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            }}
          />
        </div>

        <div className="rail relative grid w-full items-center gap-10 lg:grid-cols-[5fr_6fr] lg:gap-16">
          {/* headline */}
          <div>
            <p
              className="font-mono text-xs uppercase tracking-[0.24em]"
              style={{ color: done ? SKULK.teal : SKULK.pink }}
            >
              {done ? "What this page reads now" : "What this page can read about you"}
            </p>
            <h1
              className="font-display mt-5 text-balance font-bold leading-[0.95]"
              style={{ fontSize: "clamp(2.5rem, 6.4vw, 5.25rem)", color: SKULK.cream }}
            >
              {done ? (
                <>
                  Now it reads <span style={{ color: SKULK.teal }}>someone else.</span>
                </>
              ) : (
                <>
                  Every site you open <span style={{ color: SKULK.pink }}>reads this.</span>
                </>
              )}
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed" style={{ color: SKULK.body }}>
              {done
                ? "Same computer, a different device, in a different country. That is one Skulk profile. The app keeps as many as you need, each in a browser of its own."
                : "No cookie, no login. A page can ask your browser these questions and get these answers. Together they are close to a serial number."}
            </p>
            <p className="mt-6 font-mono text-xs" style={{ color: SKULK.muted }}>
              {reduced
                ? "Read in your browser just now. This readout stays on this page."
                : done
                  ? "Read in your browser just now. This readout stays on this page."
                  : "Scroll. Skulk takes it from here ↓"}
            </p>
          </div>

          {/* readout */}
          <div
            className="rounded-2xl border p-1.5 shadow-[0_40px_120px_-40px_rgba(124,58,237,0.7)] backdrop-blur"
            style={{ borderColor: SKULK.lineStrong, background: "rgba(27,16,51,0.72)" }}
          >
            <div
              className="flex items-center justify-between rounded-t-xl px-4 py-3 font-mono text-[11px] uppercase tracking-[0.18em] sm:px-5"
              style={{ color: SKULK.muted, borderBottom: `1px solid ${SKULK.line}` }}
            >
              <span className="flex items-center gap-2">
                <span
                  className="size-2 rounded-full transition-colors duration-500"
                  style={{ background: done ? SKULK.teal : SKULK.pink }}
                />
                {done ? "profile #12 · studio shop" : "this browser"}
              </span>
              <span aria-live="polite">
                {rewritten} / {ROWS.length} rewritten
              </span>
            </div>
            <dl>
              {ROWS.map((row, i) => {
                const flipped = i < rewritten;
                const own = mine?.[row.id] ?? "reading…";
                return (
                  <div
                    key={row.id}
                    className="grid grid-cols-[7.5rem_1fr] items-baseline gap-3 px-4 py-3 sm:grid-cols-[9.5rem_1fr] sm:px-5 sm:py-3.5"
                    style={{ borderBottom: i < ROWS.length - 1 ? `1px solid ${SKULK.line}` : undefined }}
                  >
                    <dt className="text-sm" style={{ color: SKULK.muted }}>
                      {row.label}
                    </dt>
                    <dd className="flex min-w-0 flex-wrap items-baseline justify-end gap-x-3 text-right font-mono text-sm sm:text-[15px]">
                      {flipped && mine && own !== row.profile && (
                        <span className="truncate line-through opacity-35" style={{ color: SKULK.cream }}>
                          {own}
                        </span>
                      )}
                      <span
                        className="truncate transition-colors duration-300"
                        style={{ color: flipped ? SKULK.teal : SKULK.cream }}
                      >
                        <Shuffle value={flipped ? row.profile : own} still={reduced} />
                      </span>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
