# HostelHub — Hostel Complaint Management System

A React single-page app where students report hostel problems (with photo evidence) and wardens review, approve, assign and resolve them.

## Tech stack

- **React 19** + **Vite**
- **React Router v7** — client-side routing, role-protected routes
- **Context API** — theme and signed-in session (`AppContext`)
- **localStorage** — the data layer, behind a Promise-based API (`src/utils/storage.js`)

## ⚠️ Important: this is a demonstration, not production security

All data (accounts, complaints, photos, announcements) lives in the visitor's own browser. There is **no server**.

- Passwords are salted and hashed (PBKDF2 where the browser supports it) so they are never stored as readable text — but this does **not** make browser-only login secure. Anyone with access to the browser can read or edit localStorage.
- Role checks stop one user's screens from loading another user's data, but they can be bypassed by editing localStorage directly.
- Warden sign-up is open (no invite code), because there is nowhere to verify one.
- Accounts and complaints created on one device or browser are **not** visible on another.

A real deployment needs a backend (database + proper authentication and authorisation). The storage layer is the only place that touches localStorage, so it is the one module to replace.

## Complaint workflow

1. Student files a complaint (category, title, description, location, priority, up to **4 photos**).
2. It gets a unique ID (`HC-YYYY-NNNNN`) and is saved with status **Pending**. Duplicate open complaints with the same title/category are blocked.
3. The warden sees it, opens the photos in a viewer, and can **Accept** (→ Approved) or **Reject** (a reason is required, with a confirmation), or set any status:
   `Pending → Under Review → Approved → In Progress → Resolved` (or `Rejected`).
4. The warden can assign a maintenance task from the complaint page; the student sees who is handling it.
5. Every status change is recorded in the complaint's history. Warden remarks are visible to the student.

## Pages and routes

| Route | Page |
|---|---|
| `/` | Landing page (one screen: navbar, hero, automatic image carousel) |
| `/features` | Features page (9 feature cards + "How it works"; `/features#how-it-works` scrolls to the steps) |
| `/student` | Student Portal page (log in / register); signed-in students go straight to their dashboard |
| `/warden` | Warden Portal page (same idea for wardens) |
| `/about` | About page |
| `/login`, `/register` | Role selection, then `/student/login`, `/student/signup`, `/warden/login`, `/warden/signup` |
| `/student/*`, `/warden/*` | The protected portals (dashboard, complaints, announcements, students, maintenance, profile …) |

Old `/role/signin` and `/role/signup` links redirect to `/login` and `/register`.

## Pictures and arrays

- **Landing-page carousel (the only place hostel photos appear)** — `src/data/hostelImages.js` is an array of image objects (`id, src, title, category, alt`). `src/components/ImageCarousel.jsx` renders it with `map()`, cross-fades one slide at a time, advances every 3.5 s, pauses while hovered or focused, and has clickable indicator dots. Its timer is cleared on every change and on unmount. Users with "reduce motion" turned on do not get auto-advance.
- **Using your own photos** — the shipped pictures are illustrations in `public/images/*.svg`. Put real photos in `public/images/` and change the `src` values in `hostelImages.js`. Broken paths automatically fall back to `public/images/image-unavailable.svg`.
- **Complaint photos** — stored as an array on each complaint: `images: [{ id, name, dataUrl, size }]`. Photos are resized and compressed in the browser (`src/utils/images.js`) to JPEG data URLs of roughly 100–180 KB each. Temporary `blob:` URLs are never saved. Students attach up to 4 photos; wardens view them in a preview viewer.
- **Storage limit** — browsers allow roughly 5 MB of localStorage per site, which is only a few complaints with several photos each. When storage is full the app shows a clear message. A backend/file storage is needed for real use.

## Project structure

```
src/
├── context/AppContext.jsx      theme + session (login / logout / refreshSession)
├── data/                       hostelImages.js (carousel array), features.js (Features page)
├── components/                 Navbar (public), ImageCarousel, PortalPage, FeatureIcon, Footer,
│                               Lightbox, SafeImage, PhotoUploader, EvidenceGallery, ConfirmDialog,
│                               Skeleton, EmptyState, FilterChips, StatusBadge, Toast, ErrorBoundary,
│                               StudentNavbar / WardenNavbar (signed-in portals) …
├── pages/
│   ├── Landing / Features / About / StudentPage / WardenPage / RoleSelection / AuthPage / NotFound
│   ├── student/                dashboard, complaints, new complaint, details, notices, profile
│   └── warden/                 dashboard, complaints, review, students, announcements, maintenance, profile
└── utils/
    ├── storage.js              the only module that touches localStorage (+ role checks)
    ├── constants.js            statuses, categories, formatting and validation helpers
    └── images.js               photo validation + compression
public/images/                  carousel illustrations + fallback image
```

## Running locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run lint
npm run build      # output in /dist
```

`vite.config.js` uses `base: '/'` and `netlify.toml` / `public/_redirects` send every path to `index.html`, so refreshing a nested URL (for example `/student/complaints/HC-2026-12345`) works when deployed to the root of a domain. Deploying under a sub-path would also need a `basename` on `BrowserRouter`.
