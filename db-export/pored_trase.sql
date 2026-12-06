--
-- PostgreSQL database dump
--

\restrict x9vdadfpvhjS3BOT2mB8Z7l8hi9vIoFQuNplOMqDcuo9d8nauHnkzDdx1sEgpY0

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: cheer_points; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cheer_points (
    id integer NOT NULL,
    user_id integer,
    race_id integer,
    title character varying(150) NOT NULL,
    description text,
    category character varying(100),
    km_mark numeric(6,3),
    lat numeric(10,7) NOT NULL,
    lng numeric(10,7) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.cheer_points OWNER TO postgres;

--
-- Name: cheer_points_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cheer_points_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cheer_points_id_seq OWNER TO postgres;

--
-- Name: cheer_points_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cheer_points_id_seq OWNED BY public.cheer_points.id;


--
-- Name: cheer_rsvps; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cheer_rsvps (
    user_id integer NOT NULL,
    cheer_point_id integer NOT NULL
);


ALTER TABLE public.cheer_rsvps OWNER TO postgres;

--
-- Name: closures; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.closures (
    id integer NOT NULL,
    race_id integer,
    street_name character varying(255) NOT NULL,
    district character varying(100),
    closed_from timestamp without time zone NOT NULL,
    closed_to timestamp without time zone NOT NULL,
    transit_note text,
    tow_deadline timestamp without time zone,
    geojson jsonb
);


ALTER TABLE public.closures OWNER TO postgres;

--
-- Name: closures_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.closures_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.closures_id_seq OWNER TO postgres;

--
-- Name: closures_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.closures_id_seq OWNED BY public.closures.id;


--
-- Name: eco_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.eco_logs (
    id integer NOT NULL,
    user_id integer,
    race_id integer,
    kg numeric(8,2) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT eco_logs_kg_check CHECK ((kg >= (0)::numeric))
);


ALTER TABLE public.eco_logs OWNER TO postgres;

--
-- Name: eco_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.eco_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.eco_logs_id_seq OWNER TO postgres;

--
-- Name: eco_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.eco_logs_id_seq OWNED BY public.eco_logs.id;


--
-- Name: races; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.races (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    distance_km numeric(6,3) NOT NULL,
    race_date date NOT NULL,
    start_time time without time zone NOT NULL
);


ALTER TABLE public.races OWNER TO postgres;

--
-- Name: races_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.races_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.races_id_seq OWNER TO postgres;

--
-- Name: races_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.races_id_seq OWNED BY public.races.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash text NOT NULL,
    role character varying(20) DEFAULT 'user'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['user'::character varying, 'admin'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: volunteer_applications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.volunteer_applications (
    id integer NOT NULL,
    shift_id integer,
    user_id integer,
    phone character varying(30) NOT NULL,
    tshirt_size character varying(10),
    experience character varying(500),
    motivation text,
    consent boolean DEFAULT false NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT volunteer_applications_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying])::text[])))
);


ALTER TABLE public.volunteer_applications OWNER TO postgres;

--
-- Name: volunteer_applications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.volunteer_applications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.volunteer_applications_id_seq OWNER TO postgres;

--
-- Name: volunteer_applications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.volunteer_applications_id_seq OWNED BY public.volunteer_applications.id;


--
-- Name: volunteer_shifts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.volunteer_shifts (
    id integer NOT NULL,
    race_id integer,
    title character varying(150) NOT NULL,
    location character varying(255) NOT NULL,
    starts_at timestamp without time zone NOT NULL,
    ends_at timestamp without time zone NOT NULL,
    capacity integer NOT NULL,
    description text,
    CONSTRAINT volunteer_shifts_capacity_check CHECK ((capacity >= 0))
);


ALTER TABLE public.volunteer_shifts OWNER TO postgres;

--
-- Name: volunteer_shifts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.volunteer_shifts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.volunteer_shifts_id_seq OWNER TO postgres;

--
-- Name: volunteer_shifts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.volunteer_shifts_id_seq OWNED BY public.volunteer_shifts.id;


--
-- Name: cheer_points id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cheer_points ALTER COLUMN id SET DEFAULT nextval('public.cheer_points_id_seq'::regclass);


--
-- Name: closures id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.closures ALTER COLUMN id SET DEFAULT nextval('public.closures_id_seq'::regclass);


--
-- Name: eco_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.eco_logs ALTER COLUMN id SET DEFAULT nextval('public.eco_logs_id_seq'::regclass);


