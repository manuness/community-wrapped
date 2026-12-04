# Community Wrapped

**Your year in the Genesys Community, as a story.** Unofficial and fan-made:
not affiliated with or endorsed by Genesys.

▶ **Site:** https://manuness.github.io/community-wrapped/ ([see an example](https://manuness.github.io/community-wrapped/#demo))

It reads your own activity on community.genesys.com and plays it back as 9–11 story cards with music:
your posts, your busiest month and days, where you hung out, your topic of the year, your most-liked post,
your weekly rhythm, your milestones and your community archetype. Every card downloads as a 1080×1350 PNG, ready to post.

## How to make yours (about 3 minutes)

1. Open **https://community.genesys.com** in Chrome or Edge and make sure you are **signed in**.
2. Open the browser console: **F12** (or Ctrl+Shift+J / Cmd+Option+J) → **Console** tab.
3. Copy **all** of [`community-wrapped.js`](https://raw.githubusercontent.com/manuness/community-wrapped/main/community-wrapped.js)
   (or use **Copy the script** on the site), paste it in the console and press **Enter**.
   Chrome may ask you to type `allow pasting` first. Type it, press Enter, then paste again.
4. Wait while it reads your posts (1–3 minutes, depending on how active you were).
5. Click **▶ Open my Wrapped**. Your story opens on the site.
6. Optional: **✨ Personalize with AI** gives you a prompt for your own AI assistant to write a custom archetype.
7. Open **All cards** → **Download all PNGs**, and post them with **#CommunityWrapped**.

Want a different year? Run `window.WRAPPED_YEAR = 2025` in the console before pasting the script.

## Is it safe?

Both files are short and readable, so please read them before you paste anything. Never paste code into a
console that you don't understand.

- **The script** (`community-wrapped.js`) runs only on community.genesys.com, using your current session.
  It **only reads** your profile, your contributions list and the threads you posted in. Paging through your
  contributions uses the same request as clicking the page numbers. It does **not** post, like, follow or change anything.
- **What leaves the community site:** only the totals shown on the cards (counts, the titles of threads you posted in, your name).
  They go into the link, after the `#`. Browsers never send that part of a link to any server,
  so not even GitHub sees it. No post text, no profile ID, no cookies.
- **The site** (`index.html` + `app.js`) is static: no server, no database, no analytics, no tracking.
  It treats the link as untrusted and checks and escapes every value before showing it.
- **Your link is your Wrapped.** Anyone you give it to can watch it, so share it only if you want to.
- **The AI step** is optional and manual. You copy the prompt into the AI assistant you already use and paste
  its answer back. The site calls no AI.
- **The music** is an original loop synthesized in your browser with the Web Audio API. There are no audio files.

## What the numbers mean

- **Posts**: everything in your *My Contributions* list for the year: new discussions and replies.
- **Likes**: the like count on each of your own posts, summed.
- **Replies** on "Most discussed": posts in the thread after your opening post.
- **Topics**: keyword matching on your titles and post text. It is not a perfect classifier.
- **Points / achievements**: lifetime totals from your profile summary.
- Dates and times follow the time zone shown on the community site.

## Troubleshooting

- *"Could not find your profile link"*: you are not signed in, or the page did not finish loading. Reload and try again.
- *It's slow*: thread pages are heavy. Very active members can wait a few minutes.
- *"Download all" only saved one card*: your browser blocked multiple downloads. Allow them for the site and try again.
- *The site changed and it broke*: the script reads the page layout, so a redesign can break it.

## License

MIT. See [LICENSE](LICENSE).
