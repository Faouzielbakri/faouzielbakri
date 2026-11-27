import type { FormDefinition } from "./types";

/**
 * Not a form of this site: the Genius client portal posts its stage approvals
 * here (and a draft on every visit), so they land in the dashboard and by email.
 */
export const geniusPortal: FormDefinition = {
  slug: "genius-portal",
  title: "Genius client portal: approvals",
  client: "Genius Digital Marketing",
  external: "https://genius.faouzielbakri.com/portal",
  eyebrow: "",
  heading: ["", ""],
  lead: "",
  minutes: 0,
  sections: [],
};
