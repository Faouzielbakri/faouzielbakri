/**
 * The Skulk section: a hub (/work/skulk) and one page per part
 * (/work/skulk/app, /engine, /cloud, /security).
 *
 * Unlike the other case studies this one has sub pages, so it carries its own
 * small navigation and its own dark world (Skulk's purple and fox orange).
 */
import Image from "next/image";
import Link from "next/link";
import { Reveal, RevealItem } from "@/components/ui/Reveal";
import {
  SKULK,
  SKULK_URL,
  skulkFacts,
  skulkLaunch,
  skulkParts,
  skulkPatches,
  type SkulkPart,
} from "@/content/skulk";
import { FingerprintDuel } from "./FingerprintDuel";
import { CanvasSeedDemo, CheckInFlow, ExitRace, KeysMap, RelayPath } from "./visuals";

/** One accent across the section, as on every other case study. */
const PART_COLOR: Record<string, string> = {
  app: SKULK.fox,
  engine: SKULK.fox,
  cloud: SKULK.fox,
  security: SKULK.fox,
};

const kicker = "font-mono text-xs uppercase tracking-[0.24em]";

/** A piece of the real app behind each part card, so the cards are not empty boxes. */
const PART_ART: Record<string, string> = {
  app: "/projects/skulk/table.avif",
  engine: "/projects/skulk/card-device.avif",
  cloud: "/projects/skulk/card-connection.avif",
  security: "/projects/skulk/card-options.avif",
};
/** Every hairline inside the section is the same faint cream unless a style says otherwise. */
const ROOT = "[&_*]:border-[rgba(255,250,243,0.1)]";

/* ── Shared pieces ────────────────────────────────────────────────────── */

