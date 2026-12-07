-- Pored trase SQL schema + demo seed export (2027)
BEGIN;

-- =========================================
-- PORED TRASE - DATABASE SCHEMA
-- PostgreSQL
-- =========================================

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. RACES
CREATE TABLE IF NOT EXISTS races (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    distance_km DECIMAL(6,3) NOT NULL,
    race_date DATE NOT NULL,
    start_time TIME NOT NULL
);

-- 3. CLOSURES
CREATE TABLE IF NOT EXISTS closures (
    id SERIAL PRIMARY KEY,
    race_id INTEGER REFERENCES races(id)
        ON DELETE CASCADE,
    street_name VARCHAR(255) NOT NULL,
    district VARCHAR(100),
    closed_from TIMESTAMP NOT NULL,
    closed_to TIMESTAMP NOT NULL,
    transit_note TEXT,
    tow_deadline TIMESTAMP,
    geojson JSONB,
    lat DECIMAL(10,7) NOT NULL DEFAULT 44.8125,
    lng DECIMAL(10,7) NOT NULL DEFAULT 20.448
);

ALTER TABLE closures ADD COLUMN IF NOT EXISTS lat DECIMAL(10,7) NOT NULL DEFAULT 44.8125;
ALTER TABLE closures ADD COLUMN IF NOT EXISTS lng DECIMAL(10,7) NOT NULL DEFAULT 20.448;

-- 4. CHEER POINTS
CREATE TABLE IF NOT EXISTS cheer_points (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id)
        ON DELETE CASCADE,
    race_id INTEGER REFERENCES races(id)
        ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    km_mark DECIMAL(6,3),
    lat DECIMAL(10,7) NOT NULL,
    lng DECIMAL(10,7) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. CHEER RSVPS
CREATE TABLE IF NOT EXISTS cheer_rsvps (
    user_id INTEGER REFERENCES users(id)
        ON DELETE CASCADE,
    cheer_point_id INTEGER REFERENCES cheer_points(id)
        ON DELETE CASCADE,
    PRIMARY KEY (user_id, cheer_point_id)
);

-- 6. VOLUNTEER SHIFTS
CREATE TABLE IF NOT EXISTS volunteer_shifts (
    id SERIAL PRIMARY KEY,
    race_id INTEGER REFERENCES races(id)
        ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    location VARCHAR(255) NOT NULL,
    starts_at TIMESTAMP NOT NULL,
    ends_at TIMESTAMP NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity >= 0),
    description TEXT
);

-- 7. VOLUNTEER APPLICATIONS
CREATE TABLE IF NOT EXISTS volunteer_applications (
    id SERIAL PRIMARY KEY,
    shift_id INTEGER REFERENCES volunteer_shifts(id)
        ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id)
        ON DELETE CASCADE,
    phone VARCHAR(30) NOT NULL,
    tshirt_size VARCHAR(10),
    experience VARCHAR(30),
    motivation TEXT,
    consent BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (shift_id, user_id)
);

