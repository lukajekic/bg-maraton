# Pored trase

React + Vite aplikacija za informacije o ulicama zatvorenim tokom Beogradskog maratona, navijačke tačke i volonterske smene. Backend je Express 5 API sa PostgreSQL bazom i JWT prijavom.

> **Važno:** podaci u seed-u su primer za 2027. godinu, nisu zvaničan raspored maratona. Demo nalozi su samo za lokalni razvoj.

## Pokretanje projekta — korak po korak

### 1. Instaliraj preduslove

Potrebni su:

- Node.js 20+ i npm
- PostgreSQL 14+
- Terminal (u VS Code-u: **Terminal → New Terminal**)

Na macOS-u, ako PostgreSQL još nije instaliran:

```bash
brew install postgresql@16
brew services start postgresql@16
```

Ako je već instaliran, samo ga pokreni:

```bash
brew services start postgresql@16
```

Ako koristiš Homebrew, dodaj PostgreSQL komande u `PATH` terminala u kom ćeš praviti bazu:

```bash
export PATH="$(brew --prefix postgresql@16)/bin:$PATH"
```

Za Windows instaliraj PostgreSQL preko zvaničnog instalera, a za Linux koristi paket menadžer distribucije. U nastavku zameni `DATABASE_URL` stvarnim lokalnim podacima za povezivanje ako se razlikuju.

### 2. Otvori repozitorijum i napravi bazu

U prvom terminalu, iz korena projekta (direktorijum koji sadrži `README.md`):

```bash
createdb pored_trase
```

Ako komanda javlja da baza već postoji, preskoči je i nastavi.

### 3. Učitaj šemu i primer podatke

Dok si i dalje u korenu projekta, pokreni:

```bash
psql -d pored_trase -v ON_ERROR_STOP=1 -f db/schema.sql
psql -d pored_trase -v ON_ERROR_STOP=1 -f db/seed.sql
```

Seed ubacuje demo naloge, 3 trke, 24 zatvaranja, 9 navijačkih tačaka i 7 volonterskih smena. Za proveru tabele:

```bash
psql -d pored_trase -c '\dt'
```

Alternativno, na praznu bazu možeš učitati samostalan SQL izvoz:

```bash
createdb pored_trase_restore_test
psql -d pored_trase_restore_test -v ON_ERROR_STOP=1 -f db-export/pored_trase.sql
```

### 4. Podesi i pokreni backend

U prvom terminalu:

```bash
cd backend
npm ci
cp .env.example .env
```

Otvori `backend/.env` i podesi vrednosti za lokalnu bazu. Primer za uobičajenu Homebrew/Postgres.app instalaciju na macOS-u:

```env
DATABASE_URL=postgresql://localhost:5432/pored_trase
DATABASE_SSL=false
JWT_SECRET=OVDE_UNESI_NASUMICNI_TAJNI_NIZ
PORT=5001
CORS_ORIGIN=http://localhost:5173
```

Za lokalni `JWT_SECRET` možeš napraviti nasumičan niz komandom:

```bash
openssl rand -hex 32
```

Kopiraj rezultat u `JWT_SECRET`. Ako PostgreSQL traži korisničko ime/lozinku, postavi ih u `DATABASE_URL`, na primer `postgresql://KORISNIK:LOZINKA@localhost:5432/pored_trase`.

Pokreni backend:

```bash
npm run dev
```

Ostavi ovaj terminal otvoren. API radi na `http://localhost:5001`; proveri vezu sa bazom iz drugog terminala:

```bash
curl http://localhost:5001/api/health/db
```

Očekuje se JSON odgovor koji potvrđuje da je baza povezana.

### 5. Podesi i pokreni frontend

Otvori **drugi** VS Code terminal. Iz korena projekta:

```bash
cd frontend
npm ci
cp .env.example .env
```

Proveri da `frontend/.env` sadrži:

```env
VITE_API_URL=http://localhost:5001/api
```

Pokreni frontend:

```bash
npm run dev
```

Otvori adresu koju Vite prikaže; podrazumevano je `http://localhost:5173`. Ostavi oba terminala (backend i frontend) otvorena dok koristiš aplikaciju.

### 6. Proveri prijavu i aplikaciju

Na stranici **Prijava** izaberi demo nalog:

- Korisnik: `korisnik@poredtrase.rs`
- Administrator: `admin@poredtrase.rs`
- Lozinka za oba: `PoredTrase2027`

Korisnik može pregledati Moju ulicu, dodati/izmeniti svoju navijačku tačku, potvrditi dolazak i prijaviti se na smenu. Administrator može otvoriti `/admin`, uređivati zatvaranja i smene i odobravati/odbijati prijave. Demo nalozi nisu namenjeni produkciji.

## Često rešavanje problema

- **`createdb` ili `psql`: command not found** — instaliraj PostgreSQL i otvori novi terminal.
- **Veza odbijena na portu 5432** — pokreni PostgreSQL servis i proveri da li radi na portu 5432.
- **Na `localhost:5000` dobijaš 403 / „Access to localhost was denied“** — na macOS-u port 5000 može zauzimati AirPlay Receiver. U `backend/.env` postavi `PORT=5001`, a u `frontend/.env` `VITE_API_URL=http://localhost:5001/api`, pa restartuj oba servera. U browseru ili terminalu proveravaj `/api/health/db` na portu 5001.
- **Greška za lozinku/bazu** — proveri `DATABASE_URL` u `backend/.env` i da li baza `pored_trase` postoji.
- **Frontend javlja da nedostaje `VITE_API_URL`** — proveri `frontend/.env`, pa zaustavi i ponovo pokreni Vite.
- **CORS greška** — `CORS_ORIGIN` u `backend/.env` mora da se poklapa sa adresom frontenda (lokalno `http://localhost:5173`); posle izmene restartuj backend.
- **Ne radi prijava ili admin nalog** — proveri da li si učitao `db/seed.sql` i da li backend koristi isti `DATABASE_URL`.

## Produkciono podešavanje

Za hostovanu PostgreSQL bazu postavi `DATABASE_SSL=true`. Podesi produkcioni `DATABASE_URL`, nasumični `JWT_SECRET`, `CORS_ORIGIN` i frontend `VITE_API_URL` kroz environment variables platforme. Ne kopiraj lokalne demo naloge u produkciju. Deploy nije izvršen.

`vercel.json` sadrži SPA rewrite pravilo za Vercel frontend.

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
