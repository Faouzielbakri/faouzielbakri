/**
 * Copy for the Skulk section (/work/skulk and its part pages).
 *
 * Same rule as projects.ts: nothing here that the repos cannot back. Where a
 * piece is written but not yet proven in a built engine, the page says so.
 */

export const SKULK_URL = "https://skulk.faouzielbakri.com";

/** Deep purple and fox orange, taken from Skulk's own logo and app. */
export const SKULK = {
  night: "#0d0720",
  deep: "#140b2e",
  panel: "#1b1033",
  line: "rgba(167,139,250,0.18)",
  lineStrong: "rgba(167,139,250,0.34)",
  cream: "#fffaf3",
  body: "rgba(255,250,243,0.82)",
  muted: "rgba(255,250,243,0.52)",
  fox: "#ff7a3d",
  amber: "#ffb33d",
  pink: "#ff5ea8",
  violet: "#a78bfa",
  teal: "#2ee6c5",
} as const;

export type SkulkPartSlug = "app" | "engine" | "cloud" | "security";

export type SkulkStatus = "verified" | "written";

export type SkulkSection = {
  kicker: string;
  title: string;
  body: string[];
  /** Short facts set beside the prose */
  points?: { label: string; detail: string }[];
};

export type SkulkPart = {
  slug: SkulkPartSlug;
  /** Two-digit index shown in the subnav and on the hub */
  index: string;
  name: string;
  /** What kind of thing it is, in a few words */
  kind: string;
  title: string;
  lead: string;
  /** One line for the hub card */
  card: string;
  stack: string[];
  sections: SkulkSection[];
  seo: { title: string; description: string };
};

