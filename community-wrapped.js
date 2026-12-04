/*!
 * Community Wrapped — your year in the Genesys Community.
 * Unofficial, fan-made. Runs 100% in your browser, on community.genesys.com, while you are signed in.
 * It only READS your own profile pages and the threads you posted in. Nothing is posted, liked or sent anywhere.
 * Usage: open https://community.genesys.com (signed in), open DevTools > Console, paste this file, press Enter.
 * At the end it gives you a link to https://manuness.github.io/community-wrapped/ with your numbers inside the
 * link, after the "#". Browsers never send that part to a server, so only your browser ever sees it.
 */
(async () => {
  'use strict';
  const YEAR = window.WRAPPED_YEAR || new Date().getFullYear();
  const ORIGIN = 'https://community.genesys.com';
  const SITE = window.WRAPPED_SITE || 'https://manuness.github.io/community-wrapped/';
  if (location.origin !== ORIGIN) { alert('Open ' + ORIGIN + ' (signed in) and run this again there.'); return; }

  // ---------- small helpers ----------
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const parse = h => new DOMParser().parseFromString(h, 'text/html');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const txt = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
  const getDoc = async url => parse(await (await fetch(url, { credentials: 'include' })).text());
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const toDate = s => { const m = s.match(/(\d{2})-(\d{2})-(\d{4})(?: (\d{2}):(\d{2}))?/); return m ? new Date(+m[3], +m[1] - 1, +m[2], +(m[4] || 0), +(m[5] || 0)) : null; };
  const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const fmtDay = d => MONTHS[d.getMonth()] + ' ' + d.getDate();

  // ---------- UI shell (shadow DOM keeps the page's CSS out) ----------
  document.getElementById('cw-host')?.remove();
  const host = document.createElement('div');
  host.id = 'cw-host';
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;';
  document.body.appendChild(host);
  const root = host.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS_UI());
  root.adoptedStyleSheets = [sheet];
  root.innerHTML = `<div class="ui"><div class="bar"><b>Community Wrapped ${YEAR}</b><span class="sp"></span><button data-a="close">Close</button></div>
    <div class="log"><div class="spinner"></div><p id="status">Starting…</p><div class="prog"><i id="prog"></i></div><p class="note">Reading your own profile and threads. Nothing is posted or sent anywhere.</p></div></div>`;
  root.querySelector('[data-a=close]').onclick = () => host.remove();
  const status = (m, p) => { root.getElementById('status').textContent = m; if (p != null) root.getElementById('prog').style.width = Math.round(p * 100) + '%'; };

  try {
    // ---------- 1. who am I ----------
    status('Finding your profile…', 0.02);
    const profA = [...document.querySelectorAll('a[href*="profile?UserKey="]')];
    const meLink = profA.find(a => /^Profile$/i.test(txt(a))) || profA[0];
    if (!meLink) throw new Error('Could not find your profile link. Are you signed in?');
    const userKey = new URL(meLink.href).searchParams.get('UserKey');
    const prof = await getDoc('/profile?UserKey=' + userKey);
    const name = (prof.title || '').split(' - ')[0].trim() || 'Community member';

    // ---------- 2. summary (points, ribbons, achievements) ----------
    status('Reading your achievements…', 0.05);
    const sum = await getDoc('/profile/contributions/contributions-summary?UserKey=' + userKey);
    const sumTxt = txt(sum.body);
    const points = (sumTxt.match(/Points\s*([\d,]+)/) || [])[1] || null;
    const ach = sumTxt.match(/(\d+)\s*of\s*(\d+)\s*achieved/);
    const ribbons = [...new Set([...sumTxt.matchAll(/([A-Za-z0-9][A-Za-z0-9 &+.'-]{1,30}?)\s+ribbon\b/g)].map(m => m[1].trim()))].filter(r => !/^Badges$/i.test(r)).slice(0, 4);

    // ---------- 3. every contribution of the year (paged via postback, no navigation) ----------
    const listUrl = '/profile/contributions/contributions-list?UserKey=' + userKey;
    let doc = await getDoc(listUrl);
    const totalAll = +(txt(doc.body).match(/of\s*([\d,]+)\+?\s*total/) || [, '0'])[1].replace(/,/g, '') || 0;
    const items = [];
    const seen = new Set();
    const readItems = d => [...d.querySelectorAll('.ItemDetails')].map(det => {
      const p = det.parentElement;
      const a = p.querySelector('.ItemTitle a');
      const detTxt = txt(det);
      return {
        title: txt(p.querySelector('.ItemTitle')),
        date: (detTxt.match(/\d{2}-\d{2}-\d{4} \d{2}:\d{2}/) || [])[0] || '',
        where: ((detTxt.match(/Found In\s*(.*?)\s*\\/) || [])[1] || '').replace(/^Egroup:\s*/, '').replace(/^:\s*/, '').replace(/!$/, '').trim(),
        url: a ? new URL(a.getAttribute('href'), ORIGIN).pathname : null,
        body: txt(p.querySelector('.ItemDescription')).slice(0, 600),
      };
    });
    let page = 1, older = false;
    for (let guard = 0; guard < 300; guard++) {
      for (const it of readItems(doc)) {
        const k = it.date + '|' + it.title;
        if (seen.has(k)) continue;
        seen.add(k);
        const d = toDate(it.date);
        if (!d) continue;
        if (d.getFullYear() > YEAR) continue;
        if (d.getFullYear() < YEAR) { older = true; continue; }
        it.d = d; items.push(it);
      }
      status(`Reading your posts… page ${page} · ${items.length} from ${YEAR}`, 0.05 + 0.45 * Math.min(1, totalAll ? seen.size / totalAll : page / 15));
      if (older) break;
      const cur = parseInt(txt(doc.querySelector('.pagination li.active'))) || page;
      const as = [...doc.querySelectorAll('.pagination a')];
      const next = as.find(a => txt(a) === String(cur + 1)) ||
        as.find(a => /NextPrevious/.test(a.className) && txt(a.parentElement.previousElementSibling) === String(cur));
      if (!next) break;
      const m = (next.getAttribute('href') || '').match(/__doPostBack\('([^']*)','([^']*)'\)/);
      const form = doc.querySelector('form');
      if (!m || !form) break;
      const fd = new URLSearchParams();
      form.querySelectorAll('input[type=hidden]').forEach(i => i.name && fd.append(i.name, i.value));
      fd.set('__EVENTTARGET', m[1]); fd.set('__EVENTARGUMENT', m[2]);
      const r = await fetch(new URL(form.getAttribute('action') || listUrl, ORIGIN + listUrl).href, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: fd.toString(),
      });
      doc = parse(await r.text());
      page = cur + 1;
      await sleep(150);
    }

    // ---------- 4. likes and replies, from the threads you posted in ----------
    const threads = [...new Set(items.map(i => i.url).filter(Boolean))];
    const threadInfo = {};
    // thread pages are heavy (several seconds each), so read a few at a time
    let done = 0, nextIdx = 0;
    const worker = async () => {
      while (nextIdx < threads.length) {
        const url = threads[nextIdx++];
        try {
          const td = await getDoc(url);
          // each post block starts with its own like count and "Posted" date; nested replies come after
          const posts = [...td.querySelectorAll('.pnl-row-item')].map(b => {
            const t = txt(b);
            return { date: (t.match(/Posted (\d{2}-\d{2}-\d{4} \d{2}:\d{2})/) || [])[1], likes: +((t.match(/(\d+)\s*Like/) || [, 0])[1]) };
          }).filter(p => p.date);
          const uniq = new Map(posts.map(p => [p.date, p]));
          threadInfo[url] = [...uniq.values()];
        } catch (e) { threadInfo[url] = []; }
        done++;
        status(`Counting likes… ${done} of ${threads.length} threads`, 0.5 + 0.45 * (done / Math.max(1, threads.length)));
      }
    };
    await Promise.all(Array.from({ length: Math.min(5, threads.length) }, worker));
    for (const it of items) {
      const bl = threadInfo[it.url] || [];
      const own = bl.find(b => b.date === it.date);
      it.likes = own ? own.likes : 0;
      it.started = !/^RE:/i.test(it.title);
      if (it.started) { it.threadPosts = bl.length; it.replies = Math.max(0, bl.length - 1); }
    }

    status('Wrapping it up…', 0.97);
    const S = computeStats({ name, items, points, ach, ribbons });
    window.__communityWrapped = S; // handy if you want to inspect your numbers in the console
    await showDone(S);
  } catch (e) {
    console.error(e);
    status('Something went wrong: ' + e.message + ' — make sure you are signed in on community.genesys.com and try again.', 1);
  }

  // =====================================================================
  function computeStats({ name, items, points, ach, ribbons }) {
    const n = items.length;
    const started = items.filter(i => i.started);
    const byMonth = Array(12).fill(0), byWd = Array(7).fill(0), byDay = {}, byComm = {};
    items.forEach(i => {
      byMonth[i.d.getMonth()]++; byWd[i.d.getDay()]++;
      const k = dayKey(i.d); byDay[k] = (byDay[k] || 0) + 1;
      const c = i.where || 'Other'; byComm[c] = (byComm[c] || 0) + 1;
    });
    const topMonth = byMonth.indexOf(Math.max(...byMonth));
    const topWd = byWd.indexOf(Math.max(...byWd));
    const dayMax = Math.max(0, ...Object.values(byDay));
    const bigDays = Object.keys(byDay).filter(k => byDay[k] === dayMax).sort().slice(0, 2);
    const comms = Object.entries(byComm).sort((a, b) => b[1] - a[1]);
    // longest streak of consecutive days with a post
    const days = Object.keys(byDay).sort();
    let streak = days.length ? 1 : 0, run = 1;
    for (let i = 1; i < days.length; i++) {
      const diff = (new Date(days[i]) - new Date(days[i - 1])) / 864e5;
      run = diff === 1 ? run + 1 : 1; streak = Math.max(streak, run);
    }
    const likes = items.reduce((s, i) => s + (i.likes || 0), 0);
    const mostLiked = [...items].sort((a, b) => (b.likes || 0) - (a.likes || 0))[0];
    const mostDiscussed = [...started].sort((a, b) => (b.threadPosts || 0) - (a.threadPosts || 0))[0];
    const qotm = items.filter(i => /question of the month|qotm/i.test(i.title)).length;

    // topics: simple keyword buckets over your titles and text
    const BUCKETS = [
      ['AI & Virtual Agents', /\b(ava|avas|agentic|virtual agents?|bots?|ai|genai|llm|gpt|chatgpt|claude|gemini|generative)\b/],
      ['Agent Copilot & Assist', /\b(copilot|agent assist|agent copilot|next best actions?|suggested (responses?|replies)|auto ?summar\w*)\b/],
      ['Knowledge & KB', /\b(knowledge|kbs?|knowledge bases?|faqs?|knowledge articles?)\b/],
      ['Architect & Integrations', /\b(architect|flows?|data actions?|ivr|integrations?|webhooks?|lambda)\b/],
      ['Developer & Platform API', /\b(apis?|platform api|sdks?|cli|cx as code|terraform|developers?|postman|python|javascript|node\.?js)\b/],
      ['WEM, WFM & Quality', /\b(wfm|workforce|schedul\w*|forecast\w*|adherence|quality|evaluations?|coaching|gamification|wem)\b/],
      ['Reporting & Analytics', /\b(report\w*|analytics|dashboards?|metrics?|kpis?|insights?)\b/],
      ['Speech & Text Analytics', /\b(speech and text|speech analytics|sta|transcri\w*|sentiment|topic spotting|topic miner|voice analytics)\b/],
      ['Routing & Telephony', /\b(routing|queues?|acd|telephony|trunks?|sip|edge|outbound|campaigns?|callbacks?)\b/],
      ['Journey & Predictive Engagement', /\b(journeys?|journey management|predictive engagement|predictive|action maps?|customer segments?)\b/],
      ['Digital Channels', /\b(messaging|web chat|webchat|whatsapp|sms|email|digital|social)\b/],
      ['Admin & Security', /\b(admin\w*|security|sso|saml|oauth|permissions?|roles?|divisions?|mfa|audit\w*|compliance|gdpr|pci|lgpd)\b/],
      ['AppFoundry & Partners', /\b(appfoundry|app foundry|premium apps?|marketplace|partners?|isvs?)\b/],
      ['Sales & Pre-sales', /\b(sales|pre-?sales|rfps?|demos?|pocs?|proof of concept|licens\w*|pricing|deals?)\b/],
      ['Learning & Certifications', /\b(certif\w*|training|courses?|exams?|learning|beyond)\b/],
    ];
    const topicScore = BUCKETS.map(([label, re]) => [label, items.filter(i => re.test((i.title + ' ' + i.body).toLowerCase())).length]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    const casualShare = items.filter(i => /casual/i.test(i.where)).length / Math.max(1, n);
    const ARCH = {
      'AI & Virtual Agents': ['The AI Tinkerer', 'Bots, copilots and virtual agents: if it thinks, you wanted to talk about it, and to push it a little further.'],
      'Architect & Integrations': ['The Flow Architect', 'Data actions, flows and APIs. You are the person people tag when the integration gets weird.'],
      'WEM, WFM & Quality': ['The Ops Whisperer', 'Schedules, quality and coaching. You care about what makes the people side of the contact center run.'],
      'Reporting & Analytics': ['The Data Detective', 'Metrics, dashboards and insights. You go looking for the number behind the story.'],
      'Routing & Telephony': ['The Routing Wizard', 'Queues, trunks and campaigns. You keep the conversations flowing to the right place.'],
      'Learning & Certifications': ['The Lifelong Learner', 'Certifications, courses and study paths. You came to learn and stayed to help others learn.'],
      'Digital Channels': ['The Channel Hopper', 'Messaging, chat and email. Wherever customers are, that is where your posts were.'],
      'Agent Copilot & Assist': ['The Agent Ally', 'Copilot, agent assist and next best actions. You care about the human on the other side of the screen.'],
      'Knowledge & KB': ['The Knowledge Keeper', 'Articles, answers and knowledge bases. You make sure the right answer is there before anyone asks.'],
      'Developer & Platform API': ['The Code Crafter', 'SDKs, CLIs, CX as Code and the Platform API. If it can be automated, you already wrote the script.'],
      'Speech & Text Analytics': ['The Conversation Decoder', 'Transcripts, sentiment and topics. You read between the lines of every conversation.'],
      'Journey & Predictive Engagement': ['The Journey Mapper', 'Journeys, action maps and predictive engagement. You see the customer coming before they even reach out.'],
      'Admin & Security': ['The Gatekeeper', 'Roles, permissions, SSO and security. You keep the org safe and the right doors open.'],
      'AppFoundry & Partners': ['The Ecosystem Builder', 'AppFoundry, partners and premium apps. You know the best tool might already be out there.'],
      'Sales & Pre-sales': ['The Deal Maker', 'Demos, POCs and RFPs. You turn what the platform can do into what the customer will buy.'],
    };
    let persona = ['The Community Regular', 'You showed up, joined the conversation and made the community a little better this year.'];
    if (casualShare >= 0.6) persona = ['The Community Heartbeat', 'Questions of the Month, hobbies and good vibes. You are the reason the community feels like a community.'];
    else if (topicScore[0] && ARCH[topicScore[0][0]]) persona = ARCH[topicScore[0][0]];
    if (started.length >= 5 && started.length / Math.max(1, n) > 0.3) persona = ['The Conversation Starter', 'You did not wait for the questions. You opened the threads everyone else joined.'];

    return {
      name, year: YEAR, n, started: started.length, replies: n - started.length, communities: comms.length,
      byMonth, topMonth, topMonthShare: n ? Math.round(byMonth[topMonth] / n * 100) : 0,
      byWd, topWd, bigDays, dayMax, comms, streak, likes, mostLiked, mostDiscussed, qotm,
      topicScore, persona, points, ach: ach ? ach[1] + ' of ' + ach[2] : null, ribbons,
      first: items.length ? items[items.length - 1] : null,
    };
  }

  // =====================================================================
  // Only these totals go into the link: no post text, no profile id, no URLs.
  function payload(S) {
    const iso = d => d ? dayKey(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') : null;
    const post = (p, extra) => p ? { title: p.title, d: iso(p.d), ...extra } : null;
    return {
      v: 1, name: S.name, year: S.year, asOf: dayKey(new Date()), n: S.n, started: S.started, replies: S.replies, communities: S.communities,
      byMonth: S.byMonth, byWd: S.byWd, bigDays: S.bigDays, dayMax: S.dayMax, streak: S.streak,
      comms: S.comms.slice(0, 5), topicScore: S.topicScore.slice(0, 4), likes: S.likes, qotm: S.qotm,
      mostLiked: post(S.mostLiked, S.mostLiked && { likes: S.mostLiked.likes, where: S.mostLiked.where }),
      mostDiscussed: post(S.mostDiscussed, S.mostDiscussed && { replies: S.mostDiscussed.replies }),
      first: post(S.first, {}), persona: S.persona, points: S.points, ach: S.ach, ribbons: S.ribbons,
    };
  }
  async function pack(o) {
    const stream = new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const buf = new Uint8Array(await new Response(stream).arrayBuffer());
    let s = ''; for (const b of buf) s += String.fromCharCode(b);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function showDone(S) {
    const link = SITE + '#d=' + await pack(payload(S));
    window.__communityWrappedLink = link;
    root.querySelector('.log').innerHTML = `<div class="ok">✓</div>
      <h2>${esc(S.name)}, your ${S.year} Wrapped is ready.</h2>
      <p>${S.n} posts · ${S.likes} likes · ${S.communities} communit${S.communities === 1 ? 'y' : 'ies'}</p>
      <a class="big" href="${esc(link)}" target="_blank" rel="noopener noreferrer">▶ Open my Wrapped</a>
      <p><button data-a="copy">Copy my link</button></p>
      <p class="note">It opens manuness.github.io/community-wrapped. Your numbers travel inside the link, after the "#",
      which browsers never send to any server. Anyone you give the link to can watch your Wrapped.</p>`;
    root.querySelector('[data-a=copy]').onclick = async e => { await navigator.clipboard.writeText(link); e.target.textContent = 'Copied!'; };
  }

  // =====================================================================
  function CSS_UI() {
    return `
    .ui{position:absolute;inset:0;background:rgba(14,26,62,.96);color:#fff;font-family:Roboto,"Segoe UI",Arial,sans-serif;overflow:auto}
    .bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:14px 22px;background:#0E1A3E;border-bottom:1px solid rgba(177,202,218,.25)}
    .bar b{font-size:17px;letter-spacing:.02em}.sp{flex:1}
    button{font:600 13px Roboto,"Segoe UI",Arial,sans-serif;border:1px solid rgba(177,202,218,.5);background:transparent;color:#fff;border-radius:999px;padding:8px 16px;cursor:pointer}
    button:hover{background:rgba(255,255,255,.08)} button.pri{background:#FF451A;border-color:#FF451A}
    .log{max-width:560px;margin:18vh auto 0;text-align:center}
    .log p{font-size:18px;margin-top:18px}.log .note{font-size:13px;color:#B1CADA}
    .prog{height:6px;background:rgba(255,255,255,.12);border-radius:9px;margin-top:18px;overflow:hidden}.prog i{display:block;height:100%;width:0;background:#FF451A;transition:width .3s}
    .spinner{width:44px;height:44px;margin:auto;border-radius:50%;border:4px solid rgba(255,255,255,.15);border-top-color:#FF451A;animation:sp 1s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
    .ok{width:64px;height:64px;margin:auto;border-radius:50%;background:#FF451A;font-size:34px;font-weight:900;line-height:64px}
    .log h2{font-size:28px;margin:20px 0 4px}
    .big{display:inline-block;margin-top:18px;background:#FF451A;color:#fff;text-decoration:none;font-weight:700;font-size:18px;border-radius:999px;padding:16px 32px}
    `;
  }
})();