--
-- Name: races id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.races ALTER COLUMN id SET DEFAULT nextval('public.races_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: volunteer_applications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.volunteer_applications ALTER COLUMN id SET DEFAULT nextval('public.volunteer_applications_id_seq'::regclass);


--
-- Name: volunteer_shifts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.volunteer_shifts ALTER COLUMN id SET DEFAULT nextval('public.volunteer_shifts_id_seq'::regclass);


--
-- Data for Name: cheer_points; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cheer_points (id, user_id, race_id, title, description, category, km_mark, lat, lng, created_at) FROM stdin;
5	1	3	Navijanje na Slaviji	DEMO PODATAK — istorijski primer za 2026. Podrška trkačima	music	5.000	44.8025000	20.4651000	2026-12-06 11:20:35.609906
6	1	3	Navijanje kod Hrama	DEMO PODATAK — istorijski primer za 2026. Muzika i podrška	music	10.000	44.7983000	20.4687000	2026-12-06 11:20:35.609906
7	1	4	Navijanje na Terazijama	DEMO PODATAK — istorijski primer za 2026. Podrška učesnicima	cheering	3.000	44.8125000	20.4612000	2026-12-06 11:20:35.609906
8	1	3	Muzički punkt kod Hrama	DEMO PODATAK — istorijski primer za 2026. Muzika i podrška učesnicima.	music	10.000	44.7980000	20.4687000	2026-12-06 15:33:31.729423
9	1	3	Navijanje kod Slavije	DEMO PODATAK — istorijski primer za 2026. Mesto za podršku trkačima u blizini kružnog toka.	cheering	5.000	44.8028000	20.4651000	2026-12-06 15:33:31.729423
10	1	4	Podrška kod Terazija	DEMO PODATAK — istorijski primer za 2026. Navijači bodre učesnike trke.	cheering	4.000	44.8125000	20.4612000	2026-12-06 15:33:31.729423
11	1	4	Navijanje na Trgu Republike	DEMO PODATAK — istorijski primer za 2026. Centralno mesto za okupljanje navijača.	cheering	2.000	44.8167000	20.4609000	2026-12-06 15:33:31.729423
12	1	5	Muzički punkt na Novom Beogradu	DEMO PODATAK — istorijski primer za 2026. Muzika i navijanje duž trase.	music	25.000	44.8150000	20.4300000	2026-12-06 15:33:31.729423
\.


--
-- Data for Name: cheer_rsvps; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cheer_rsvps (user_id, cheer_point_id) FROM stdin;
\.


--
-- Data for Name: closures; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.closures (id, race_id, street_name, district, closed_from, closed_to, transit_note, tow_deadline, geojson) FROM stdin;
3	3	Bulevar kralja Aleksandra	Vračar	2026-04-18 08:00:00	2026-04-18 14:00:00	DEMO PODATAK — istorijski primer za 2026. Izmenjene trase autobusa	2026-04-18 06:00:00	\N
4	3	Kneza Miloša	Savski venac	2026-04-18 07:00:00	2026-04-18 15:00:00	DEMO PODATAK — istorijski primer za 2026. Saobraćaj obustavljen	2026-04-18 05:00:00	\N
5	5	Nemanjina	Savski venac	2026-04-19 06:00:00	2026-04-19 15:00:00	DEMO PODATAK — istorijski primer za 2026. Preusmeren javni prevoz	2026-04-19 04:00:00	\N
6	3	Kralja Milana	Vračar	2026-04-18 08:00:00	2026-04-18 13:00:00	DEMO PODATAK — istorijski primer za 2026. Izmena javnog prevoza	2026-04-18 06:00:00	\N
7	3	Resavska	Vračar	2026-04-18 08:00:00	2026-04-18 14:00:00	DEMO PODATAK — istorijski primer za 2026. Ulica zatvorena za saobraćaj	2026-04-18 06:00:00	\N
8	4	Terazije	Stari grad	2026-04-18 16:00:00	2026-04-18 20:00:00	DEMO PODATAK — istorijski primer za 2026. Preusmeravanje autobusa	2026-04-18 14:00:00	\N
9	4	Kolarčeva	Stari grad	2026-04-18 16:00:00	2026-04-18 20:00:00	DEMO PODATAK — istorijski primer za 2026. Izmena saobraćaja	2026-04-18 14:00:00	\N
10	5	Nemanjina	Savski venac	2026-04-19 06:00:00	2026-04-19 15:00:00	DEMO PODATAK — istorijski primer za 2026. Zatvaranje ulice	2026-04-19 04:00:00	\N
11	3	Makenzijeva	Vračar	2026-04-18 07:00:00	2026-04-18 14:00:00	DEMO PODATAK — istorijski primer za 2026. Preusmeren javni prevoz	2026-04-18 05:00:00	\N
12	3	Beogradska	Vračar	2026-04-18 07:00:00	2026-04-18 14:00:00	DEMO PODATAK — istorijski primer za 2026. Obustavljen saobraćaj	2026-04-18 05:00:00	\N
13	3	Bulevar oslobođenja	Vračar	2026-04-18 07:00:00	2026-04-18 14:00:00	DEMO PODATAK — istorijski primer za 2026. Izmenjene trase javnog prevoza	2026-04-18 05:00:00	\N
14	4	Vasina	Stari grad	2026-04-18 16:00:00	2026-04-18 21:00:00	DEMO PODATAK — istorijski primer za 2026. Preusmeren javni prevoz	2026-04-18 14:00:00	\N
15	4	Knez Mihailova	Stari grad	2026-04-18 16:00:00	2026-04-18 21:00:00	DEMO PODATAK — istorijski primer za 2026. Zona ograničenog saobraćaja	2026-04-18 14:00:00	\N
16	4	Francuska	Stari grad	2026-04-18 16:00:00	2026-04-18 21:00:00	DEMO PODATAK — istorijski primer za 2026. Saobraćaj obustavljen	2026-04-18 14:00:00	\N
17	4	Makedonska	Stari grad	2026-04-18 16:00:00	2026-04-18 21:00:00	DEMO PODATAK — istorijski primer za 2026. Izmenjene trase autobusa	2026-04-18 14:00:00	\N
18	5	Zemunski put	Savski venac	2026-04-19 06:00:00	2026-04-19 15:00:00	DEMO PODATAK — istorijski primer za 2026. Preusmeren javni prevoz	2026-04-19 04:00:00	\N
19	5	Brankova	Savski venac	2026-04-19 06:00:00	2026-04-19 15:00:00	DEMO PODATAK — istorijski primer za 2026. Saobraćaj obustavljen	2026-04-19 04:00:00	\N
20	5	Bulevar Nikole Tesle	Novi Beograd	2026-04-19 06:00:00	2026-04-19 15:00:00	DEMO PODATAK — istorijski primer za 2026. Izmenjene trase autobusa	2026-04-19 04:00:00	\N
21	5	Savska	Savski venac	2026-04-19 06:00:00	2026-04-19 15:00:00	DEMO PODATAK — istorijski primer za 2026. Primer izmene saobraćaja za potrebe demonstracije	2026-04-19 04:00:00	\N
22	5	Bulevar vojvode Mišića	Savski venac	2026-04-19 06:00:00	2026-04-19 15:00:00	DEMO PODATAK — istorijski primer za 2026. Primer izmene saobraćaja za potrebe demonstracije	2026-04-19 04:00:00	\N
\.


--
-- Data for Name: eco_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.eco_logs (id, user_id, race_id, kg, created_at) FROM stdin;
\.


--
-- Data for Name: races; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.races (id, name, distance_km, race_date, start_time) FROM stdin;
3	Polumaraton	21.097	2026-04-18	09:00:00
4	Trka na 10 km	10.000	2026-04-18	18:00:00
5	Maraton	42.195	2026-04-19	08:00:00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, name, email, password_hash, role, created_at) FROM stdin;
1	Test Korisnik	test@example.com	$2b$10$V/3lLGEo8CvKwysC3g1Gye9UbhE6GZEyJzbOmqa/ZV2NPOwt5uYie	user	2026-12-05 11:15:15.867639
2	Test Korisnik	test.volonter2@example.com	$2b$10$a9n.LRDYSV6ZVjE97KBGmefj2ut9pyY3jNyeOHfeVmnEHDPCxrWXi	admin	2026-12-05 15:56:34.194947
\.


