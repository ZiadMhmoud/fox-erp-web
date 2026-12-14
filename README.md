<div align="center">
  <img src="./public/fox-logo.png" alt="Fox ERP Logo" width="84" />
  <h1>Fox ERP — Web Platform & Customer Portal</h1>
  <p><strong>SaaS Landing, Interactive Product Showcase, OTP Authentication, Release Distribution & Admin Portal</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.4-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/GSAP-Animations-88CE02?style=flat-square&logo=greensock&logoColor=black" alt="GSAP" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Zod-Validated-3E67B1?style=flat-square&logo=zod&logoColor=white" alt="Zod" />
  </p>
</div>

---

## Overview

**Fox ERP Web Platform** is the official web application and customer/admin portal for the **Fox ERP** offline-first POS, inventory, and multi-branch invoicing suite. Built on **Next.js 16** (with React Compiler & Partial Prefetching), **MongoDB/Mongoose**, **GSAP + Lenis + Motion**, and **JWT + Email OTP authentication**, it powers product marketing, interactive motion showcases, gated installer downloads, customer profiles, support routing, and admin user management.

---

## Key Features

- **High-Craft Motion & Showcase UI**: Custom `HeroScene`, `Showcase`, `OfflineStory`, `SplitHeading`, `ScrubText`, `Magnetic`, and `Preloader` components powered by **GSAP**, **Lenis** smooth scroll, and **Motion**.
- **Authentication & Email OTP Verification**: Complete sign-up, sign-in, sign-out, OTP verification (`/api/auth/verify-otp`), and resend flows backed by `bcryptjs`, `jsonwebtoken`, `zod`, and `nodemailer` SMTP.
- **Customer & Admin Portals**:
  - User account portal (`/profile`)
  - Role-gated admin panel & user management (`/admin`, `/admin/users`)
- **Authenticated Software Release Distribution**: Protected download endpoint (`/api/download`, `/download`, `/download/success`) supporting both local release artifacts and external storage URLs (`DOWNLOAD_URL_WINDOWS`, `DOWNLOAD_URL_LINUX`).
- **Support & Multi-Channel Notifications**: Support contact pipeline (`/support`, `/api/contact`) with SMTP email inbox forwarding and optional **Meta WhatsApp Cloud API** integration, plus Vodafone Cash subscription instructions.
- **Performance & Security Hardening**: Next.js `cacheComponents`, `reactCompiler` in production, on-demand cache revalidation (`/api/revalidate`), AVIF/WebP image optimization, and strict HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16.4 (App Router, Cache Components, React Compiler), React 19.3 |
| **Animation & Styling** | Tailwind CSS v4, GSAP (`@gsap/react`), Lenis, Motion |
| **Database & Validation** | MongoDB, Mongoose, Zod |
| **Auth & Messaging** | `jsonwebtoken`, `bcryptjs`, Nodemailer (SMTP), WhatsApp Cloud API |

---

## Project Structure

```text
fox-erp-web/
├── public/                    # Brand logo & static SVG assets
├── private-downloads/         # Protected desktop installer directory (ignored in git)
├── scripts/                   # Performance measurement & SMTP test utilities
└── src/
    ├── app/
    │   ├── (marketing)/       # Landing page, pricing, docs, download, release-notes, support, legal
    │   ├── (auth)/            # Sign-in, sign-up & OTP verification routes
    │   ├── (app)/             # Protected user profile & admin management dashboard
    │   └── api/               # Auth, contact, download & cache revalidation APIs
    ├── components/            # Landing scenes, motion primitives & UI components
    └── lib/                   # Data loaders, site config, auth & DB utilities
```

---

## Getting Started

1. **Clone & install dependencies:**
   ```bash
   git clone https://github.com/ZiadMhmoud/fox-erp-web.git
   cd fox-erp-web
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAILS`, and optional SMTP / WhatsApp / download settings.

3. **Run development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
