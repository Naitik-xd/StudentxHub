<div align="center">
  <img src="./public/logo.jpg" alt="Student X Hub Logo" width="112" height="112" />
  <h1>Student X Hub</h1>
  <p><strong>Grow Together. Never Hunt for Opportunities Alone.</strong></p>

  <p>
    A fast, 100% evergreen, SEO-optimized web hub for the <strong>Student X Hub</strong> Discord community — built for Class 8–12 (13+) and college students in India.
  </p>

  <p>
    <a href="https://discord.gg/3NdzH5eqp5"><img src="https://img.shields.io/badge/Join-Discord%20Community-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Join Discord" /></a>
    <img src="https://img.shields.io/badge/Price-Free%20Forever-10B981?style=for-the-badge" alt="Free Forever" />
    <img src="https://img.shields.io/badge/Age-13%2B%20Discord%20ToS-2563EB?style=for-the-badge" alt="13+ Discord ToS" />
    <img src="https://img.shields.io/badge/Deploy-Netlify%20Ready-00C7B7?style=for-the-badge&logo=netlify&logoColor=white" alt="Netlify Ready" />
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge" alt="MIT License" /></a>
  </p>

  <br />

  <img src="./public/og-banner.jpg" alt="Student X Hub Social Preview Banner" width="100%" />
</div>

---

## ✨ What This Site Includes

- **Interactive 3D Hero Emblem** — Real-time Three.js WebGL PBR geometric `X` sculpture with cursor tilt, click-to-spin impulse, studio reflections, and automatic vector fallback.
- **Dual Outer-Margin Silk Ribbons** — Fixed, non-interactive GLSL silk-gradient ribbons (`CanvasBackground.tsx`) with 3-stage scroll morphing, light/dark palette switching, single upfront WebGL context management, software-renderer pacing, and a matching HTML5 2D Canvas fallback.
- **Smooth Single-Page Scroll + Scroll-Spy Navbar** — Seamless navigation across `Home`, `Channels`, `What We Share`, and `Safety`.
- **Interactive Discord Channel Browser** — Click through all **4 real categories**, **10 real channels**, evergreen sample posts, reactions, and **6 clickable Carl-bot role buttons** inside `#get-roles`.
- **100% Evergreen Content** — Zero expiring quiz dates or stale event listings. All live daily drops are shared directly inside Discord.
- **Dual Theme (Light & Dark Mode)** — Smooth, persistent theme switching via `localStorage` with high-contrast solid content panels so text stays crisp on every screen size.
- **Search-Engine Optimized & Netlify-Ready** — Complete OpenGraph/Twitter share cards, `site.webmanifest`, `robots.txt`, image-enabled `sitemap.xml`, `netlify.toml`, `_redirects`, and evergreen Schema.org JSON-LD (`WebSite`, `Organization`, and `FAQPage`).

---

## 🧭 Discord Server Structure

| Category | Channels | Purpose |
| :--- | :--- | :--- |
| **📌 Start Here** | `#announcements`, `#welcome-and-rules`, `#get-roles` | Read-only updates, safety rules, and Carl-bot onboarding roles |
| **🚀 Opportunities** | `#unstop-and-quizzes`, `#hackathons-and-events`, `#freebies-and-swag` | Daily free quizzes, hackathons, student perks, and verified drops |
| **💬 Community** | `#general-chat`, `#help-and-doubts`, `#wins-and-certs` | Friendly hangout, forum Q&A, certificates, and wins |
| **🛠️ Builders Corner** | `#showcase` | Projects, prototypes, and portfolio feedback |

**Self-assignable roles:** `🎒 Class 8–10` · `📚 Class 11–12` · `🎓 College Students` · `🧠 Quizzes` · `💻 Hackathons` · `🤖 AI & Dev`

---

## 🛠️ Tech Stack

- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS v4** (`@custom-variant dark` dual-theme setup)
- **Three.js** (WebGL PBR centerpiece + custom GLSL side-ribbon shaders)
- **Lucide Icons**
- **Netlify** static deployment (`dist/`)

---

## 🚀 Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Type-check codebase
npm run lint
```

---

## 🌐 Deploying on Netlify

1. Push this repository to GitHub.
2. Open [Netlify](https://app.netlify.com/) → **Add new site** → **Import an existing project**.
3. Netlify reads `netlify.toml` automatically:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. After deploying, if you use a custom domain other than `https://studentxhub.netlify.app`:
   - Find & replace `https://studentxhub.netlify.app` in `index.html`, `public/robots.txt`, and `public/sitemap.xml` with your final live domain.
5. Submit your sitemap inside **Google Search Console** (`https://search.google.com/search-console`):
   - Add your property, optionally paste the verification `<meta name="google-site-verification" ...>` tag into `index.html`, and submit `/sitemap.xml`.
   - Test rich results via Google's [Rich Results Test](https://search.google.com/test/rich-results) to confirm `Organization` and `FAQPage` schemas validate cleanly.

---

## 🛡️ Safety, Privacy & Legal Disclaimers

- **Age Policy (13+):** Student X Hub strictly follows [Discord's Terms of Service](https://discord.com/terms) (minimum age 13+). Class 8–12 students aged 13+ and college students across India are welcome.
- **Moderation & Safety:** The Discord server operates in Community Mode with built-in AutoMod (blocking spam, suspicious links, and flagged words) and PG/SFW guidelines prohibiting unsolicited DMs and sharing of private personal information.
- **Privacy (Zero Tracking / Zero Database):** This website collects **no** personal information, sets no advertising cookies, and makes no external analytics requests. Only your Light/Dark theme choice is saved locally in your browser's `localStorage`.
- **Affiliate & Partner Disclosure:** Every opportunity links directly to its official host platform (such as Unstop or verified program pages). Any referral, ambassador, or partner link shared on Discord is clearly disclosed with `#ad` or `#collab`.
- **Non-Affiliation Notice:** Student X Hub is an independent, student-led community. It is not officially affiliated with, endorsed by, or sponsored by Discord Inc., Unstop, or any third-party platform mentioned in community posts. All trademarks belong to their respective owners.
- **No Financial or Career Guarantees:** Shared quizzes, hackathons, certificates, and perks are provided for informational and educational purposes only; always verify eligibility, rules, and terms directly on the official host page before registering.

---

## 📄 License & Attribution

Released under the [MIT License](./LICENSE).

- **Founder:** [Naitik Agarwal](https://na1t1k.vercel.app) (`na1t1k.vercel.app`)
- **Discord Invite:** [https://discord.gg/3NdzH5eqp5](https://discord.gg/3NdzH5eqp5)
- **Credits:** Crafted with ❤️ for Indian students who want to grow together and never hunt for opportunities alone.