--
-- Data for Name: volunteer_applications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.volunteer_applications (id, shift_id, user_id, phone, tshirt_size, experience, motivation, consent, status, created_at) FROM stdin;
\.


--
-- Data for Name: volunteer_shifts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.volunteer_shifts (id, race_id, title, location, starts_at, ends_at, capacity, description) FROM stdin;
5	3	Pomoć na startu	Slavija	2026-04-18 07:00:00	2026-04-18 11:00:00	20	DEMO PODATAK — istorijski primer za 2026. Pomoć organizatorima
6	3	Informacije za trkače	Trg Republike	2026-04-18 08:00:00	2026-04-18 14:00:00	10	DEMO PODATAK — istorijski primer za 2026. Davanje informacija
7	4	Usmeravanje učesnika	Terazije	2026-04-18 16:00:00	2026-04-18 20:00:00	12	DEMO PODATAK — istorijski primer za 2026. Usmeravanje trkača
8	3	Podela vode	Slavija	2026-04-18 08:00:00	2026-04-18 13:00:00	12	DEMO PODATAK — istorijski primer za 2026. Podela vode i osveženja polumaratoncima.
9	4	Informacije za učesnike	Trg Republike	2026-04-18 16:00:00	2026-04-18 20:00:00	10	DEMO PODATAK — istorijski primer za 2026. Pružanje informacija i pomoć učesnicima trke na 10 km.
10	5	Usmeravanje učesnika	Novi Beograd	2026-04-19 07:00:00	2026-04-19 13:00:00	15	DEMO PODATAK — istorijski primer za 2026. Usmeravanje maratonaca i pomoć na trasi.
\.


