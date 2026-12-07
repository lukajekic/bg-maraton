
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
