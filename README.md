# Pored trase

React + Vite aplikacija za informacije o ulicama zatvorenim tokom Beogradskog maratona, navijačke tačke i volonterske smene. Backend je Express 5 API sa PostgreSQL bazom i JWT prijavom.

> **Napomena:** `db/seed.sql` sadrži isključivo primer podataka za 2027. godinu; nije zvaničan raspored maratona.

## Preduslovi

- Node.js 20 ili noviji i npm
- PostgreSQL 14 ili noviji

## Baza i backend

Iz korena repozitorijuma kreirati bazu i učitati šemu i primer podatke:

```bash
createdb pored_trase
psql -d pored_trase -v ON_ERROR_STOP=1 -f db/schema.sql
psql -d pored_trase -v ON_ERROR_STOP=1 -f db/seed.sql
```

`db-export/pored_trase.sql` je samostalan plain-SQL izvoz šeme i demo podataka; učitavanje na praznu bazu:

```bash
createdb pored_trase_restore_test
psql -d pored_trase_restore_test -v ON_ERROR_STOP=1 -f db-export/pored_trase.sql
```

Zatim podesiti backend:

```bash
cd backend
npm ci
cp .env.example .env
```

U `backend/.env` postaviti `DATABASE_URL` i sopstveni nasumični `JWT_SECRET`. Za hostovanu PostgreSQL bazu postaviti `DATABASE_SSL=true`. `CORS_ORIGIN` prihvata jednu ili više adresa odvojenih zarezom; lokalni podrazumevani origin je `http://localhost:5173`.

Pokrenuti API:

```bash
npm run dev
```

API se podrazumevano sluša na `http://localhost:5000`; health provera je `GET /api/health/db`.

## Frontend

U drugom terminalu:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Ako backend nije na `http://localhost:5000/api`, promeniti `VITE_API_URL` u `frontend/.env`. Produkcioni build: `npm run build`.

## Demo nalozi

Seed kreira demo korisnika i administratora. Lozinka za oba naloga je `PoredTrase2027`:

- Korisnik: `korisnik@poredtrase.rs`
- Administrator: `admin@poredtrase.rs`

Nalozi i podaci su samo za lokalnu demonstraciju. Ne koristiti ih na produkciji.

## Tim

- Luka Jekić — kapiten, proizvod, integracija, dokumentacija i isporuka
- Lena — backend i PostgreSQL
- Aleksandra — frontend, dizajn, mapa i administracija
- Vukašin — navijačke tačke, kalkulator i volonterski tok

## Predajna lista

- [ ] Podesiti i proveriti produkcionu bazu, `DATABASE_URL`, `DATABASE_SSL`, `JWT_SECRET` i `CORS_ORIGIN`.
- [ ] Deploy-ovati backend i frontend, pa postaviti produkcioni `VITE_API_URL`.
- [ ] U README dodati konačne deploy linkove i repo/prezentacione linkove.
- [ ] Napraviti screenshotove na širinama 360, 768 i 1280 px.
- [ ] Proći demo: registracija → Moja ulica → Navijaj → Volonteri → Admin.
- [ ] Izraditi PDF predaje/prezentacije i poslati mejl sa linkovima.

Deploy, stvarni nalozi i produkciona podešavanja nisu izvršeni.
