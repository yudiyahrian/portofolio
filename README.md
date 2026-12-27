# Yudiya Ahrian — Portfolio

My developer portfolio, with a retro 8-bit look and an arcade you can play in: **[www.yudiya.my.id](https://www.yudiya.my.id)**

Built with Next.js 16, TypeScript, Tailwind CSS, and Framer Motion.

## ✨ Features

- 🎮 **Retro 8-bit design** — pixel borders, animations, CRT overlay, floating particles
- 🕹️ **Arcade** — nine small games at `/arcade`: a fighting game, Brick Breaker, Ultimate Tic-Tac-Toe, Code Typer, Bug Squash, Plushie Memory, a quiz about my projects, a claw machine and a vending machine. The 8-bit sounds are off until you turn them on
- 📱 **Fully responsive** — mobile-first design, hamburger menu with slide-out nav
- 🌙 **Dark/Light mode** — system preference detection with manual toggle
- ⚡ **Performance** — Server Components by default, static generation, optimized images
- ♿ **Accessible** — semantic HTML, ARIA labels, keyboard navigation, WCAG AA
- 🔍 **SEO** — Metadata API, Open Graph, Twitter Cards, JSON-LD, sitemap, robots.txt
- 🎨 **Animations** — Framer Motion page transitions, scroll reveals, hover effects

## 📦 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **Code highlighting**: react-syntax-highlighter
- **Theme**: next-themes

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/yudiyahrian/portofolio.git
cd portofolio

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── about/
│   ├── arcade/             # Lobby and one page per game
│   ├── blog/[slug]/
│   ├── contact/
│   ├── experience/
│   ├── projects/[slug]/
│   ├── resume/
│   ├── skills/
│   ├── arcade.css          # The look of the arcade
│   ├── globals.css
│   ├── layout.tsx
│   ├── manifest.ts
│   ├── not-found.tsx
│   ├── page.tsx
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── arcade/             # The machines and the room around them
│   ├── blog/               # Blog-specific components
│   ├── effects/            # Visual effects (particles, CRT)
│   ├── layout/             # Navigation, Footer
│   ├── providers/          # Context providers
│   ├── sections/           # Page sections (Hero, Projects, etc.)
│   └── ui/                 # Reusable UI components
├── data/                   # Content data files
│   ├── achievements.ts
│   ├── arcade.ts           # Machines and prizes
│   ├── blog.ts
│   ├── brickBreaker.ts     # The levels, one project each
│   ├── bugSquash.ts        # The code that the bugs walk over
│   ├── codeTyper.ts        # The code to type
│   ├── experience.ts
│   ├── projects.ts
│   ├── quiz.ts             # Questions and answers
│   ├── site.ts
│   └── skills.ts
├── lib/                    # Utility functions
│   ├── arcade/             # Game rules, drawing, sounds, saved coins and prizes
│   └── utils.ts
└── types/                  # TypeScript type definitions
    └── index.ts

public/
├── demos/                  # Finished web apps, one folder for each live demo
├── images/                 # Pictures of the projects and the arcade
└── sounds/arcade/
```

## 🎨 Customization

### Update Personal Info
Edit `src/data/site.ts` to update your name, email, social links, and stats.

### Add Projects
Edit `src/data/projects.ts` to add your projects. Follow the existing `Project` type structure.

### Update a Live Demo
Five projects run on this site, at `/demos/<name>`. Each one has its own repository. To update a demo, build it there and replace the files in `public/demos/<name>` with the new ones:

| Demo | Build | New files |
| ---- | ----- | --------- |
| `shader-loom`, `stepwave`, `grainbox`, `maze-race` | `trunk build --release --public-url /demos/<name>/` | `dist` |
| `mergeboard` | `./build.sh /demos/mergeboard/` | `app/build/web` |

### Dimeboard
The board at `/dimeboard` is not in this repository. [Dimeboard](https://github.com/yudiyahrian/dimeboard) runs on Cloudflare, and this site passes its pages on. So the board is a part of the site and can take the coins that visitors win in the arcade. Its address on Cloudflare is `DIMEBOARD` in `next.config.js`. To try a change to the board together with this site, start both and set `DIMEBOARD_URL=http://localhost:8787`.

### The Arcade
The nine games also have [their own repository](https://github.com/yudiyahrian/arcade), with the tests for all of them. The files of the games are the same in both. When you change a game, copy the changed files to the other one and run `npm test` there. These are the files:
- `src/components/arcade`, `src/lib/arcade`, `src/app/arcade.css` and the page of each game in `src/app/arcade`
- `arcade.ts`, `brickBreaker.ts`, `bugSquash.ts`, `codeTyper.ts` and `quiz.ts` in `src/data`
- `public/images/arcade` and `public/sounds/arcade`

### Add Blog Posts
Edit `src/data/blog.ts` to add blog posts. Posts support markdown-like syntax with code blocks.

### Update Experience
Edit `src/data/experience.ts` to update your work history.

### Update Skills
Edit `src/data/skills.ts` to update your technical skills and proficiency levels.

### Change the Quiz
The questions of the Project Quiz are in `src/data/quiz.ts`. The first answer of each one is the right one, and the game mixes them. Every answer has to stand on the page of its project, because visitors look it up there. When you change a question, keep its `id`: it decides who already got a coin for it.

### Change the Other Games
- **Bug Squash**: the code that the bugs walk over is in `src/data/bugSquash.ts`, nine lines for each piece.
- **Code Typer**: the code to type is in `src/data/codeTyper.ts`, up to six lines for each piece and 39 characters for each line.
- **Brick Breaker**: the levels are in `src/data/brickBreaker.ts`. The bricks carry the names in `tech` of the project.

### Change Arcade Sounds
The sounds are small mp3 files in `public/sounds/arcade`. To change one, replace the file and keep its name. For the volume of all of them, change `VOLUME` in `src/lib/arcade/sound.ts`.

### Change Colors
The color palette is defined in the `@theme` block at the top of `src/app/globals.css`. The main accent color is `#3B82F6` (blue).

## 🚢 Deployment

### Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Or connect your GitHub repo at vercel.com for auto-deployments
```

The `vercel.json` config is already set up with security headers and caching.

### Environment Variables

Only the contact form needs them. Copy `.env.local.example` to `.env.local` and fill in:

```env
RESEND_API_KEY=your_resend_api_key
FROM_EMAIL=onboarding@resend.dev
```

On Vercel, add the same two under **Settings → Environment Variables**.

## 📊 Performance

The project targets Lighthouse 90+ scores:
- **Performance**: Static generation + optimized images
- **Accessibility**: Semantic HTML + ARIA labels
- **Best Practices**: Security headers + HTTPS
- **SEO**: Full metadata, sitemap, robots.txt

## 🙏 Credits

The fighters in Samurai Duel are [Martial Hero](https://luizmelo.itch.io/martial-hero) and [Martial Hero 2](https://luizmelo.itch.io/martial-hero-2) by LuizMelo (CC0).

## 📝 License

MIT License — feel free to use this as a template for your own portfolio.
