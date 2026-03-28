# LinkVault ⛓️

LinkVault is a modern, full-stack, "link-in-bio" platform designed to help content creators consolidate their online presence. Built with an elite tech stack focused on type-safety, performance, and developer experience.

![Landing Page Demo](./docs/assets/landing.png)

## Overview

This project serves as an open-source template for building sleek, premium web applications. It features dynamic routing, user authentication, a comprehensive dashboard, and a live profile preview component—all bundled into a seamless UI.

### 📸 Profile Preview 
![LinkVault Profile View](./docs/assets/preview.png)

## Tech Stack 🚀

LinkVault leverages a robust Monorepo setup using features from today’s most powerful frameworks:

- **Frontend (Web)**: Vite + React 19 + TailwindCSS v4 + Framer Motion
- **Backend (API)**: Hono RPC (Serverless/Edge Ready)
- **Database**: PostgreSQL (via Neon) + Drizzle ORM
- **Authentication**: Better Auth
- **Deployment**: Vercel Native Serverless Functions
- **Language**: TypeScript (End-to-End Type Safety)

## Features ✨

- **Aesthetic First**: Built with sleek UI principles (Glassmorphism, Neon acccents, Minimalist typography).
- **Hono RPC**: Full end-to-end type safety between Backend and Frontend without GraphQL overhead.
- **Monorepo Architecture**: Clean separation (`apps/web` & `apps/api`) using `pnpm` workspaces.
- **Vercel Ecosystem Ready**: Comes pre-configured for one-click Serverless API and React deployment. 

## Getting Started (Local Development)

### 1. Requirements

- Node.js (v20+)
- pnpm

### 2. Setup

Clone the repository and install dependencies:

```bash
git clone https://github.com/your-username/linkvault.git
cd linkvault
pnpm install
```

### 3. Environment Variables

Create the `.env` files matching the structure from the provided `.env.example`.

```bash
# apps/api/.env
DATABASE_URL="your-neon-postgres-url"
BETTER_AUTH_SECRET="random-string-generator"
BETTER_AUTH_URL="http://localhost:3001"
FRONTEND_URL="http://localhost:5173"
PORT=3001
```

### 4. Database Initialization

Push the schema to Neon PostgreSQL:

```bash
pnpm db:push
```

### 5. Running the Application

Launch both `API` and `Web` simultaneously:

```bash
pnpm dev
```

The Web app runs on `http://localhost:5173`.
The API runs on `http://localhost:3001`.

## Deployment 🌐

The project is natively configured for Vercel. 
Simply push to GitHub, import into Vercel, and leave the Root Directory set to `./`. Ensure you configure all the necessary environment variables in Vercel before triggering the build! The `vercel.json` already proxies `/api/*` requests directly to Hono.

---

## 📄 License & Usage Restrictions

To support the OS community and researchers, LinkVault is released under the **Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)** license.

The project is freely available for **learning, inspecting, hacking, and personal deployment.** However, by using this software, you mutually agree to these non-negotiable terms:
1. **No Commercial Use**: You cannot sell, charge money for, or try to run LinkVault as a monetized SaaS product. 
2. **Attribution is Required**: If you deploy this code to the web or build a public-facing fork, you **must** include a link back to this repository and give credit to the original creator.
3. **No White-Labeling**: You are strictly prohibited from changing the app name/branding to claim it as your original software.

By adhering to this, we keep the community fair, open, and educational.

*For full details, please refer to the `LICENSE` file in the root.*
