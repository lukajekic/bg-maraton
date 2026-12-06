
-- =========================================
-- PORED TRASE - SEED DATA
-- =========================================

-- RACES
INSERT INTO races (name, distance_km, race_date, start_time)
VALUES
('Polumaraton', 21.097, '2027-04-17', '09:00'),
('Trka na 10 km', 10.000, '2027-04-17', '18:00'),
('Maraton', 42.195, '2027-04-18', '08:00')
ON CONFLICT DO NOTHING;

-- CLOSURES
INSERT INTO closures
(race_id, street_name, district, closed_from, closed_to, transit_note, tow_deadline)
VALUES
(1, 'Bulevar kralja Aleksandra', 'Vračar',
 '2027-04-17 08:00', '2027-04-17 14:00',
 'Izmenjene trase autobusa', '2027-04-17 06:00'),

(1, 'Kneza Miloša', 'Savski venac',
 '2027-04-17 07:00', '2027-04-17 15:00',
 'Saobraćaj obustavljen', '2027-04-17 05:00'),

(3, 'Nemanjina', 'Savski venac',
 '2027-04-18 06:00', '2027-04-18 15:00',
 'Preusmeren javni prevoz', '2027-04-18 04:00');

-- VOLUNTEER SHIFTS
INSERT INTO volunteer_shifts
(race_id, title, location, starts_at, ends_at, capacity, description)
VALUES
(1, 'Pomoć na okrepnoj stanici',
 'Slavija',
 '2027-04-17 08:00', '2027-04-17 13:00',
 10, 'Pomoć trkačima na okrepnoj stanici'),

(2, 'Usmeravanje trkača',
 'Trg Republike',
 '2027-04-17 16:00', '2027-04-17 20:00',
 8, 'Usmeravanje učesnika trke'),

(3, 'Podela vode',
 'Beograd na vodi',
 '2027-04-18 07:00', '2027-04-18 13:00',
 15, 'Podela vode i osveženja');

