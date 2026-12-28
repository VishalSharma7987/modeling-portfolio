# Modeling Portfolio

A professional modeling portfolio site built with Next.js, React, and Tailwind CSS — Home, Portfolio (filterable gallery with lightbox), About (bio + stats), and Contact — plus a password-protected **dashboard** so you can update everything yourself without touching code.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the site.

## The Dashboard — edit everything here

Go to **[http://localhost:3000/admin](http://localhost:3000/admin)** and log in.

- **Default password: `vishal123`** — change it before sharing this site with anyone. Open `.env.local` in the project root and edit the `ADMIN_PASSWORD` value, then restart the dev server.
- The dashboard is not linked from the site's menu and is not indexed by search engines, but it is still just a single shared password — don't post the `/admin` link publicly, and pick a password only you know.

From the dashboard you can:
- Edit your name, tagline, location, status, email, phone, Instagram, and agency/representation line
- Edit your short homepage bio and the full About-page bio (add/remove paragraphs)
- Edit your statistics (height, measurements, etc.) — add or remove rows freely
- Edit your specialty tags
- **Upload and replace** your hero photo and About-page portrait
- **Upload, categorize, mark as featured, or delete** any portfolio photo, and add new ones

Every change saves immediately and shows up on the live site as soon as you refresh — no code editing, no redeploying.

## ⚠️ Replace the demo photos and bio before sharing this site

The site currently has **placeholder stock photos** (not of you) and sample bio/contact text so you can see the finished layout. Use the dashboard to swap in your real photos and details before sending the link to anyone.

## Sharing this with anyone (deploying it)

This site stores your content in a local file (`data/content.json`) and your photos in `public/images`, which the dashboard edits directly on disk. That means:

- **Works great** if you run it on your own computer, or deploy it to a regular server/VPS (e.g. a DigitalOcean droplet, Railway, Render) where the filesystem persists between visits.
- **Does not work for saving new edits** on purely serverless hosts like Vercel or Netlify — those platforms don't keep filesystem writes between requests, so the *site* will display fine there, but dashboard edits made after deploying won't stick. For that kind of hosting, finish all your edits locally first, then deploy, or ask me to wire the dashboard up to a real database (e.g. a free Postgres instance) so edits persist anywhere.

To deploy as-is (content locked in at deploy time):
1. Finish all your edits locally via the dashboard.
2. Push this folder to a GitHub repository.
3. Go to [vercel.com/new](https://vercel.com/new), import the repo, add an environment variable `ADMIN_PASSWORD` with your chosen password, and deploy.
4. You'll get a free `yourname.vercel.app` URL to share.

## Project structure

```
app/(site)/           the public pages (home, portfolio, about, contact) + their shared layout
app/admin/             the dashboard (login + editing UI)
app/api/admin/         the dashboard's backend routes (auth, save content, upload photos)
components/            Nav, Footer, Gallery (filter + lightbox), Hero, ContactForm, icons
lib/content.ts          reads/writes data/content.json
lib/categories.ts       the 4 fixed portfolio categories (editorial/commercial/runway/beauty)
data/content.json       <-- your editable content lives here (edit via the dashboard, not by hand)
public/images/           <-- your photos live here (managed via the dashboard)
```

## Notes on the contact form

The public contact form opens the visitor's email app with the message pre-filled (no backend required). If you'd like real form submissions collected without opening email, connect a service like [Formspree](https://formspree.io) or [Web3Forms](https://web3forms.com) — ask if you'd like this wired up.
