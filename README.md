# NGNX GAMES

A cinematic, crimson-and-black browser game portal with a Supabase-powered private admin dashboard.

## Project files

- `index.html` — public gaming website
- `styles.css` — responsive design and animations
- `app.js` — public game library, search, filters and game details
- `admin.html` / `admin.css` / `admin.js` — private admin dashboard
- `play.html` / `play.css` / `play.js` — in-site browser game player
- `config.js` — Supabase project URL and public anon key
- `supabase-schema.sql` — database, access policies and cover storage setup

## 1. Create the Supabase backend

1. Create a project at https://supabase.com/ (free tier may be sufficient for a small project).
2. In the Supabase dashboard, open **SQL Editor**, create a query, paste all of `supabase-schema.sql`, and run it.
3. Open **Project Settings → API** (or API Keys). Copy the Project URL and the publishable/anon key.
4. Open `config.js` and replace the two placeholder values:
   - `YOUR_SUPABASE_PROJECT_URL`
   - `YOUR_SUPABASE_ANON_KEY`

Only the public anon/publishable key belongs in browser code. **Never put a service_role/secret key in this project.**

## 2. Create your admin account

1. In Supabase, open **Authentication → Users**.
2. Choose **Add user / Create new user** and create your own email and password.
3. Keep the password private. Do not create public sign-up links for the admin panel.
4. The SQL policies allow a signed-in account to manage only records it created. The first admin account you use should be the account that publishes the games.

For a personal project, disable public sign-ups in Supabase Authentication settings after creating your account. If you later need more admins, create their accounts deliberately and review the database policies first. The current policy is owner-based, so each account manages its own games.

## 3. Test locally

Because the project loads Supabase from a CDN, run it through a local web server rather than opening the HTML file directly.

For example, if Python is installed, open a terminal in this folder and run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

- Public site: `http://localhost:8000`
- Admin dashboard: `http://localhost:8000/admin.html`

Before Supabase is configured, the public homepage shows preview/demo cards and the admin page explains that setup is required.

## 4. Publish on GitHub Pages

1. Create a GitHub repository, for example `ngnx-games`.
2. Upload the project files to the repository root (keep the filenames and folder structure).
3. Commit the changes.
4. In the repository, open **Settings → Pages**.
5. Under Build and deployment, choose **Deploy from a branch**.
6. Select `main` and `/ (root)`, then Save.
7. Wait for GitHub Pages to publish. Your site URL will appear in the Pages section.

Your public site is the Pages URL. Admin page is the same URL followed by `/admin.html`.

## 5. Add a game

1. Open your published site and visit `/admin.html`.
2. Sign in with your Supabase admin account.
3. Enter the game's title, genre, description and browser URL.
4. Add a cover image URL or upload a JPG, PNG or WebP image (maximum 5 MB).
5. Add optional tags, choose whether to feature it, and select whether to publish immediately.
6. Click **Save Game**.

Published games appear in the public library. Unpublished games remain in the dashboard.

## Important notes about browser games

- Use a game URL that is publicly accessible over HTTPS.
- A game hosted on GitHub Pages can usually be opened as its own page.
- The site first attempts to load the game inside its own player page, with an **Open in New Tab** fallback. Some hosts block iframe embedding; in that case, use the fallback or host the game somewhere that permits embedding.
- Only embed a game in an iframe if you control its hosting and have configured it to allow embedding. Do not try to bypass another site's frame restrictions.
- The game URL should point to the playable page, not just the GitHub repository page.

## Before public launch

- Replace the demo content with real games.
- Add a real NGNX logo and game cover art you own or have permission to use.
- Test the admin login and game publishing flow.
- Test on both mobile and desktop.
- Keep your Supabase project secure and never share your admin credentials.
- The Supabase public key is designed to be exposed in a browser; the SQL row-level security policies are what protect data. Review them before adding additional admins.

## Current version scope

This is a working front-end and backend integration starter. It includes game publishing, editing, deleting, image upload, search, category filters, and public game launch links. It does not include player accounts, ratings, comments, or analytics yet. The in-page player uses an iframe and depends on the game host allowing embedding.
