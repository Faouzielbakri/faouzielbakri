import Link from "next/link";
import { ArrowUpRight, Check, ChevronDown, Inbox, MessageSquareReply, Send, Trash2 } from "lucide-react";
import { importOutreach, markOutreach, removeOutreach } from "@/app/admin/actions";
import type { OutreachReport } from "@/lib/dashboard-extras";
import { Eyebrow, Tile, ago } from "./bits";
import { CopyButton } from "./copy-button";

type Message = OutreachReport["campaigns"][number]["messages"][number];

const CHANNEL: Record<string, string> = { email: "Email", linkedin: "LinkedIn", x: "X", form: "Contact form" };

/** Where pressing "Open" takes you: a ready-written mail, or the person's page. */
function openHref(m: Message) {
  if (m.channel !== "email") return m.target;
  const query = [m.subject ? `subject=${encodeURIComponent(m.subject)}` : "", `body=${encodeURIComponent(m.body)}`]
    .filter(Boolean)
    .join("&");
  return `mailto:${m.target}?${query}`;
}

function Mark({ m, field, now }: { m: Message; field: "sent" | "replied"; now: number }) {
  const at = field === "sent" ? m.sentAt : m.repliedAt;
  const Icon = at ? Check : field === "sent" ? Send : MessageSquareReply;
  const idle = field === "sent" ? "Mark as sent" : "Mark as replied";
  return (
    <form action={markOutreach}>
      <input type="hidden" name="id" value={m.id} />
      <input type="hidden" name="field" value={field} />
      <button
        type="submit"
        title={at ? "Press to undo" : undefined}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
          at
            ? "bg-[#0fa37a]/12 text-[#0b7d5e]"
            : field === "sent"
              ? "bg-ink text-bg hover:bg-accent"
              : "border border-line text-ink-soft hover:border-ink hover:text-ink"
        }`}
      >
        <Icon className="size-3.5" aria-hidden />
        {at ? `${field === "sent" ? "Sent" : "Replied"} ${ago(at, now)}` : idle}
      </button>
    </form>
  );
}

/** The Outreach view: every message to send, its exact text, and what happened to it. */
export function OutreachView({ report, now, bad }: { report: OutreachReport; now: number; bad: boolean }) {
  return (
    <div className="grid grid-cols-12 gap-4">
      {report.campaigns.map(({ campaign, proposal, messages }) => {
        const sent = messages.filter((m) => m.sentAt).length;
        const replied = messages.filter((m) => m.repliedAt).length;
        const next = messages.find((m) => !m.sentAt);
        return (
          <Tile key={campaign} className="col-span-12">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Eyebrow>{proposal?.client ?? campaign}</Eyebrow>
                <h2 className="font-display mt-2 text-2xl font-bold leading-tight">{proposal?.title ?? campaign}</h2>
                <p className="mt-1 text-sm text-muted">
                  {sent} of {messages.length} sent · {replied} {replied === 1 ? "reply" : "replies"}
                </p>
              </div>
              {proposal ? (
                <Link
                  href="/admin?view=proposals"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line px-3 py-1 text-[12px] text-ink-soft transition-colors hover:border-ink hover:text-ink"
                >
                  Who opened the page <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
              ) : null}
            </div>

            <div className="mt-5 space-y-3">
              {messages.map((m) => (
                <details key={m.id} id={`m${m.id}`} open={m.id === next?.id} className="group scroll-mt-6 rounded-2xl bg-bg">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm [&::-webkit-details-marker]:hidden">
                    <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" aria-hidden />
                    <span className={`font-medium ${m.sentAt ? "text-muted line-through" : ""}`}>{m.name}</span>
                    {m.role ? <span className="text-ink-soft">{m.role}</span> : null}
                    <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {CHANNEL[m.channel] ?? m.channel}
                    </span>
                    <span className="ml-auto flex flex-wrap items-center gap-2">
                      {m.repliedAt ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-white">
                          Replied {ago(m.repliedAt, now)}
                        </span>
                      ) : null}
                      {m.sentAt ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0fa37a]/12 px-2 py-0.5 text-[11px] font-medium text-[#0b7d5e]">
                          <Check className="size-3" aria-hidden />
                          Sent {ago(m.sentAt, now)}
                        </span>
                      ) : (
                        <span className="text-[12px] text-muted">Not sent</span>
                      )}
                    </span>
                  </summary>

                  <div className="border-t border-line px-4 py-4">
                    <p className="break-all font-mono text-[12px] text-muted">{m.target}</p>
                    {m.note ? <p className="mt-2 text-[13px] text-ink-soft">{m.note}</p> : null}
                    {m.subject ? <p className="mt-4 text-sm font-medium">{m.subject}</p> : null}
                    <p className="mt-3 max-w-[68ch] whitespace-pre-wrap break-words text-sm leading-relaxed">{m.body}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-2.5">
                    {m.subject ? <CopyButton text={m.subject} label="Copy subject" /> : null}
                    <CopyButton text={m.body} label="Copy message" />
                    {m.channel === "email" ? <CopyButton text={m.target} label="Copy address" /> : null}
                    <a
                      href={openHref(m)}
                      target={m.channel === "email" ? undefined : "_blank"}
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-[12px] text-ink-soft transition-colors hover:border-ink hover:text-ink"
                    >
                      {m.channel === "email" ? "Open in mail app" : "Open profile"}
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </a>
                    <span className="ml-auto flex flex-wrap items-center gap-2">
                      {m.sentAt ? <Mark m={m} field="replied" now={now} /> : null}
                      <Mark m={m} field="sent" now={now} />
                      <form action={removeOutreach}>
                        <input type="hidden" name="id" value={m.id} />
                        <button
                          type="submit"
                          title="Remove this message from the list"
                          className="inline-flex size-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-accent-deep"
                        >
                          <Trash2 className="size-3.5" aria-hidden />
                          <span className="sr-only">Remove</span>
                        </button>
                      </form>
                    </span>
                  </div>
                </details>
              ))}
            </div>
          </Tile>
        );
      })}

      {report.campaigns.length === 0 ? (
        <Tile className="col-span-12">
          <p className="flex items-center gap-3 text-sm text-muted">
            <Inbox className="size-4 shrink-0" aria-hidden />
            {report.connected
              ? "Nothing to send yet. Paste a list below."
              : "No database connected, so there is nowhere to keep the list."}
          </p>
        </Tile>
      ) : null}

      <Tile className="col-span-12">
        <details open={report.campaigns.length === 0 || bad}>
          <summary className="cursor-pointer text-sm font-medium">Paste a list of messages</summary>
          <form action={importOutreach} className="mt-4">
            <textarea
              name="json"
              required
              rows={8}
              spellCheck={false}
              placeholder='[{ "campaign": "mkbhd", "name": "…", "role": "…", "channel": "email | linkedin | x | form", "target": "…", "subject": "…", "body": "…", "note": "…" }]'
              className="field font-mono text-[12px]"
            />
            {bad ? <p className="mt-2 text-sm text-accent-deep">That was not a valid list. Nothing was saved.</p> : null}
            <button
              type="submit"
              className="mt-3 rounded-full bg-ink px-5 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent"
            >
              Save list
            </button>
          </form>
          <p className="mt-3 text-[12px] text-muted">
            Pasting again updates the wording of messages you have not sent, and never touches a sent one. The people
            and the text stay in the database, not in the public repository.
          </p>
        </details>
      </Tile>
    </div>
  );
}
