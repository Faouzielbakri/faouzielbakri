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
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useInView, useMotionValueEvent, useScroll } from "motion/react";
import { useReducedMotionSafe } from "@/lib/hooks";
import { SKULK, SKULK_URL } from "@/content/skulk";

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
  // Pinning the scene needs room: on small screens the card is taller than the
  // space left under the headline, so there the rows rewrite on a timer instead.
  const [wide, setWide] = useState(false);
  const card = useRef<HTMLDivElement | null>(null);
  const cardInView = useInView(card, { amount: 0.6 });
  const [ticked, setTicked] = useState(0);

  useEffect(() => {
    // Reads the visitor's own browser; only possible after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMine(readBrowser());
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const pinned = wide && !reduced;

  useEffect(() => {
    if (pinned || reduced || !cardInView || ticked >= ROWS.length) return;
    const timer = window.setTimeout(() => setTicked((t) => t + 1), ticked === 0 ? 1400 : 420);
    return () => window.clearTimeout(timer);
  }, [pinned, reduced, cardInView, ticked]);

  const { scrollYProgress } = useScroll({ target: scene, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    // The first 12% of the scene is a held beat on the visitor's real values.
    const next = Math.max(0, Math.min(ROWS.length, Math.floor(((p - 0.12) / 0.7) * (ROWS.length + 1))));
    setScrolled((prev) => (prev === next ? prev : next));
  });

  // Without motion there is no scene at all: every row is shown rewritten.
  const rewritten = reduced ? ROWS.length : pinned ? scrolled : ticked;
  const done = rewritten >= ROWS.length;

  return (
    <div ref={scene} className={pinned ? "relative h-[300vh]" : "relative"}>
      <div
        className={`relative overflow-hidden ${pinned ? "sticky top-0 flex min-h-screen items-center pb-16 pt-28" : "pb-20 pt-28"}`}
        style={{ background: SKULK.night }}
      >
        {/* the world: a fan of real Skulk windows, with the fox looking over them */}
        <div aria-hidden className="absolute inset-0">
          <Image
            src="/media/world-skulk.avif"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[96%_center] lg:object-[68%_center]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(100deg, rgba(12,6,28,0.9) 0%, rgba(12,6,28,0.62) 42%, rgba(12,6,28,0.3) 70%, rgba(12,6,28,0.45) 100%)",
            }}
          />
          <div className="absolute inset-0 lg:hidden" style={{ background: "rgba(12,6,28,0.5)" }} />
          <div
            className="absolute inset-x-0 bottom-0 h-40"
            style={{ background: `linear-gradient(180deg, transparent, ${SKULK.night})` }}
          />
        </div>

        <div className="rail relative grid w-full items-center gap-10 lg:grid-cols-[6fr_5fr] lg:gap-14">
          {/* house hero: back link, role, wordmark, the line that changes */}
          <div>
            <Link
              href="/#work"
              className="font-mono text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-70"
              style={{ color: SKULK.muted }}
            >
              ← All work
            </Link>
            <p className="mt-10 font-mono text-xs uppercase tracking-[0.3em]" style={{ color: SKULK.muted }}>
              Founder — sole engineer
            </p>
            <h1
              className="font-display mt-3 font-bold uppercase leading-none"
              style={{ fontSize: "clamp(3.75rem, 10vw, 8.5rem)", color: SKULK.cream }}
            >
              Skulk<span style={{ color: SKULK.fox }}>.</span>
            </h1>
            <p
              className="font-display mt-6 max-w-xl text-balance font-bold leading-[1.08]"
              style={{ fontSize: "clamp(1.6rem, 3.1vw, 2.6rem)", color: SKULK.cream }}
            >
              {done ? (
                <>
                  Now it reads <span style={{ color: SKULK.fox }}>someone else.</span>
                </>
              ) : (
                <>
                  Every site you open <span style={{ color: SKULK.fox }}>reads this.</span>
                </>
              )}
            </p>
            <p className="mt-5 max-w-md text-lg leading-relaxed" style={{ color: SKULK.body }}>
              {done
                ? "Same computer, a different device, in a different country. That is one Skulk profile, and the app keeps as many as you need."
                : "An anti-detect browser. The card is your own browser, read just now by this page, the way any site can."}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href={SKULK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full px-6 py-3 text-sm font-medium transition-transform duration-200 hover:scale-[1.04]"
                style={{ background: SKULK.fox, color: SKULK.night }}
              >
                Visit Skulk ↗
              </a>
              <span className="font-mono text-xs uppercase tracking-[0.2em]" style={{ color: SKULK.amber }}>
                {reduced || done ? "Read here, kept here" : pinned ? "Scroll: Skulk takes over ↓" : "Watch the card ↓"}
              </span>
            </div>
          </div>

          {/* readout */}
          <div
            ref={card}
            className="rounded-2xl border shadow-[0_40px_120px_-30px_rgba(8,4,20,0.9)] backdrop-blur-xl"
            style={{ borderColor: "rgba(255,250,243,0.16)", background: "rgba(18,9,40,0.72)" }}
          >
            <div
              className="flex items-center justify-between px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.18em]"
              style={{ color: SKULK.muted, borderBottom: "1px solid rgba(255,250,243,0.1)" }}
            >
              <span className="flex items-center gap-2">
                <span
                  className="size-2 rounded-full transition-colors duration-500"
                  style={{ background: done ? SKULK.fox : SKULK.cream }}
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
                    className="grid grid-cols-[7rem_1fr] items-baseline gap-3 px-5 py-3 sm:grid-cols-[9rem_1fr]"
                    style={{
                      borderBottom: i < ROWS.length - 1 ? "1px solid rgba(255,250,243,0.07)" : undefined,
                    }}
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
                        style={{ color: flipped ? SKULK.amber : SKULK.cream }}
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
