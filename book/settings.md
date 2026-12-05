---
title: Settings
---

# Settings

Your progress (which checkpoints you have answered, which of PORTER's patches you have reviewed, which exercises you have ticked, and when) is saved **in this browser**. Nothing is sent anywhere unless you turn on **sync** below.

<Settings />

<noscript>Settings are kept by the browser, so this page needs JavaScript.</noscript>

## Where your progress goes

**Without sync, nowhere.** It stays in this browser's local storage. The book has no accounts, no cookies, no analytics and no third-party scripts. It is served by GitHub Pages, which, like any web host, sees your IP address when a page loads.

**With sync on, an encrypted copy is kept on Cloudflare.** The sync service is a small [Cloudflare Worker](https://developers.cloudflare.com/workers/) that stores data in [Cloudflare Workers KV](https://developers.cloudflare.com/kv/). Here is exactly what it gets:

- **What is stored:** your progress, encrypted in this browser (AES-GCM, with a key made from your sync code) before it is sent, under an id that is a one-way hash of the code, with the time it was last updated. The code itself, and the key, never leave your devices.
- **What Cloudflare and the course's author can see:** that encrypted copy, its id, its size and when it changes. They cannot read your progress, and nothing in it says who you are.
- **What any web request reveals:** when your browser talks to the Worker, Cloudflare handles your IP address and browser details to deliver the request, as described in [Cloudflare's privacy policy](https://www.cloudflare.com/privacypolicy/).
- **Turning sync off** on a device stops it sending anything. The encrypted copy stays on Cloudflare, readable only with your code, so it is out of everyone's reach once the code is gone. **Reset my progress** with sync on replaces it with an empty copy.

Backup files never leave your computer: **Download my progress** saves a file, and **Load from a file** reads one, in the browser.