--
-- Name: cheer_points_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cheer_points_id_seq', 12, true);


--
-- Name: closures_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.closures_id_seq', 22, true);


--
-- Name: eco_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.eco_logs_id_seq', 1, false);


--
-- Name: races_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.races_id_seq', 5, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 6, true);


--
-- Name: volunteer_applications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.volunteer_applications_id_seq', 3, true);


--
-- Name: volunteer_shifts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.volunteer_shifts_id_seq', 10, true);


--
-- Name: cheer_points cheer_points_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cheer_points
    ADD CONSTRAINT cheer_points_pkey PRIMARY KEY (id);


--
-- Name: cheer_rsvps cheer_rsvps_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cheer_rsvps
    ADD CONSTRAINT cheer_rsvps_pkey PRIMARY KEY (user_id, cheer_point_id);


--
-- Name: closures closures_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.closures
    ADD CONSTRAINT closures_pkey PRIMARY KEY (id);


--
-- Name: eco_logs eco_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.eco_logs
    ADD CONSTRAINT eco_logs_pkey PRIMARY KEY (id);


--
-- Name: races races_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.races
    ADD CONSTRAINT races_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: volunteer_applications volunteer_applications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.volunteer_applications
    ADD CONSTRAINT volunteer_applications_pkey PRIMARY KEY (id);


--
-- Name: volunteer_applications volunteer_applications_shift_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.volunteer_applications
    ADD CONSTRAINT volunteer_applications_shift_id_user_id_key UNIQUE (shift_id, user_id);


--
-- Name: volunteer_shifts volunteer_shifts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.volunteer_shifts
    ADD CONSTRAINT volunteer_shifts_pkey PRIMARY KEY (id);


--
-- Name: idx_applications_shift; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_applications_shift ON public.volunteer_applications USING btree (shift_id);


--
-- Name: idx_applications_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_applications_user ON public.volunteer_applications USING btree (user_id);


--
-- Name: idx_cheer_points_race; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_cheer_points_race ON public.cheer_points USING btree (race_id);


--
-- Name: idx_closures_race; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_closures_race ON public.closures USING btree (race_id);


--
-- Name: idx_closures_street; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_closures_street ON public.closures USING btree (street_name);


--
-- Name: idx_shifts_race; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_shifts_race ON public.volunteer_shifts USING btree (race_id);


--
-- Name: cheer_points cheer_points_race_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cheer_points
    ADD CONSTRAINT cheer_points_race_id_fkey FOREIGN KEY (race_id) REFERENCES public.races(id) ON DELETE CASCADE;


--
-- Name: cheer_points cheer_points_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cheer_points
    ADD CONSTRAINT cheer_points_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: cheer_rsvps cheer_rsvps_cheer_point_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cheer_rsvps
    ADD CONSTRAINT cheer_rsvps_cheer_point_id_fkey FOREIGN KEY (cheer_point_id) REFERENCES public.cheer_points(id) ON DELETE CASCADE;


--
-- Name: cheer_rsvps cheer_rsvps_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cheer_rsvps
    ADD CONSTRAINT cheer_rsvps_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: closures closures_race_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.closures
    ADD CONSTRAINT closures_race_id_fkey FOREIGN KEY (race_id) REFERENCES public.races(id) ON DELETE CASCADE;


--
-- Name: eco_logs eco_logs_race_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.eco_logs
    ADD CONSTRAINT eco_logs_race_id_fkey FOREIGN KEY (race_id) REFERENCES public.races(id) ON DELETE CASCADE;


--
-- Name: eco_logs eco_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.eco_logs
    ADD CONSTRAINT eco_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: volunteer_applications volunteer_applications_shift_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.volunteer_applications
    ADD CONSTRAINT volunteer_applications_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES public.volunteer_shifts(id) ON DELETE CASCADE;


--
-- Name: volunteer_applications volunteer_applications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.volunteer_applications
    ADD CONSTRAINT volunteer_applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: volunteer_shifts volunteer_shifts_race_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.volunteer_shifts
    ADD CONSTRAINT volunteer_shifts_race_id_fkey FOREIGN KEY (race_id) REFERENCES public.races(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict x9vdadfpvhjS3BOT2mB8Z7l8hi9vIoFQuNplOMqDcuo9d8nauHnkzDdx1sEgpY0