/** The strip that ties the hub and its four part pages together. */
function Subnav({ current }: { current: "hub" | SkulkPart["slug"] }) {
  const items = [
    { slug: "hub" as const, href: "/work/skulk", label: "Overview", index: "00" },
    ...skulkParts.map((p) => ({
      slug: p.slug,
      href: `/work/skulk/${p.slug}`,
      label: p.name,
      index: p.index,
    })),
  ];
  return (
    <nav
      aria-label="Skulk pages"
      className="border-y"
      style={{ borderColor: SKULK.line, background: SKULK.night }}
    >
      <ul className="rail flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
        {items.map((item) => {
          const on = item.slug === current;
          return (
            <li key={item.slug} className="shrink-0">
              <Link
                href={item.href}
                aria-current={on ? "page" : undefined}
                className="flex items-baseline gap-2 rounded-full px-4 py-2 text-sm transition-colors duration-200 hover:bg-white/5"
                style={{
                  color: on ? SKULK.cream : SKULK.muted,
                  background: on ? "rgba(255,250,243,0.07)" : undefined,
                }}
              >
                <span className="font-mono text-[11px]" style={{ color: on ? SKULK.fox : undefined }}>
                  {item.index}
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** A screenshot of the real app, in a dark window that matches it. */
function AppWindow({
  src,
  alt,
  width,
  height,
  priority,
  sizes = "(min-width: 1024px) 70vw, 94vw",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <figure
      className="overflow-hidden rounded-2xl border shadow-[0_50px_120px_-40px_rgba(5,2,14,0.95)]"
      style={{ borderColor: SKULK.lineStrong, background: SKULK.panel }}
    >
      <div className="flex items-center gap-1.5 px-4 py-3" style={{ borderBottom: `1px solid ${SKULK.line}` }}>
        <span className="size-2.5 rounded-full" style={{ background: "rgba(255,94,168,0.7)" }} />
        <span className="size-2.5 rounded-full" style={{ background: "rgba(255,179,61,0.7)" }} />
        <span className="size-2.5 rounded-full" style={{ background: "rgba(46,230,197,0.7)" }} />
      </div>
      <Image src={src} alt={alt} width={width} height={height} priority={priority} sizes={sizes} className="block h-auto w-full" />
    </figure>
  );
}

function SectionHead({ label, title, color = SKULK.fox }: { label: string; title: string; color?: string }) {
  return (
    <div className="max-w-3xl">
      <p className={kicker} style={{ color }}>
        {label}
      </p>
      <h2
        className="font-display mt-4 text-balance font-bold leading-[1.02]"
        style={{ fontSize: "var(--text-display)", color: SKULK.cream }}
      >
        {title}
      </h2>
    </div>
  );
}

function LiveLink({ className = "" }: { className?: string }) {
  return (
    <a
      href={SKULK_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-transform duration-200 hover:-translate-y-0.5 ${className}`}
      style={{ background: SKULK.fox, color: SKULK.night }}
    >
      See Skulk live <span aria-hidden>↗</span>
    </a>
  );
}

/* ── Hub ──────────────────────────────────────────────────────────────── */

export function SkulkHub({
  prev,
  next,
}: {
  prev: { slug: string; name: string };
  next: { slug: string; name: string };
}) {
  const proven = [
    "The macOS app runs on Apple silicon (version 0.2.0).",
    "The server is live: accounts, signed check-ins, downloads.",
    "The camera patch is verified in a built engine.",
    "The engine split into font packs is checked on a built engine.",
  ];
  const notYet = [
    "Canvas, WebGL, audio, fonts and Android patches: written and unit-tested, not yet verified in a built engine.",
    "Windows: builds in CI, not yet shipped.",
    "The workspace key moves to the Keychain once the app is Apple-signed.",
    "The engine publish workflow exists and has not been run yet.",
  ];

  return (
    <div className={ROOT} style={{ background: SKULK.night, color: SKULK.cream }}>
      <FingerprintDuel />
      <Subnav current="hub" />

      {/* what it is */}
      <section className="rail py-24 lg:py-32">
        <Reveal>
          <p className={kicker} style={{ color: SKULK.fox }}>
            What it is
          </p>
          <h2
            className="font-display mt-6 max-w-3xl text-balance font-bold leading-[1.06]"
            style={{ fontSize: "clamp(2rem, 4.2vw, 3.5rem)" }}
          >
            One Mac. Many browsers. Each one a different device, somewhere else.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed" style={{ color: SKULK.body }}>
            Skulk is a desktop app for people who run many accounts. Every profile is a browser of
            its own, with its own cookies, its own device and its own location. I built all three
            parts of it: the app, the browser engine underneath, and the server behind both.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <LiveLink />
            <span className="font-mono text-xs" style={{ color: SKULK.muted }}>
              Founder and sole engineer · first commit 13 November 2026
            </span>
          </div>
        </Reveal>

        <Reveal className="mt-14">
          <AppWindow
            src="/projects/skulk/home-desktop.avif"
            alt="The Skulk desktop app: a list of browser profiles on the left and one profile's connection, device and cookies on the right"
            width={2000}
            height={1250}
          />
        </Reveal>

        <Reveal group as="ul" className="mt-14 grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-4">
          {skulkFacts.map((fact) => (
            <li key={fact.label} style={{ background: SKULK.deep }}>
              <RevealItem className="h-full p-6">
                <p className="font-display text-5xl font-bold" style={{ color: SKULK.fox }}>
                  {fact.value}
                </p>
                <p className="mt-3 text-[15px] leading-snug" style={{ color: SKULK.body }}>
                  {fact.label}
                </p>
                <p className="mt-3 font-mono text-[11px]" style={{ color: SKULK.muted }}>
                  {fact.source}
                </p>
              </RevealItem>
            </li>
          ))}
        </Reveal>
      </section>

      {/* the four parts */}
      <section style={{ background: SKULK.deep }}>
        <div className="rail py-24 lg:py-32">
          <Reveal>
            <SectionHead label="Four pages, four pieces" title="Open the part you want to look inside." />
          </Reveal>
          <Reveal group as="ul" className="mt-12 grid gap-5 md:grid-cols-2">
            {skulkParts.map((part) => (
              <li key={part.slug}>
                <RevealItem className="h-full">
                  <Link
                    href={`/work/skulk/${part.slug}`}
                    className="group relative flex h-full min-h-64 flex-col justify-between overflow-hidden rounded-2xl border p-7 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:!border-[rgba(255,122,61,0.55)] sm:p-9"
                    style={{
                      borderColor: SKULK.line,
                      background: "linear-gradient(160deg, rgba(255,250,243,0.06), rgba(255,250,243,0.015))",
                    }}
                  >
                    <Image
                      src={PART_ART[part.slug]}
                      alt=""
                      aria-hidden
                      width={932}
                      height={688}
                      sizes="(min-width: 768px) 30vw, 60vw"
                      className="pointer-events-none absolute -right-10 -top-8 w-[62%] max-w-none rotate-[-4deg] rounded-xl opacity-25 transition-opacity duration-500 group-hover:opacity-45"
                      style={{
                        maskImage: "linear-gradient(210deg, black 10%, transparent 68%)",
                        WebkitMaskImage: "linear-gradient(210deg, black 10%, transparent 68%)",
                      }}
                    />
                    <div className="relative flex items-start justify-between gap-6">
                      <span className="font-mono text-sm" style={{ color: PART_COLOR[part.slug] }}>
                        {part.index}
                      </span>
                      <span className={kicker} style={{ color: SKULK.muted }}>
                        {part.kind}
                      </span>
                    </div>
                    <div className="relative mt-10">
                      <h3 className="font-display text-4xl font-bold sm:text-5xl">{part.name}</h3>
                      <p className="mt-4 max-w-md text-[17px] leading-relaxed" style={{ color: SKULK.body }}>
                        {part.card}
                      </p>
                      <p
                        className="mt-6 inline-flex items-center gap-2 text-sm font-medium"
                        style={{ color: PART_COLOR[part.slug] }}
                      >
                        Read this part
                        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1.5">
                          →
                        </span>
                      </p>
                    </div>
                  </Link>
                </RevealItem>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* one launch */}
      <section className="rail py-24 lg:py-32">
        <Reveal>
          <SectionHead label="One launch, start to finish" title="What happens when you press Open." />
        </Reveal>
        <Reveal group as="ul" className="mt-12 grid gap-px overflow-hidden rounded-2xl border lg:grid-cols-5">
          {skulkLaunch.map((item, i) => (
            <li key={item.step} style={{ background: SKULK.deep }}>
              <RevealItem className="h-full p-6">
                <span className="font-mono text-xs" style={{ color: SKULK.fox }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display mt-4 text-xl font-bold">{item.step}</h3>
                <p className="mt-2 text-[15px] leading-relaxed" style={{ color: SKULK.body }}>
                  {item.detail}
                </p>
              </RevealItem>
            </li>
          ))}
        </Reveal>
      </section>

      {/* honest status */}
      <section style={{ background: SKULK.deep }}>
        <div className="rail py-24 lg:py-32">
          <Reveal>
            <SectionHead label="Where it stands" title="What is proven, and what is not yet." />
            <p className="mt-6 max-w-2xl text-lg leading-relaxed" style={{ color: SKULK.body }}>
              Skulk is new. This is the line between what runs today and what is written but still
              has to be shown working.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {[
              { title: "Proven", items: proven, color: SKULK.teal, mark: "✓" },
              { title: "Not yet", items: notYet, color: SKULK.amber, mark: "…" },
            ].map((col) => (
              <Reveal key={col.title} className="rounded-2xl border p-7 sm:p-9">
                <p className={kicker} style={{ color: col.color }}>
                  {col.title}
                </p>
                <ul className="mt-6 space-y-4">
                  {col.items.map((item) => (
                    <li key={item} className="grid grid-cols-[1.5rem_1fr] gap-2 text-[17px] leading-relaxed">
                      <span aria-hidden className="font-mono" style={{ color: col.color }}>
                        {col.mark}
                      </span>
                      <span style={{ color: SKULK.body }}>{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* close */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0">
          <Image src="/media/world-skulk.avif" alt="" fill sizes="100vw" className="object-cover object-[70%_40%] opacity-80" />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, ${SKULK.deep} 0%, rgba(12,6,28,0.55) 45%, ${SKULK.night} 100%)`,
            }}
          />
        </div>
        <Reveal className="rail relative py-32 text-center lg:py-44">
          <h2
            className="font-display mx-auto max-w-3xl text-balance font-bold leading-[1.02]"
            style={{ fontSize: "var(--text-display)" }}
          >
            A whole skulk of browsers, on one Mac.
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <LiveLink />
            <Link
              href="/work/skulk/app"
              className="rounded-full border px-6 py-3 text-sm font-medium transition-colors duration-200 hover:bg-white/5"
              style={{ borderColor: SKULK.lineStrong }}
            >
              Start with the app →
            </Link>
          </div>
        </Reveal>
      </section>

      <nav aria-label="More case studies" className="rail flex items-center justify-between border-t py-10 text-sm" style={{ borderColor: SKULK.line }}>
        <Link href={`/work/${prev.slug}`} className="transition-opacity hover:opacity-70" style={{ color: SKULK.muted }}>
          ← <span style={{ color: SKULK.cream }}>{prev.name}</span>
        </Link>
        <Link href={`/work/${next.slug}`} className="transition-opacity hover:opacity-70" style={{ color: SKULK.muted }}>
          <span style={{ color: SKULK.cream }}>{next.name}</span> →
        </Link>
      </nav>
    </div>
  );
}

/* ── Part pages ───────────────────────────────────────────────────────── */

function PartVisual({ slug }: { slug: SkulkPart["slug"] }) {
  if (slug === "app") {
    return (
      <div className="grid gap-5">
        <RelayPath />
        <ExitRace />
      </div>
    );
  }
  if (slug === "engine") return <CanvasSeedDemo />;
  if (slug === "cloud") return <CheckInFlow />;
  return <KeysMap />;
}

const VISUAL_HEAD: Record<SkulkPart["slug"], { label: string; title: string }> = {
  app: { label: "See it move", title: "The route out, and the race to find where it ends." },
  engine: { label: "Try it", title: "Pick a profile. Read the canvas back." },
  cloud: { label: "The check-in", title: "Four messages, and the last one is offline." },
  security: { label: "The three keys", title: "Where each one lives, and what it can sign." },
};

function AppShots() {
  const cards = [
    { src: "/projects/skulk/card-connection.avif", alt: "Connection card: proxy, exit address, location, timezone and language", w: 932, h: 688 },
    { src: "/projects/skulk/card-device.avif", alt: "Device card: system, screen, CPU cores, graphics and user agent", w: 932, h: 688 },
  ];
  return (
    <section style={{ background: SKULK.deep }}>
      <div className="rail py-24 lg:py-28">
        <Reveal>
          <SectionHead label="The real thing" title="Ten profiles, one list." />
        </Reveal>
        <Reveal className="mt-12">
          <AppWindow
            src="/projects/skulk/table.avif"
            alt="The Skulk profile table with folders, tags, proxy status and location for each profile"
            width={2000}
            height={1250}
          />
        </Reveal>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {cards.map((card) => (
            <Reveal key={card.src}>
              <figure className="overflow-hidden rounded-2xl border" style={{ borderColor: SKULK.line }}>
                <Image src={card.src} alt={card.alt} width={card.w} height={card.h} sizes="(min-width: 768px) 46vw, 94vw" className="block h-auto w-full" />
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function PatchTable() {
  return (
    <section style={{ background: SKULK.deep }}>
      <div className="rail py-24 lg:py-28">
        <Reveal>
          <SectionHead label="All eight patches" title="What each one does, and how far it is proven." />
        </Reveal>
        <Reveal group as="ul" className="mt-12 overflow-hidden rounded-2xl border">
          {skulkPatches.map((patch, i) => (
            <li key={patch.name} style={{ borderTop: i ? `1px solid ${SKULK.line}` : undefined }}>
              <RevealItem className="grid gap-2 p-5 sm:grid-cols-[10rem_1fr_auto] sm:items-baseline sm:gap-6 sm:p-6">
                <h3 className="font-display text-xl font-bold">{patch.name}</h3>
                <p className="text-[15px] leading-relaxed" style={{ color: SKULK.body }}>
                  {patch.what}
                </p>
                <span
                  className="w-fit rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em]"
                  style={
                    patch.status === "verified"
                      ? { borderColor: "rgba(46,230,197,0.5)", color: SKULK.teal }
                      : { borderColor: "rgba(255,179,61,0.45)", color: SKULK.amber }
                  }
                >
                  {patch.status === "verified" ? "Verified in a built engine" : "Written, not yet verified"}
                </span>
              </RevealItem>
            </li>
          ))}
        </Reveal>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed" style={{ color: SKULK.muted }}>
          &ldquo;Written&rdquo; means the patch applies cleanly and its unit tests pass. It becomes
          &ldquo;verified&rdquo; only once a full engine is built with it and the result is measured in a running browser.
        </p>
      </div>
    </section>
  );
}

export function SkulkPartPage({ part }: { part: SkulkPart }) {
  const color = PART_COLOR[part.slug];
  const index = skulkParts.findIndex((p) => p.slug === part.slug);
  const nextPart = skulkParts[(index + 1) % skulkParts.length];
  const head = VISUAL_HEAD[part.slug];

  return (
    <div className={ROOT} style={{ background: SKULK.night, color: SKULK.cream }}>
      {/* hero */}
      <header className="relative overflow-hidden pt-36 pb-20 lg:pt-44 lg:pb-28">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Image
            src="/media/world-skulk.avif"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[96%_center] opacity-60 lg:object-[72%_center] lg:opacity-70"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(100deg, rgba(12,6,28,0.94) 0%, rgba(12,6,28,0.8) 45%, rgba(12,6,28,0.5) 100%)",
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-40"
            style={{ background: `linear-gradient(180deg, transparent, ${SKULK.night})` }}
          />
        </div>
        <div className="rail relative">
          <Link
            href="/work/skulk"
            className="font-mono text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-70"
            style={{ color: SKULK.muted }}
          >
            ← Skulk
          </Link>
          <p className={`${kicker} mt-10`} style={{ color }}>
            {part.index} · {part.kind}
          </p>
          <h1
            className="font-display mt-5 max-w-5xl text-balance font-bold leading-[0.98]"
            style={{ fontSize: "clamp(2.5rem, 6.6vw, 5.5rem)" }}
          >
            {part.title}
          </h1>
          <p className="mt-7 max-w-2xl text-xl leading-relaxed" style={{ color: SKULK.body }}>
            {part.lead}
          </p>
          <ul className="mt-9 flex flex-wrap gap-2">
            {part.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border px-3 py-1 font-mono text-xs"
                style={{ borderColor: SKULK.lineStrong, color: SKULK.body, background: "rgba(255,250,243,0.04)" }}
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <Subnav current={part.slug} />

      {/* the working visual */}
      <section className="rail py-20 lg:py-28">
        <Reveal>
          <SectionHead label={head.label} title={head.title} color={color} />
        </Reveal>
        <Reveal className="mt-10">
          <PartVisual slug={part.slug} />
        </Reveal>
      </section>

      {/* the engineering, section by section */}
      <div className="rail pb-8">
        {part.sections.map((section, i) => (
          <Reveal
            key={section.title}
            as="section"
            className="grid gap-8 border-t py-16 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:py-20"
          >
            <div>
              <p className="font-mono text-sm" style={{ color }}>
                {String(i + 1).padStart(2, "0")}
              </p>
              <p className={`${kicker} mt-3`} style={{ color: SKULK.muted }}>
                {section.kicker}
              </p>
            </div>
            <div>
              <h2
                className="font-display text-balance font-bold leading-[1.08]"
                style={{ fontSize: "var(--text-title)" }}
              >
                {section.title}
              </h2>
              <div className="mt-6 max-w-2xl space-y-5 text-[17px] leading-relaxed" style={{ color: SKULK.body }}>
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {section.points && (
                <dl className="mt-8 grid max-w-2xl gap-px overflow-hidden rounded-xl border sm:grid-cols-2">
                  {section.points.map((point) => (
                    <div key={point.label} className="p-4" style={{ background: SKULK.deep }}>
                      <dt className="font-mono text-[11px] uppercase tracking-[0.16em]" style={{ color }}>
                        {point.label}
                      </dt>
                      <dd className="mt-2 text-[15px] leading-snug" style={{ color: SKULK.cream }}>
                        {point.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </Reveal>
        ))}
      </div>

      {part.slug === "app" && <AppShots />}
      {part.slug === "engine" && <PatchTable />}

      {/* onward */}
      <section className="rail py-24 lg:py-28">
        <Link
          href={`/work/skulk/${nextPart.slug}`}
          className="group block rounded-2xl border p-8 transition-colors duration-300 hover:bg-white/[0.03] sm:p-12"
          style={{ borderColor: SKULK.lineStrong }}
        >
          <p className={kicker} style={{ color: PART_COLOR[nextPart.slug] }}>
            Next · {nextPart.index}
          </p>
          <p className="font-display mt-4 flex items-baseline justify-between gap-6 text-4xl font-bold sm:text-6xl">
            {nextPart.name}
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-2">
              →
            </span>
          </p>
          <p className="mt-4 max-w-xl text-lg" style={{ color: SKULK.body }}>
            {nextPart.card}
          </p>
        </Link>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <LiveLink />
          <Link href="/work/skulk" className="text-sm transition-opacity hover:opacity-70" style={{ color: SKULK.muted }}>
            ← Back to the Skulk overview
          </Link>
        </div>
      </section>
    </div>
  );
}
