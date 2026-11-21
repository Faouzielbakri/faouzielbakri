"use client";

/**
 * Skulk — the backdrop is the product: a fan of real Skulk windows, each one a
 * different identity. The copy stays on the calm left; on small screens, where
 * the fan is cropped away, the app itself is shown instead.
 */
import Image from "next/image";
import { ChipRow, CtaRow, IndexLabel, PanelShell, type PanelProps } from "./shared";

/** One profile's identity, as the app shows it (profile #12 in the capture). */
const IDENTITY = [
  { label: "System", value: "Windows" },
  { label: "Location", value: "Berlin" },
  { label: "Language", value: "de-DE" },
];

export function SkulkPanel(props: PanelProps) {
  const { project, world } = props;

  return (
    <PanelShell world={world}>
      <div className="grid items-center gap-12 lg:grid-cols-[5fr_6fr]">
        <div>
          <IndexLabel {...props} />
          <h3
            className="font-display mt-4 font-bold uppercase leading-none"
            style={{ fontSize: "clamp(3rem, 6vw, 5.5rem)", color: world.fg }}
          >
            Skulk
            <span style={{ color: world.cta.bg }}>.</span>
          </h3>
          <p
            className="mt-2 font-mono text-[11px] uppercase tracking-[0.3em]"
            style={{ color: world.muted }}
          >
            One Mac → many browsers
          </p>
          <p className="mt-5 max-w-md text-lg leading-relaxed" style={{ color: world.body }}>
            {project.tagline}
          </p>
          <dl className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
            {IDENTITY.map((item) => (
              <div key={item.label}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: world.muted }}>
                  {item.label}
                </dt>
                <dd className="mt-1 font-mono text-sm" style={{ color: world.link }}>
                  {item.value}
                </dd>
              </div>
            ))}
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: world.muted }}>
                Really
              </dt>
              <dd className="mt-1 font-mono text-sm" style={{ color: world.fg }}>
                the same Mac
              </dd>
            </div>
          </dl>
          <ChipRow project={project} world={world} className="mt-7" max={6} />
          <CtaRow project={project} world={world} className="mt-8" />
        </div>

        {/* Desktop: the right half is left to the backdrop's window fan. */}
        <div className="lg:hidden">
          {project.screenshots.desktop[0] && (
            <figure
              className="overflow-hidden rounded-xl border"
              style={{ borderColor: world.chip.border }}
            >
              <Image
                src={project.screenshots.desktop[0]}
                alt={project.alt}
                width={2000}
                height={1250}
                sizes="92vw"
                className="block h-auto w-full"
              />
            </figure>
          )}
        </div>
      </div>
    </PanelShell>
  );
}
