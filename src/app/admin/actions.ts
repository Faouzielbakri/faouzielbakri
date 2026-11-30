"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, OWNER_COOKIE, checkPassword, isAdmin, sessionToken } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export async function signIn(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    // A fixed pause makes guessing slow without locking the owner out.
    await new Promise((resolve) => setTimeout(resolve, 700));
    redirect("/admin?wrong=1");
  }
  const jar = await cookies();
  const base = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
  jar.set(ADMIN_COOKIE, sessionToken()!, { ...base, maxAge: 60 * 60 * 24 * 30 });
  jar.set(OWNER_COOKIE, "1", { ...base, maxAge: 60 * 60 * 24 * 365 });
  redirect("/admin");
}

export async function signOut() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin");
}

/** Removes one recorded read of a proposal: a test of mine, or my own phone. */
export async function removeProposalRead(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const slug = String(formData.get("slug") ?? "");
  const visitor = String(formData.get("visitor") ?? "");
  if (/^[a-z0-9-]+$/.test(slug) && /^[a-f0-9]{16}$/.test(visitor)) {
    await db()?.event.deleteMany({
      where: { path: `/proposals/${slug}`, visitor, name: { startsWith: "proposal_" } },
    });
  }
  redirect("/admin?view=proposals");
}

/** Removes one form response: usually a test of mine. */
export async function removeFormResponse(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(formData.get("id"));
  if (Number.isInteger(id) && id > 0) await db()?.formResponse.deleteMany({ where: { id } });
  redirect("/admin?view=forms");
}

const CHANNELS = ["email", "linkedin", "x", "form"];
const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/**
 * Loads a pasted list of messages: [{ campaign, name, role?, channel, target,
 * subject?, body, note? }]. Pasting again updates the wording of anything not
 * sent yet and leaves sent messages exactly as they went out.
 */
export async function importOutreach(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const prisma = db();
  let list: unknown = null;
  try {
    list = JSON.parse(String(formData.get("json") ?? ""));
  } catch {}
  if (!prisma || !Array.isArray(list)) redirect("/admin?view=outreach&bad=1");

  let position = 0;
  for (const item of list.slice(0, 200) as Record<string, unknown>[]) {
    const campaign = text(item?.campaign, 60);
    const name = text(item?.name, 120);
    const channel = text(item?.channel, 20);
    const target = text(item?.target, 500);
    const body = text(item?.body, 8000);
    if (!/^[a-z0-9-]+$/.test(campaign) || !name || !CHANNELS.includes(channel) || !target || !body) continue;
    const fields = {
      position: position++,
      role: text(item.role, 160) || null,
      target,
      subject: text(item.subject, 300) || null,
      body,
      note: text(item.note, 500) || null,
    };
    const key = { campaign_name_channel: { campaign, name, channel } };
    const existing = await prisma.outreach.findUnique({ where: key });
    if (!existing) await prisma.outreach.create({ data: { campaign, name, channel, ...fields } });
    else if (!existing.sentAt) await prisma.outreach.update({ where: key, data: fields });
  }
  redirect("/admin?view=outreach");
}

/** Stamps a message as sent or answered, or clears the stamp when pressed again. */
export async function markOutreach(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(formData.get("id"));
  const field = formData.get("field") === "replied" ? "repliedAt" : "sentAt";
  const prisma = db();
  if (prisma && Number.isInteger(id) && id > 0) {
    const row = await prisma.outreach.findUnique({ where: { id } });
    if (row) {
      const next = row[field] ? null : new Date();
      // A message that was not sent cannot have been answered.
      const data = field === "sentAt" && !next ? { sentAt: null, repliedAt: null } : { [field]: next };
      await prisma.outreach.update({ where: { id }, data });
    }
  }
  redirect("/admin?view=outreach");
}

export async function removeOutreach(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(formData.get("id"));
  if (Number.isInteger(id) && id > 0) await db()?.outreach.deleteMany({ where: { id } });
  redirect("/admin?view=outreach");
}
