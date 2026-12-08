# Kalastra Studio

Run `npm install` and `npm run dev`. The public portfolio is at `/works` and the studio panel is at `/admin`.

## Admin setup

Copy `.env.example` to `.env.local` for local development or set the same variables in the production host’s secret manager. The first three variables enable the admin sign-in.

| Variable | Value |
| --- | --- |
| `KALASTRA_ADMIN_EMAIL` | The studio admin’s sign-in email |
| `KALASTRA_ADMIN_PASSWORD` | A unique password of at least 16 characters |
| `KALASTRA_SESSION_SECRET` | A random value of at least 32 characters, separate from the password |
| `IMAGEKIT_PRIVATE_KEY` | A private API key with upload access for ImageKit account `dpb6ubieb` |
| `KALASTRA_DATA_DIR` | The absolute path to a persistent, writable data directory in production |

Use `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"` to generate a secret. Restart the server after changing local environment variables. Obtain the ImageKit key in the [ImageKit API Keys dashboard](https://imagekit.io/dashboard/developer/api-keys). Keep `.env.local` and the data directory private.

## Hosting and daily use

- Use a single Node.js server with HTTPS and a persistent disk for production. Build with `npm run build` and run `npm start`. An ephemeral or horizontally scaled deployment needs a shared database integration before storing live enquiries or portfolio edits.
- The app starts with the bundled portfolio and creates `studio.json` on the first saved change. Local development defaults to `.data/`. Back up `studio.json` to preserve projects, lead statuses, and private enquiry details.
- **Works** supports drafts, publishing, homepage features, gallery order, cover images, captions, and room groups. Uploads are stored in `/kalastra/works` in the same ImageKit media library. Removing a gallery view or project leaves its media in ImageKit.
- **Leads** receives the public project brief form and allows status updates and internal notes. WhatsApp remains available as a separate contact option.
