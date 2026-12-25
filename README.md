# Life dashboard ✨ a vibe coded template

![vibe coded](https://img.shields.io/badge/100%25-vibe%20coded-d81e5b) ![built with Claude](https://img.shields.io/badge/built%20with-Claude-fde8ef) ![data](https://img.shields.io/badge/data-all%20made%20up-ffd84d)

**This whole app is vibe coded.** I described what I wanted in plain words, Claude wrote every line, and I kept giving feedback until it felt right. No hand-written code.

**[Try the live demo](https://aibyhana.github.io/vibe-coded-life-dashboard/)**

It is one calm page for the whole day: what to work on, what to wear, what is left to spend, and an honest coach. Each screen shows one main thing, and the rest stays folded until you want it.

**This is a template.** Every name, plan, message and number in it is made up, so you can swap in your own. My real dashboard and my data are not in this repo.

![The Today page](screenshots/today.webp)

## What is inside

- **Today:** the next task and at most three other things. Mood, money left, training, outfit, email and news wait under "Everything else". "Start my day" and "Close my day" take a minute each, and after midnight the page only says that everything can wait.
- **Plan:** the next three days or the whole week in 90-minute sessions, deadlines, a focus timer and background sounds.
- **Looks:** training with a weekly score, and a wardrobe that lays out an outfit for the weather.
- **Growth:** opportunities with their deadlines, an analysis of what job ads ask for, and a daily Spanish phrase with a tutor.
- **Money:** what is left to spend, accounts, a monthly budget, and a house that fills up brick by brick as you save.
- **Goals:** dreams on a picture board, linked to the work that moves them, a page for reflection, and happy thoughts, one at a time.
- **Coach:** a chat that looks at the plan and answers honestly.

The dark evening look is the default. "Bring back the bold colours", at the end of "Everything else" on Today, switches to a bright one.

| Outfits | Money |
| --- | --- |
| ![Outfits](screenshots/outfits.webp) | ![Money](screenshots/money.webp) |
| **Plan** | **Happy thoughts** |
| ![Plan](screenshots/plan.webp) | ![Happy thoughts](screenshots/happy.webp) |

## Use it as a template

1. Get your own private copy. Download the ZIP under "Code", or clone it as shown below. A fork of a public repo is always public, so don't put your real data in one.
2. Fill it with your life. The prompt under [Keep vibe coding it](#keep-vibe-coding-it) does this with you, or edit `demo.js` yourself.
3. Remove the demo bar, and hide the tabs you don't need.
4. Make it save. The template forgets changes after a reload, see [Make it real](#make-it-real).

## Run it on your computer

There is nothing to install and nothing to build. The page needs a web address, so start a small local server:

```bash
git clone https://github.com/aibyhana/vibe-coded-life-dashboard.git
cd vibe-coded-life-dashboard
python3 -m http.server 8000
```

Then open <http://localhost:8000>. What you change is gone after a reload.

## How to work with it

| I want to change | Look here |
| --- | --- |
| Names, goals, plans, emails, money, clothes | `demo.js`, sorted under headings such as `money` and `wardrobe` |
| Happy thoughts | `demo.js`, search for `HAPPY` |
| The sample answers of the coach, tutor and stylist | `demo.js`, under "sample answers" |
| Layout and behaviour | `index.html` (HTML, CSS and JavaScript in one file) |
| Colours of the evening look | `index.html`, search for `--glow` |
| The name at the top left (bright look) | `index.html`, search for `my life` |
| The demo bar | `index.html`, search for `demoBar` |
| Pictures and clothes | `pics/` and `cut/`. Replace a file and keep its name |

All dates in `demo.js` are counted from today, so the demo never looks old. For example, `day(6)` means six days from now. Money is in cents, so `45000` is $450.

### Keep vibe coding it

Open [Claude Code](https://claude.com/claude-code) or another coding assistant and say what you want in plain words. A prompt to start with:

```bash
Make me my own version of this life dashboard, filled with my life instead of the demo data.

Demo: https://aibyhana.github.io/vibe-coded-life-dashboard/
Code: https://github.com/aibyhana/vibe-coded-life-dashboard

1. Get the code and read the README first. Work on a private copy.
2. Start with what you already know about me. Show me a short list of what you'd use, and let me correct it.
3. Ask me about anything missing, a few questions at a time: my goals, work or studies, weekly routine, deadlines, training, clothes, budget, and what I want the coach to help with. Never guess facts about me. If I skip something, leave it empty.
4. Replace all the demo data with mine, and remove the demo bar. Change the Spanish page to something I want to learn, and hide tabs I don't need.
5. Keep the design and layout. Make small edits, don't rewrite the page.
6. The demo forgets changes when it reloads. Make mine save them. The coach, calendar and email are only samples, so tell me my options for making them real before you build that.
7. Keep it private. Don't put my data in a public repo or on a public website.
8. Check every tab on phone and computer size, then tell me how to open it."
```

### Make it real

The demo has no database, no accounts and no API keys. `demo.js` stands in for them through one object, `window.appKit`:

- `appKit.use('db')` is the saved data
- `appKit.use('mcp')` is the calendar and the mailbox
- `appKit.use('sample')` is the AI

To build a real version, replace those three with your own. My real one runs as a private [Claude artifact](https://claude.ai), which provides all three. The original prompts are not in this repo. The page sends short keys such as `demo:coach` in their place, so you write your own. If you connect an AI, keep the API key on a server and never in this page.

## Put it online

It is a plain static site, so any host works.

- **GitHub Pages:** in the repo, open Settings, then Pages. Choose "Deploy from a branch", then `main` and `/ (root)`.
- **Vercel or Netlify:** import the repo, choose no framework, and leave the build command empty.

To show it inside another page:

```html
<iframe src="https://YOUR-ADDRESS/" title="Life dashboard demo"
  style="width:100%;height:800px;border:0;border-radius:24px"></iframe>
```

## Good to know

- Vibe coded means just that. It was tested by clicking through it, and there are no automated tests in this repo.
- The coach is a demo and not a substitute for professional help.
- The pictures and clothes were drawn in code for this demo, and the three songs were made for the app.
- The fonts are Instrument Sans, Fraunces and Figtree. Their licences are in `licences/`.

## Licence: not for commercial use

You may look at this, copy it, change it and share it for anything that is **not commercial**, such as learning, hobby projects or your own dashboard. Pass on the licence and the copyright line with it. Selling it or using it for a business is not allowed.

The full terms are in [LICENSE.md](LICENSE.md) (PolyForm Noncommercial 1.0.0). The fonts keep their own open licences, which are in `licences/`.

---

*Vibe coded with [Claude](https://claude.ai).*