export const skulkParts: SkulkPart[] = [
  {
    slug: "app",
    index: "01",
    name: "The app",
    kind: "Desktop · Rust + Tauri 2",
    title: "A browser launcher that keeps its promises after a crash.",
    lead: "The desktop app owns every profile: its folder, its device, its proxy and the browser process itself. The core is Rust; the window is React.",
    card: "Rust core, a local proxy relay per open browser, and profiles that survive a crash.",
    stack: ["Rust", "Tauri 2", "SQLite", "tokio", "React 19", "TanStack Query", "Python sidecar"],
    sections: [
      {
        kicker: "Launch",
        title: "Started like a normal browser, because it is one.",
        body: [
          "Automation frameworks start a browser with a control channel attached, and a page can find that channel. Skulk starts the engine the way a person would: a profile folder and nothing else.",
          "The identity goes in through environment variables the engine reads at start. They are split into chunks because Windows caps one variable at 2,047 characters.",
        ],
        points: [
          { label: "No automation channel", detail: "Launched directly, not through Playwright." },
          { label: "Same device every time", detail: "The identity is generated once and replayed on each launch." },
        ],
      },
      {
        kicker: "Network",
        title: "A relay on your own machine, one per open browser.",
        body: [
          "Firefox cannot log in to a SOCKS5 proxy. So each open profile talks to a small relay that Skulk runs locally, and the relay dials the real proxy with the credentials.",
          "The relay has no password of its own, so who can reach it matters. On macOS and Linux it listens on a socket file inside a folder only the current user can open: no other account and no web page can borrow the proxy. DNS is resolved at the proxy too.",
        ],
        points: [
          { label: "macOS and Linux", detail: "A socket file in a user-only folder." },
          { label: "Windows", detail: "A port on 127.0.0.1, where Firefox has no such sockets." },
        ],
      },
      {
        kicker: "Speed",
        title: "Four lookups race. The first valid answer wins.",
        body: [
          "A profile's timezone, language and location must match where its proxy comes out. Finding that exit address is the slow part of making a profile.",
          "Skulk sends four lookups through the proxy at once and keeps the first valid answer. The address is then located offline, from a database on disk, so creating a profile never waits on a chain of one-at-a-time network calls.",
        ],
      },
      {
        kicker: "Recovery",
        title: "If Skulk dies, the browsers do not.",
        body: [
          "While a browser is open, a small record of it sits on disk: the process, and the relay it is using. After a crash, a force quit or a reload, Skulk reads those records, finds the browsers still running and attaches to them again, with the relay back on the same address.",
          "Quitting on purpose asks first if browsers are open.",
        ],
      },
      {
        kicker: "Data",
        title: "Backed up when a browser closes. Restorable for 30 days after delete.",
        body: [
          "A profile packs into one .skulk file: settings and browser data, without caches. That same file is what backups, export and import all use.",
          "A backup is taken each time a browser closes. A deleted profile leaves one behind and can be brought back for 30 days.",
        ],
        points: [
          { label: "Format", detail: "zstd-compressed tar with a manifest." },
          { label: "Tested", detail: "71 unit tests in the Rust core." },
        ],
      },
    ],
    seo: {
      title: "Skulk desktop app — Rust + Tauri Browser Profile Manager (Case Study)",
      description:
        "How the Skulk desktop app launches isolated browser profiles from a Rust core: a local SOCKS5 relay per browser, a four-way exit-IP race, crash recovery and one-file backups.",
    },
  },
  {
    slug: "engine",
    index: "02",
    name: "The engine",
    kind: "Browser · C++ patches on Firefox",
    title: "Change how the picture is drawn, not what is read back.",
    lead: "Skulk's browser is Firefox, through the open-source Camoufox build, with eight C++ patches of its own on top. Each one gives a profile a signal that is its own and stays the same.",
    card: "Eight C++ patches on Firefox so each profile draws, sounds and measures like its own machine.",
    stack: ["C++", "Firefox 158", "Camoufox", "Python tooling", "GitHub Actions", "Ed25519"],
    sections: [
      {
        kicker: "The problem",
        title: "Two profiles on one Mac draw the same pixels.",
        body: [
          "A page can draw text on a hidden canvas and read the pixels back. The result depends on the machine, so it works as a serial number. Every profile on one computer gets the same number, which links them.",
          "The usual fix adds random noise when the page reads the pixels. Test sites catch that: the picture changes on every read, and pixels the page wrote itself come back wrong.",
        ],
      },
      {
        kicker: "The fix",
        title: "Move the text a fraction of a pixel. Leave readback exact.",
        body: [
          "Skulk's canvas patch draws text between 0.02 and 0.12 of a pixel off, and a fraction of a percent larger. Glyph edges blend a little differently, so the pixels differ from profile to profile.",
          "The amounts come from one number drawn once per profile, so the same profile reads back the same pixels on every read and in every session. Everything with a known right answer stays exact: solid fills, shapes, images, text measurement, and pixels the page wrote itself.",
        ],
        points: [
          { label: "Per profile", detail: "One seed, drawn once." },
          { label: "Stable", detail: "Same pixels on every read." },
          { label: "Exact where it can be checked", detail: "Fills, shapes, images, measureText." },
        ],
      },
      {
        kicker: "Same rule, three more signals",
        title: "WebGL, audio and fonts follow the profile too.",
        body: [
          "WebGL: where a vertex shader is handed to the graphics driver, the patch nudges the final position sideways by 0.008 to 0.03 of a pixel. Audio: the compressor works with a threshold a few thousandths of a decibel off. Both use the same per-profile seed.",
          "Fonts: a Windows identity running on a Mac was missing font names every real Windows Firefox has, although the files were there. A patch maps those names to the right family.",
        ],
      },
      {
        kicker: "Shipping",
        title: "A 2.4 GB engine, cut down to what one identity needs.",
        body: [
          "The built engine is 2.4 GB, and 2 GB of that is fonts: it carries the fonts of macOS, Windows and Linux so any identity shows the right ones. A tool splits it into a base and one font pack per system.",
          "A profile downloads the 316 MB base and only its own pack. A pack that did not change between two versions is copied from the one already installed instead of downloaded again.",
        ],
        points: [
          { label: "Base", detail: "316 MB download." },
          { label: "Windows fonts", detail: "157 MB." },
          { label: "macOS fonts", detail: "456 MB." },
          { label: "Linux fonts", detail: "78 MB." },
        ],
      },
    ],
    seo: {
      title: "Skulk engine — C++ Patches on Firefox for Stable Canvas, WebGL and Audio (Case Study)",
      description:
        "Eight C++ patches on Firefox: per-profile canvas, WebGL and audio output that stays identical across reads, Windows font names off Windows, and a 2.4 GB engine split into packs.",
    },
  },
  {
    slug: "cloud",
    index: "03",
    name: "The server",
    kind: "Web · Next.js 16 + PostgreSQL",
    title: "A server the app does not have to trust.",
    lead: "Accounts, plans and downloads live on a Next.js server. It tells each install what it may do, and signs the answer so that nobody, the server's own operator included, can fake one.",
    card: "Accounts, signed check-ins and resumable downloads on Next.js 16, Prisma and Better Auth.",
    stack: ["Next.js 16", "Prisma 7", "PostgreSQL", "Better Auth", "Ed25519", "Docker", "Hetzner"],
    sections: [
      {
        kicker: "Sign-in",
        title: "The desktop app never sees a password.",
        body: [
          "Signing in happens in the browser. The app makes a random secret, opens the site with only the secret's hash, and gets a one-time code back through a skulk:// link.",
          "Code and secret together are traded for a session. The code alone is worthless to anyone who intercepts it.",
        ],
      },
      {
        kicker: "Check-in",
        title: "What the app may do arrives signed, and works offline.",
        body: [
          "At each check-in the server answers with the plan's limits, the oldest app version still allowed, and a time by which the app must ask again. The answer is signed with a key whose public half is built into the app.",
          "The app keeps that answer on disk and works offline until it expires. Editing the file, or pointing the app at another server, gives nothing: the signature would not match.",
        ],
        points: [
          { label: "Signature", detail: "Ed25519." },
          { label: "Offline", detail: "Until the answer's own deadline." },
        ],
      },
      {
        kicker: "Builds",
        title: "Uploaded by checksum, published only when signed.",
        body: [
          "Build files are stored under their SHA-256, so a file the server already holds is never uploaded twice. A new engine whose fonts did not change uploads the base alone.",
          "The server refuses a build that is not signed by the release key, and downloads can resume where they broke off.",
        ],
      },
      {
        kicker: "Admin",
        title: "Behind a role and a phone code.",
        body: [
          "The admin pages need the admin role and a one-time code from a phone. There is deliberately no page or setting that can make someone an admin: that takes a command run on the server itself.",
        ],
        points: [{ label: "Tested", detail: "38 tests on the server." }],
      },
    ],
    seo: {
      title: "Skulk server — Signed Licensing and Releases on Next.js 16 (Case Study)",
      description:
        "A Next.js 16 server that signs every licence answer with Ed25519, signs desktop apps in without ever seeing a password, and publishes builds only when they carry a release signature.",
    },
  },
  {
    slug: "security",
    index: "04",
    name: "The keys",
    kind: "Security · signing and encryption",
    title: "Three keys, three places, on purpose.",
    lead: "The question behind the design: if someone breaks into the server, what can they make an installed app do? The answer had to be nothing.",
    card: "Three signing keys kept in three places, so a break-in at the server installs nothing.",
    stack: ["Ed25519", "XChaCha20-Poly1305", "Argon2id", "SHA-256", "Hash-locked dependencies"],
    sections: [
      {
        kicker: "Releases",
        title: "The server stores builds. It cannot bless one.",
        body: [
          "Every engine and app build is signed by a release key that exists only where builds are made. The server holds the public half and refuses anything unsigned. The app then checks the signature again itself, before it downloads a byte or trusts a checksum.",
          "So neither a stolen upload token nor a break-in at the server can make an app install something.",
        ],
      },
      {
        kicker: "Updates",
        title: "Self-update with a key that never touches the server.",
        body: [
          "The app replaces itself only with an archive signed by the update key. Its public half is built into the app; its private half exists only where the app is built. The server just stores the file and its signature.",
        ],
      },
      {
        kicker: "At rest",
        title: "Proxy logins and notes are sealed on disk.",
        body: [
          "Each workspace has a 32-byte key. Sensitive fields in the database are sealed with it, using XChaCha20-Poly1305 with a fresh random nonce each time.",
          "Exported .skulk files are sealed with a key derived from a password through Argon2id, so a profile can move between machines safely.",
        ],
        points: [
          { label: "Cipher", detail: "XChaCha20-Poly1305, authenticated." },
          { label: "Password files", detail: "Argon2id key derivation." },
        ],
      },
      {
        kicker: "What is not done",
        title: "The workspace key is not in the Keychain yet.",
        body: [
          "The plan is the macOS Keychain. Until the app is signed with an Apple developer identity, every build has a different signature and macOS would ask for Keychain access again after each update. For now the key sits in a file only its owner can read.",
          "It is written down here because a security page that lists only wins is not one.",
        ],
      },
    ],
    seo: {
      title: "Skulk security — Three Signing Keys and Encryption at Rest (Case Study)",
      description:
        "How Skulk splits trust across three Ed25519 keys so a compromised server cannot push code to installed apps, and seals secrets on disk with XChaCha20-Poly1305 and Argon2id.",
    },
  },
];

