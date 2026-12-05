# Progress sync (Cloudflare Worker)

This folder holds the small service that lets a learner's progress follow them between devices. It is optional: with sync off, progress stays in each browser, and **Settings** still offers **Download my progress** and **Load from a file**.

## How it works

- In **Settings → Sync between devices**, the learner turns sync on. The browser makes a private **sync code** (like `NH-7KQ2M-9PXH4-TRZB3-W5N8D`) to enter on their other devices.
- The browser encrypts the progress (which checkpoints, reviews and exercises are done, and when) with AES-GCM, using a key made from the sync code, and stores it under a SHA-256 hash of the code.
- This Worker keeps those encrypted copies in **Cloudflare Workers KV**. It never sees the code, so neither it nor Cloudflare can read the progress or tell whose it is.
- Devices merge their progress: ticks from both are kept, and un-ticking and **Reset my progress** carry over.

The book's Settings page explains this to learners, including what Cloudflare can see.

## Which Worker the book uses

`SYNC_URL` in `book/.vitepress/theme/sync.ts` names the Worker. It is set to `https://hollowoak-sync.paul-11f.workers.dev`, the Worker already deployed for the author's Python course. It speaks the same protocol as `worker.js` here and already accepts pages from `https://pardel.github.io`. The two courses' copies cannot collide or be read by each other: each course hashes its codes with its own prefix and encrypts with its own salt.

To give this course a Worker of its own, deploy this folder and change `SYNC_URL`.

## Deploy (about five minutes)

You need a Cloudflare account and Node.js.

```bash
cd sync
npx wrangler login
npx wrangler kv namespace create PROGRESS
```

Copy the `id` it prints into `wrangler.toml` (replacing `PUT-YOUR-KV-NAMESPACE-ID-HERE`), then:

```bash
npx wrangler deploy
```

It prints the Worker's address, such as `https://northern-heights-sync.<your-subdomain>.workers.dev`. Put that in `SYNC_URL` and push. Once the book is rebuilt, Settings uses it. Progress synced through the old Worker does not move by itself: each device sends its copy again at its next sync.

Free-plan limits (100,000 reads and 1,000 writes a day) are far more than the book needs: the site waits a few seconds after a change and sends one update.

## Check it

```bash
curl https://northern-heights-sync.<your-subdomain>.workers.dev/
```

should answer `{"ok":true,"service":"northern-heights-sync"}`.

## If the site moves

The Worker only answers pages from `https://pardel.github.io`, and from `localhost:5173` and `localhost:4173` for testing. If the book moves to another address, add it to `ALLOWED_ORIGINS` in `worker.js` and deploy again.