-- 8. ECO LOGS (OPTIONAL)
CREATE TABLE IF NOT EXISTS eco_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id)
        ON DELETE CASCADE,
    race_id INTEGER REFERENCES races(id)
        ON DELETE CASCADE,
    kg DECIMAL(8,2) NOT NULL CHECK (kg >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- INDEXES
-- =========================================

CREATE INDEX IF NOT EXISTS idx_closures_race
ON closures(race_id);

CREATE INDEX IF NOT EXISTS idx_closures_street
ON closures(street_name);

CREATE INDEX IF NOT EXISTS idx_cheer_points_race
ON cheer_points(race_id);

CREATE INDEX IF NOT EXISTS idx_shifts_race
ON volunteer_shifts(race_id);

CREATE INDEX IF NOT EXISTS idx_applications_user
ON volunteer_applications(user_id);

CREATE INDEX IF NOT EXISTS idx_applications_shift
ON volunteer_applications(shift_id);
-- PRIMER PODATAKA za demonstraciju 2027. godine; nije zvaničan raspored.

INSERT INTO users (id, name, email, password_hash, role) VALUES
(1, 'Demo Administrator', 'admin@poredtrase.rs', '$2b$10$btPI9lng2P5X.cP3QaOKzezTWEY30j3/WhLrC5Xa6JsxNFE1oCjMW', 'admin'),
(2, 'Demo Korisnik', 'korisnik@poredtrase.rs', '$2b$10$.bMRS/2wIEIqEfXNkeXJiu.WHPFDoDwF1vQkEebbapxxy2OocM2tu', 'user')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = EXCLUDED.email,
    password_hash = EXCLUDED.password_hash,
    role = EXCLUDED.role;

INSERT INTO races (id, name, distance_km, race_date, start_time) VALUES
(1, 'Polumaraton', 21.097, '2027-04-17', '09:00'),
(2, 'Trka na 10 km', 10.000, '2027-04-17', '18:00'),
(3, 'Maraton', 42.195, '2027-04-18', '08:00')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    distance_km = EXCLUDED.distance_km,
    race_date = EXCLUDED.race_date,
    start_time = EXCLUDED.start_time;

INSERT INTO closures
(id, race_id, street_name, district, closed_from, closed_to, transit_note, tow_deadline, lat, lng)
VALUES
(1,1,'Kralja Milana','Vračar','2027-04-17 06:00','2027-04-17 15:30','PRIMER 2027 — Izmene trolejbuskih linija.','2027-04-16 22:00',44.8087000,20.4658000),
(2,1,'Bulevar kralja Aleksandra','Palilula','2027-04-17 06:30','2027-04-17 14:00','PRIMER 2027 — Tramvaji preusmereni.','2027-04-16 22:00',44.8091000,20.4712000),
(3,1,'Savska ulica','Savski venac','2027-04-17 07:00','2027-04-17 14:30','PRIMER 2027 — Linije 36, 51 i 511 preusmerene.','2027-04-16 21:00',44.8095000,20.4485000),
(4,1,'Brankov most','Novi Beograd','2027-04-17 07:30','2027-04-17 14:00','PRIMER 2027 — Očekuje se obustava saobraćaja.','2027-04-16 22:00',44.8148000,20.4312000),
(5,1,'Terazije','Stari grad','2027-04-17 07:00','2027-04-17 13:00','PRIMER 2027 — Pristup pešacima kroz prolaze.','2027-04-16 22:00',44.8124000,20.4631000),
(6,1,'Kneza Miloša','Savski venac','2027-04-17 07:00','2027-04-17 15:00','PRIMER 2027 — Saobraćaj obustavljen.','2027-04-16 21:00',44.8073000,20.4605000),
(7,1,'Nemanjina','Savski venac','2027-04-17 06:30','2027-04-17 14:30','PRIMER 2027 — Javni prevoz izmenjen.','2027-04-16 21:00',44.8054000,20.4538000),
(8,1,'Resavska','Vračar','2027-04-17 07:00','2027-04-17 14:00','PRIMER 2027 — Ulica zatvorena za saobraćaj.','2027-04-16 22:00',44.8039000,20.4688000),
(9,1,'Makenzijeva','Vračar','2027-04-17 07:00','2027-04-17 14:00','PRIMER 2027 — Linije javnog prevoza preusmerene.','2027-04-16 22:00',44.7975000,20.4736000),
(10,1,'Beogradska','Vračar','2027-04-17 07:00','2027-04-17 14:00','PRIMER 2027 — Saobraćaj obustavljen.','2027-04-16 22:00',44.8011000,20.4705000),
(11,1,'Bulevar oslobođenja','Vračar','2027-04-17 07:00','2027-04-17 14:00','PRIMER 2027 — Izmena trase javnog prevoza.','2027-04-16 22:00',44.7986000,20.4666000),
(12,1,'Vasina','Stari grad','2027-04-17 08:00','2027-04-17 13:00','PRIMER 2027 — Saobraćaj preusmeren.','2027-04-16 22:00',44.8160000,20.4610000),
(13,2,'Kolarčeva','Stari grad','2027-04-17 16:00','2027-04-17 20:30','PRIMER 2027 — Autobuske linije preusmerene.','2027-04-17 14:00',44.8159000,20.4604000),
(14,2,'Francuska','Stari grad','2027-04-17 16:00','2027-04-17 21:00','PRIMER 2027 — Privremena izmena režima saobraćaja.','2027-04-17 14:00',44.8180000,20.4630000),
(15,2,'Makedonska','Stari grad','2027-04-17 16:00','2027-04-17 21:00','PRIMER 2027 — Saobraćaj obustavljen.','2027-04-17 14:00',44.8174000,20.4636000),
(16,2,'Ušće','Novi Beograd','2027-04-17 16:30','2027-04-17 20:30','PRIMER 2027 — Večernja trka, linije preusmerene.','2027-04-17 14:00',44.8221000,20.4368000),
(17,3,'Zemunski put','Savski venac','2027-04-18 06:00','2027-04-18 15:00','PRIMER 2027 — Zatvaranje ulice uz trasu.','2027-04-17 22:00',44.8083000,20.4489000),
(18,3,'Brankova','Savski venac','2027-04-18 06:00','2027-04-18 15:00','PRIMER 2027 — Saobraćaj obustavljen.','2027-04-17 22:00',44.8138000,20.4569000),
(19,3,'Bulevar Nikole Tesle','Novi Beograd','2027-04-18 06:00','2027-04-18 15:00','PRIMER 2027 — Izmenjene trase autobusa.','2027-04-17 22:00',44.8230000,20.4330000),
(20,3,'Bulevar Mihajla Pupina','Novi Beograd','2027-04-18 07:00','2027-04-18 14:00','PRIMER 2027 — Saobraćaj preusmeren.','2027-04-17 22:00',44.8205000,20.4150000),
(21,3,'Bulevar umetnosti','Novi Beograd','2027-04-18 07:00','2027-04-18 14:00','PRIMER 2027 — Privremena obustava saobraćaja.','2027-04-17 22:00',44.8142000,20.4021000),
(22,3,'Hercegovačka','Savski venac','2027-04-18 06:30','2027-04-18 14:30','PRIMER 2027 — Lokalni prilazi uz trasu zatvoreni.','2027-04-17 21:00',44.8086000,20.4498000),
(23,3,'Bulevar vojvode Mišića','Savski venac','2027-04-18 06:30','2027-04-18 15:00','PRIMER 2027 — Primer izmene saobraćaja za demonstraciju.','2027-04-17 21:00',44.7959000,20.4494000),
(24,3,'Knez Mihailova','Stari grad','2027-04-18 07:00','2027-04-18 13:00','PRIMER 2027 — Pešačka zona i prelazi uz trasu.','2027-04-17 22:00',44.8170000,20.4580000)
ON CONFLICT (id) DO UPDATE SET
    race_id = EXCLUDED.race_id, street_name = EXCLUDED.street_name,
    district = EXCLUDED.district, closed_from = EXCLUDED.closed_from,
    closed_to = EXCLUDED.closed_to, transit_note = EXCLUDED.transit_note,
    tow_deadline = EXCLUDED.tow_deadline, lat = EXCLUDED.lat, lng = EXCLUDED.lng;

INSERT INTO cheer_points
(id, user_id, race_id, title, description, category, km_mark, lat, lng)
VALUES
(1,2,1,'Bubnjevi kod Slavije','PRIMER 2027 — Okupljanje kod fontane, uz muziku i transparente.','Muzika i buka',3.5,44.8021000,20.4664000),
(2,2,1,'Porodična zona na Terazijama','PRIMER 2027 — Prostor za porodice i podršku učesnicima.','Porodična zona',2.2,44.8124000,20.4631000),
(3,1,3,'Navijanje na Brankovom mostu','PRIMER 2027 — Podrška trkačima na usponu.','Podrška na usponu',38.0,44.8148000,20.4312000),
(4,2,1,'Transparenti kod Hrama','PRIMER 2027 — Okupljanje prijatelja i porodice.','Porodična zona',5.0,44.7983000,20.4687000),
(5,2,3,'Osveženje na Savskom trgu','PRIMER 2027 — Voda i podrška uz ogradu.','Osveženje i transparenti',12.0,44.8054000,20.4538000),
(6,1,2,'Muzika na Trgu Republike','PRIMER 2027 — Navijačka zona za trku na 10 km.','Muzika i buka',1.0,44.8162000,20.4605000),
(7,2,3,'Podrška kod Beograda na vodi','PRIMER 2027 — Okupljanje duž nove deonice.','Osveženje i transparenti',8.2,44.8095000,20.4485000),
(8,2,1,'Navijači kod Ušća','PRIMER 2027 — Bodrenje uz prelaz preko reke.','Podrška na usponu',15.0,44.8221000,20.4368000),
(9,1,3,'Završna zona kod cilja','PRIMER 2027 — Podrška poslednjim kilometrima.','Porodična zona',41.0,44.8162000,20.4605000)
ON CONFLICT (id) DO UPDATE SET
    user_id = EXCLUDED.user_id, race_id = EXCLUDED.race_id,
    title = EXCLUDED.title, description = EXCLUDED.description,
    category = EXCLUDED.category, km_mark = EXCLUDED.km_mark,
    lat = EXCLUDED.lat, lng = EXCLUDED.lng;

INSERT INTO volunteer_shifts
(id, race_id, title, location, starts_at, ends_at, capacity, description)
VALUES
(1,1,'Okrepna stanica — Slavija','Slavija','2027-04-17 07:30','2027-04-17 13:00',25,'PRIMER 2027 — Podela vode i održavanje zone.'),
(2,1,'Informacije za učesnike','Trg Republike','2027-04-17 08:00','2027-04-17 14:00',12,'PRIMER 2027 — Pomoć učesnicima i posetiocima.'),
(3,2,'Usmeravanje publike','Terazije','2027-04-17 16:00','2027-04-17 20:30',10,'PRIMER 2027 — Pomoć pri prelasku označenih koridora.'),
(4,3,'Podela vode','Beograd na vodi','2027-04-18 07:00','2027-04-18 13:00',18,'PRIMER 2027 — Podela vode i osveženja.'),
(5,3,'Eko tim','Trg Republike','2027-04-18 07:30','2027-04-18 14:00',14,'PRIMER 2027 — Prikupljanje i razvrstavanje ambalaže.'),
(6,3,'Usmeravanje učesnika','Novi Beograd','2027-04-18 07:00','2027-04-18 13:00',16,'PRIMER 2027 — Informacije i usmeravanje trkača.'),
(7,3,'Pomoć na cilju','Trg Republike','2027-04-18 08:00','2027-04-18 15:00',20,'PRIMER 2027 — Podrška učesnicima na cilju.')
ON CONFLICT (id) DO UPDATE SET
    race_id = EXCLUDED.race_id, title = EXCLUDED.title,
    location = EXCLUDED.location, starts_at = EXCLUDED.starts_at,
    ends_at = EXCLUDED.ends_at, capacity = EXCLUDED.capacity,
    description = EXCLUDED.description;

INSERT INTO volunteer_applications
(id, shift_id, user_id, phone, tshirt_size, experience, motivation, consent, status)
VALUES
(1,1,2,'0641234567','M','do_1_god','PRIMER 2027 — Želim da pomognem trkačima na okrepnoj stanici.',TRUE,'pending')
ON CONFLICT (id) DO UPDATE SET
    shift_id = EXCLUDED.shift_id, user_id = EXCLUDED.user_id,
    phone = EXCLUDED.phone, tshirt_size = EXCLUDED.tshirt_size,
    experience = EXCLUDED.experience, motivation = EXCLUDED.motivation,
    consent = EXCLUDED.consent, status = EXCLUDED.status;

SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('races', 'id'), (SELECT MAX(id) FROM races));
SELECT setval(pg_get_serial_sequence('closures', 'id'), (SELECT MAX(id) FROM closures));
SELECT setval(pg_get_serial_sequence('cheer_points', 'id'), (SELECT MAX(id) FROM cheer_points));
SELECT setval(pg_get_serial_sequence('volunteer_shifts', 'id'), (SELECT MAX(id) FROM volunteer_shifts));
SELECT setval(pg_get_serial_sequence('volunteer_applications', 'id'), (SELECT MAX(id) FROM volunteer_applications));
COMMIT;