export function getSkulkPart(slug: string): SkulkPart | undefined {
  return skulkParts.find((p) => p.slug === slug);
}

/** The eight engine patches and how far each one has been proven. */
export const skulkPatches: { name: string; what: string; status: SkulkStatus }[] = [
  { name: "Camera", what: "A profile's own picture or clip as its webcam, with fresh sensor noise on every frame.", status: "verified" },
  { name: "Canvas", what: "Text drawn a fraction of a pixel off, per profile, identical on every read.", status: "written" },
  { name: "WebGL", what: "Shader output nudged by a per-profile amount; flat shapes on pixel edges stay exact.", status: "written" },
  { name: "Audio", what: "Compressor threshold a few thousandths of a decibel off, per profile.", status: "written" },
  { name: "Fonts", what: "Windows font names resolve on macOS and Linux for a Windows identity.", status: "written" },
  { name: "Android", what: "Pointer, orientation and system font of a phone, for an Android identity.", status: "written" },
  { name: "Location prompt", what: "A site has to ask before it gets a location, as in any real Firefox.", status: "written" },
  { name: "Microphone", what: "A microphone that reports what a real one does, with quiet room tone instead of silence.", status: "written" },
];

/** The three signing keys: where each lives, what it signs, who checks it. */
export const skulkKeys = [
  {
    id: "licence",
    name: "Licence key",
    lives: "On the server",
    signs: "What each install is told: plan, limits, oldest allowed version.",
    checkedBy: "The app, with the public half built in.",
    ifStolen: "Could hand out plans. Could not make an app install or run anything.",
    color: SKULK.violet,
  },
  {
    id: "release",
    name: "Release key",
    lives: "With the build workflows only",
    signs: "Every engine and app build.",
    checkedBy: "The server on upload, then the app again before download.",
    ifStolen: "This is the key that guards what gets installed, which is why it is not on the server.",
    color: SKULK.fox,
  },
  {
    id: "update",
    name: "Update key",
    lives: "Where the app is built",
    signs: "The archive the app replaces itself with.",
    checkedBy: "The app, before it swaps itself out.",
    ifStolen: "Kept apart from the server, which only stores the file and its signature.",
    color: SKULK.teal,
  },
] as const;

/** How one launch goes, start to finish. */
export const skulkLaunch = [
  { step: "Pick a profile", detail: "Its folder, device and proxy are already saved." },
  { step: "Relay starts", detail: "A local SOCKS5 relay comes up for this browser alone." },
  { step: "Exit address", detail: "Four lookups race through the proxy; the first valid one wins." },
  { step: "Identity replayed", detail: "The saved device goes to the engine at start, the same as last time." },
  { step: "Browser opens", detail: "A normal browser start. No automation channel for a page to find." },
];

/** Hub facts. Each carries where the number comes from. */
export const skulkFacts = [
  { value: "3", label: "codebases: desktop app, engine, server", source: "skulk, skulk-engine, skulk-cloud" },
  { value: "8", label: "C++ patches on Firefox", source: "skulk-engine/patches" },
  { value: "71", label: "unit tests in the Rust core", source: "#[test] count, src-tauri" },
  { value: "3", label: "signing keys, kept in three places", source: "skulk-cloud README, Keys" },
];
