# Pored trase — HZS 9.0 (Beogradski maraton)

Web aplikacija **„Pored trase“** je digitalni saputnik za sve koji su pored staze Beogradskog maratona, a ne na njoj: građane i vozače čije su ulice zatvorene, navijače i volontere.

## Brzo pokretanje (Frontend)

```bash
cd frontend
npm install
npm run dev
```

Aplikacija se podrazumevano pokreće na `http://localhost:5173`.

## Struktura repozitorijuma

```text
pored-trase/
├── frontend/               # React + Vite + React Router aplikacija
│   ├── src/
│   │   ├── components/     # Navbar, Footer, Mapa, Kalkulator, Toast
│   │   ├── pages/          # Pocetna, MojaUlica, Navijaj, Volonteri, MojePrijave, Prijava, Admin
│   │   ├── data/           # Mock seed podaci (2026) za samostalan rad FE bez BE
│   │   ├── utils/          # JS validacija formi (sekcija 10) i api.js sloj
│   │   └── styles/         # Design tokens (boje, tipografija, grid)
├── backend/                # Express API kostur (ugovor iz sekcije 9)
├── db/                     # schema.sql i seed.sql (PostgreSQL)
├── db-export/              # Folder za finalni pg_dump (.sql)
├── .env.example
└── .gitignore
```

## Tim

- **Luka Jekić** — Kapiten (produkt, auth, integracija, deploy, dokumentacija)
- **Lena** — Backend (Express, PostgreSQL, CRUD, validacija)
- **Aleksandra** — Frontend 1 (Design tokens, Početna, Moja ulica + Leaflet, Auth, Admin zatvaranja)
- **Vukašin** — Frontend 2 (Navijaj + mapa, Kalkulator prolaska, Volonteri + JS validacija, Moje prijave)
