# Personal Website — PRD

## Original Problem Statement
Dynamic, multilingual (EN/JA/NL) personal website with admin panel for content management. Public pages: Introduction (bio + photo + socials), Professional Work (career timeline), Hobbies (with masonry galleries), Travel Blog (destinations + posts with filters/search/tags), Contact (Gmail mailto icon). Admin-only login allows CRUD on all content. Stack: React + Tailwind + FastAPI + MongoDB + Cloudinary.

## Architecture
- **Frontend**: React 19 + Tailwind + shadcn/ui + react-i18next + framer-motion + react-markdown
- **Backend**: FastAPI + Motor (async MongoDB) + JWT (python-jose) + Cloudinary signed uploads
- **Storage**: MongoDB (text/metadata), Cloudinary (images via signed upload flow)
- **Auth**: JWT-based, single admin (seeded on startup from env vars)
- **Theming**: CSS variables, light/dark/system, persisted in localStorage
- **i18n**: react-i18next, locale JSONs bundled in src/locales/{en,ja,nl}, html[lang] auto-synced for font/sizing rules

## User Personas
- **Visitor** — anonymous, browses public pages, switches language/theme, follows mailto link.
- **Admin (you)** — signs in at `/login` with credentials in `/app/memory/test_credentials.md`, edits all sections via `/admin`.

## Core Requirements (Static)
- Three languages (EN/JA/NL) for UI chrome with proper Inter + Noto Sans JP font handling.
- Theme: Light / Dark / System with persistence.
- Public pages: Introduction, Professional Work, Hobbies, Travel Blog (incl. destination + post pages), Contact.
- Travel blog filters: by destination, by tag, by date sort, full-text search across title/excerpt/content.
- Admin: login-protected CRUD for intro / professional / hobbies / destinations / posts; image upload via Cloudinary signed flow.
- All interactive elements have `data-testid` attributes.

## What's Been Implemented (Feb 2026)
- ✅ Phase 1: shell, navbar, theme + language toggles, fonts, routing
- ✅ Phase 2: backend API + JWT + admin seed + Cloudinary signed uploads
- ✅ Phase 3: all public pages with placeholder content seeded on first start
- ✅ Phase 4: travel blog with destinations / posts / filters / search / tags / video embeds (YouTube + Vimeo)
- ✅ Phase 5: full admin panel — Edit Intro, Edit Professional, Edit Hobbies, Manage Travel Blog (destinations CRUD via dialog, posts CRUD via dedicated editor)
- ✅ Test credentials file at /app/memory/test_credentials.md
- ✅ 21/21 backend pytest cases pass; all frontend flows verified by testing agent

## Prioritized Backlog
**P1**
- SEO: per-page meta tags + Open Graph for blog post sharing
- Migrate from `@app.on_event` → FastAPI lifespan context manager
- Translation management UI in admin (currently static JSON locale files)

**P2**
- Comments / reactions on blog posts
- RSS feed for travel blog
- Auto-generated sitemap.xml
- Replace native `<select>` for social icon picker with shadcn Select for visual consistency
- Split server.py into routers/ modules once it grows

**P3**
- Server-side rendering / static export for SEO
- Image optimization presets via Cloudinary transformations
- Per-post translations (currently UI is translated; post content stays in source language)

## Notes
- JWT_SECRET, Cloudinary credentials live in `/app/backend/.env` (gitignored). Rotate before public deploy.
- Cloudinary cloud name: `dc4flqce0`.
- Contact email: `rajnish18101995@gmail.com`.
