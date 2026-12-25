/**
 * tap-to-recall — all editable content lives here.
 *
 * Nothing in src/app/** should need touching for day-to-day changes:
 * edit this file, commit, push. Vercel redeploys automatically.
 */

export const profile = {
  name: "Keshav Singh",
  tagline: "Computer science at UT Austin, minor in robotics.",
  bio: "I do ML with data, anywhere from single cells to millions of voter files. Mostly building things that move: robot arms, drones, and eye-tracking rigs.",
  links: [
    { label: "Website", href: "https://keshavsingh.info" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/keshav-us-singh" },
    { label: "GitHub", href: "https://github.com/KeshavSingh-0" },
  ],
};

/**
 * WhatsApp number in international format, digits only (no +, spaces, or dashes).
 * Used to build the wa.me link after someone submits the capture form.
 */
export const whatsappNumber = "17262031113";

/**
 * Pre-filled WhatsApp message. {name} is replaced with what they typed in the form.
 */
export function whatsappMessage(name: string, anchor: string) {
  const who = name.trim() || "there";
  const context = anchor.trim() ? ` (${anchor.trim()})` : "";
  return `Hi Keshav, it's ${who}${context} — great meeting you!`;
}

/**
 * Permanent redirect slugs for /go/[slug]. Point your physical NFC card at
 * a URL like https://tap.keshavsingh.info/go/card and change the destination
 * here any time without re-writing the tag.
 *
 * Add as many slugs as you want; each is served at /go/<key>.
 */
export const redirects: Record<string, string> = {
  card: "https://tap.keshavsingh.info",
  linkedin: "https://www.linkedin.com/in/keshav-us-singh",
  site: "https://keshavsingh.info",
};
