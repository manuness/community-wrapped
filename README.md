# Community Wrapped

**Your year in the Genesys Community, as shareable cards.** Unofficial and fan-made:
not affiliated with or endorsed by Genesys.

It reads your own activity on community.genesys.com and turns it into 9–11 cards (1080×1350):
total posts, your busiest month and days, where you hung out, your topic of the year,
your most-liked post, your weekly rhythm, milestones and a community archetype.

## How to make yours (about 3 minutes)

1. Open **https://community.genesys.com** in Chrome or Edge and make sure you are **signed in**.
2. Open the browser console: **F12** (or Ctrl+Shift+J / Cmd+Option+J) → **Console** tab.
3. Open [`community-wrapped.js`](https://raw.githubusercontent.com/manuness/community-wrapped/main/community-wrapped.js), copy **all** of it, paste it in the console and press **Enter**.
   Chrome may ask you to type `allow pasting` first. Type it, press Enter, then paste again.
4. Wait while it reads your posts (1–3 minutes, depending on how active you were).
5. Your cards appear. Optional: **✨ Personalize with AI** gives you a prompt for your own AI assistant
   to write a custom archetype; paste its answer back and click **Apply**.
6. Click **Save my Wrapped**. Open the downloaded `community-wrapped-YYYY.html` and click
   **Download all PNGs**. (The archetype text can still be edited there: just click it.)
7. Post your cards with **#CommunityWrapped**.

Want a different year? Run `window.WRAPPED_YEAR = 2025` in the console before pasting the script.

## Is it safe?

The code is short and readable, so please read it before you paste it. Never paste code into a console
that you don't understand. Here is what this script does:

- It runs only on community.genesys.com, using your current session.
- It **only reads**: your profile, your contributions list and the threads you posted in.
  Paging through your contributions list uses the same request as clicking the page numbers.
- It does **not** post, like, follow or change anything, and it sends **nothing** to any other site.
  Your data stays in your browser.
- The AI step is optional and manual. You copy the prompt yourself and paste it into the AI tool you
  already use. It contains only your thread titles and stats.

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
- *Fonts look different in the PNG*: the export uses your system fonts. That is expected.
- *The site changed and it broke*: the script reads the page layout, so a redesign can break it.

## License

MIT. See [LICENSE](LICENSE).
