-- PostgreSQL šema baze podataka za projekat "Pored trase" (Sekcija 8)

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE races (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  distance_km NUMERIC(6,3) NOT NULL,
  race_date DATE NOT NULL,
  start_time TIME NOT NULL
);

CREATE TABLE closures (
  id SERIAL PRIMARY KEY,
  race_id INTEGER REFERENCES races(id) ON DELETE CASCADE,
  street_name VARCHAR(200) NOT NULL,
  district VARCHAR(100) NOT NULL,
  closed_from VARCHAR(10) NOT NULL,
  closed_to VARCHAR(10) NOT NULL,
  transit_note TEXT NOT NULL,
  tow_deadline VARCHAR(150) NOT NULL,
  lat NUMERIC(9,6),
  lng NUMERIC(9,6)
);

CREATE TABLE cheer_points (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  race_id INTEGER REFERENCES races(id) ON DELETE CASCADE,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(60) NOT NULL,
  km_mark NUMERIC(5,2) NOT NULL,
  lat NUMERIC(9,6) NOT NULL,
  lng NUMERIC(9,6) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cheer_rsvps (
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  cheer_point_id INTEGER REFERENCES cheer_points(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, cheer_point_id)
);

CREATE TABLE volunteer_shifts (
  id SERIAL PRIMARY KEY,
  race_id INTEGER REFERENCES races(id) ON DELETE CASCADE,
  title VARCHAR(150) NOT NULL,
  location VARCHAR(150) NOT NULL,
  starts_at VARCHAR(50) NOT NULL,
  ends_at VARCHAR(50) NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  description TEXT
);

CREATE TABLE volunteer_applications (
  id SERIAL PRIMARY KEY,
  shift_id INTEGER REFERENCES volunteer_shifts(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  tshirt_size VARCHAR(10) NOT NULL,
  experience VARCHAR(30) NOT NULL,
  motivation VARCHAR(300) NOT NULL,
  consent BOOLEAN NOT NULL DEFAULT TRUE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP DEFAULT NOW()
);
