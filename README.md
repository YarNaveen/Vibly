# MarketMitra AI

An AI marketing agency for small businesses. An owner chats with an AI assistant on the website, WhatsApp or by voice, and a team of specialist agents turns that conversation into a campaign:

- **Master agent and communication:** onboarding, briefs, quick replies
- **Business analyst:** business profile, memory, industry playbook
- **Strategist:** campaign plan and credit estimate
- **Poster designer:** AI artwork plus exact text in HTML templates
- **Video producer:** script, storyboard, AI clips, editor
- **Quality control:** flags invented prices, discounts, phone numbers and claims
- **Social media manager:** content calendar and Meta publishing
- **Performance analyst:** analytics and recommendations

The AI never invents prices, offers or contact details. Copy is checked against what the owner confirmed.

## Quick start

Requires **Node.js 24+**, which provides the built-in `node:sqlite` the app uses.

```bash
cd web
npm install
cp .env.example .env.local   # optional: every key can stay empty
npm run dev                  # http://localhost:3000
```

The first account you sign up with becomes the **admin**.

With no keys set, the app runs fully in **demo mode**:

| Feature | Demo mode | With keys |
|---|---|---|
| Text agents | Rule-based agent | Claude (`ANTHROPIC_API_KEY`) |
| AI images | Generated SVG art | kie.ai |
| Video clips | Motion graphics from your photos | kie.ai |
| Voice-over | Browser speech | kie.ai |
| Payments | Packages activate instantly | Razorpay |

The admin dashboard shows which providers are live.

Production build:

```bash
npm run build && npm start
```

## Configuration

All settings are in [.env.example](.env.example). The important ones:

| Variable | What it enables |
|---|---|
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | Claude for all text agents (default model `claude-opus-5-5`) |
| `KIE_API_KEY` (+ `KIE_*_MODEL`) | AI images, image-to-video and text-to-video clips, AI voice-over |
| `PUBLIC_BASE_URL` | Public HTTPS address of the deployment. Needed for image-to-video, Instagram publishing and OAuth callbacks |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Real package payments |
| `META_APP_ID` / `META_APP_SECRET` | Facebook/Instagram connect and publishing; also verifies WhatsApp webhook signatures |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN` | WhatsApp Cloud API assistant |
| `CRON_SECRET` | Lets a scheduler call the job worker |
| `ADMIN_EMAILS` | Extra admin accounts |

### Webhooks and cron

- **WhatsApp:** set the webhook URL in Meta to `https://<your-domain>/api/whatsapp/webhook` with your `WHATSAPP_VERIFY_TOKEN`. Messages and photos go to the same assistant as the website, matched by the owner's WhatsApp number on the Brand page.
- **Meta OAuth redirect:** `https://<your-domain>/api/social/callback`.
- **Job worker:** generation jobs update whenever someone views them. To keep them moving in the background, call `POST /api/jobs/refresh` with `Authorization: Bearer <CRON_SECRET>` every minute.

## How it works

```
src/
  app/
    page.tsx               landing page
    (auth)/                login, signup
    (app)/                 signed-in workspace: home, assistant, create/{poster,video,image,voiceover},
                           explore, campaigns, library, brand, calendar, social, analytics, billing, admin
    api/                   REST API (all routes scoped to the signed-in user's business)
  lib/
    db.ts                  SQLite schema and helpers
    auth.ts                password hashing, signed session cookie, signed file URLs
    agents.ts              master agent, copywriter, scriptwriter, QC, calendar planner, recommendations
    playbooks.ts           industry playbooks (jewellery, restaurant, fashion, real estate, gym, salon)
    assistant.ts           chat pipeline shared by web and WhatsApp
    jobs.ts                generation jobs: credits, provider calls, polling, refunds on failure
    billing.ts             packages, credit costs, ledger
    providers/             Claude, kie.ai, demo art
    social.ts              Facebook/Instagram publishing
  components/
    poster/engine.tsx      poster templates rendered at full pixel size and exported to PNG/JPG
    video/composer.ts      in-browser video editor (canvas + MediaRecorder): scenes, text, music, voice-over
  proxy.ts                 redirects signed-out users to /login
```

**Data:**
- Everything is stored in `data/` (git-ignored): `app.db` (SQLite) plus `storage/<business>/…` for media.
- Each table carries a `business_id`, and every query filters by it, so one customer never sees another's data.
- The schema mirrors a Postgres/Supabase layout, so you can move to a hosted database later without changing the data model.

**Credits:**
- Each AI action has a credit cost (shown on the Billing page). Credits are charged when the job starts and refunded automatically if the provider fails.
- From the admin dashboard you can adjust credits, suspend accounts and regenerate any job with a different provider, free for the customer.

## Known limitations

- **Video rendering runs in the browser in real time.** Keep the tab visible while it renders.
- **Instagram needs MP4.** Browsers that can only record WebM (such as Firefox) produce files that Instagram rejects.
- **Public URL required.** Image-to-video and Instagram publishing need the app on a public HTTPS URL (`PUBLIC_BASE_URL`), because the providers download files from it.
- **Single server only.** SQLite and local file storage work on one server. Running several instances needs Postgres and object storage.
