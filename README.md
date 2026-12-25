# tap-to-recall

A tiny mobile-first page for in-person networking: someone taps your NFC
card, lands on a page with your name/bio/links and a one-field form, hits
submit, and is dropped straight into a pre-filled WhatsApp chat with you.
Every capture can optionally be (a) forwarded to a webhook (Make/n8n/Zapier/
Sheets/etc.) and (b) stored with an embedding in a vector database, so you
can later ask "who did I meet that works in robotics?" and get real
semantic matches.

Live at **https://tap.keshavsingh.info**.

## How it's organized

- `src/config.ts` — **everything you'll want to edit**: your name, bio,
  links, WhatsApp number, and the `/go/<slug>` redirect map. Edit this,
  commit, push — Vercel redeploys automatically. No other file should need
  touching for day-to-day changes.
- `src/app/page.tsx` + `capture-form.tsx` — the single-page portfolio and
  capture form.
- `src/app/api/capture/route.ts` — receives the form POST, forwards to
  `CAPTURE_WEBHOOK_URL` if set, stores the contact + embedding if the
  vector DB env vars are set, and in both cases never blocks or errors the
  WhatsApp handoff.
- `src/app/api/recall/route.ts` — `GET /api/recall?q=...&token=...`, a
  semantic search endpoint over stored contacts.
- `src/app/go/[slug]/route.ts` — permanent redirects, e.g.
  `/go/card` → whatever URL `redirects.card` points to in `config.ts`.

## Environment variables

Copy `.env.example` to `.env.local` for local dev. All of these are
optional — the core flow (form → WhatsApp) works with none of them set.

| Variable | Purpose |
|---|---|
| `CAPTURE_WEBHOOK_URL` | POSTed `{ name, anchor, timestamp }` on every submit. Point it at a Make scenario, n8n webhook, Zapier "Catch Hook", or similar. |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Connects to a [Turso](https://turso.tech) (libSQL/SQLite) database that stores contacts + their embeddings, with native vector search. Free tier is plenty for personal use. Leave unset locally and it falls back to a local SQLite file (`local.db`, gitignored). |
| `OPENAI_API_KEY` | Used to embed each contact's name/anchor (`text-embedding-3-small`) for semantic search. Without it, contacts still get stored (no embedding) and `/api/recall` returns a 503. |
| `RECALL_TOKEN` | Shared secret required to call `/api/recall`, since the app is public. Pick any random string and pass it as `?token=` or `Authorization: Bearer <token>`. |

### Setting up semantic recall (optional)

1. Create a free database at [turso.tech](https://turso.tech), grab its
   URL and an auth token (`turso db show <name> --url`,
   `turso db tokens create <name>`).
2. Grab an OpenAI API key from platform.openai.com.
3. Set `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `OPENAI_API_KEY`, and
   `RECALL_TOKEN` in Vercel (Project Settings → Environment Variables).
4. Query it: `curl "https://tap.keshavsingh.info/api/recall?q=robotics&token=YOUR_TOKEN"`.

Table/index creation is automatic on first use — nothing to migrate by hand.

## Deploy to Vercel

1. Push this repo to GitHub (already done if you're reading this from the
   `tap-to-recall` repo).
2. At [vercel.com/new](https://vercel.com/new), import the `tap-to-recall`
   repo. Framework preset should auto-detect as Next.js — no config needed.
3. Add whichever environment variables from the table above you want,
   for both "Production" and "Preview".
4. Deploy.

## Connect the subdomain (tap.keshavsingh.info)

Your apex domain (`keshavsingh.info`) is served via GitHub Pages, but a
subdomain can point anywhere — this doesn't touch that setup.

1. In the Vercel project: **Settings → Domains → Add** → enter
   `tap.keshavsingh.info`. Vercel will show you a CNAME target, normally
   `cname.vercel-dns.com`.
2. In whatever DNS provider manages `keshavsingh.info` (your domain
   registrar, or Cloudflare/etc. if you've delegated DNS there — this is
   independent of GitHub Pages), add a record:

   | Type | Name | Value |
   |---|---|---|
   | CNAME | `tap` | `cname.vercel-dns.com` |

3. Wait for DNS to propagate (usually minutes, sometimes up to an hour).
   Vercel's dashboard will show the domain as "Valid" once it sees it, and
   issues the HTTPS certificate automatically.

## Writing the physical NFC card

Point the card at your permanent redirect, not the destination directly —
that way you can repoint it any time by editing `config.ts` instead of
rewriting the tag.

1. **URL to write:** `https://tap.keshavsingh.info/go/card`
   (this maps to `redirects.card` in `src/config.ts` — defaults to the
   homepage; change it to anything, e.g. your LinkedIn, any time).
2. **App:** [NFC Tools](https://www.wakdev.com/en/apps/nfc-tools.html)
   (free, iOS/Android).
3. **Steps in NFC Tools:**
   - Open the app → **Write** tab.
   - **Add a record** → **URL/URI**.
   - Paste `https://tap.keshavsingh.info/go/card`.
   - Tap **Write** and hold the card against your phone's NFC reader
     (usually the top back of the phone) until it confirms.
4. **NDEF record type:** this will be a standard **NDEF URI record**
   (`U` / well-known type `0x55`) — the default and only option NFC Tools
   offers for "URL/URI", and what every modern phone auto-opens on tap
   with no app required.
5. **Locking the tag (optional but recommended once you're happy with it):**
   NFC Tools → **Other** tab → **Lock tag** (sometimes under "Advanced
   tools" depending on tag type). This makes the tag **permanently
   read-only** — nobody (including you) can rewrite it afterward. Since
   the URL points at your own `/go/card` redirect, you never need to:
   change the destination in `config.ts` instead, push, and the physical
   card never has to be touched again. Only lock it once you're confident
   you'll always use the redirect pattern rather than writing destination
   URLs directly to future cards.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in whatever you want to test
npm run dev
```
