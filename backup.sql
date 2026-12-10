--
-- PostgreSQL database dump
--

\restrict ASixmXXB6e8RfHmT65WeveYZjORit283XngvHfXf8y9oUj64LiVWObhThuXGyLo

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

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

--
-- Name: booking_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.booking_status AS ENUM (
    'pending',
    'confirmed',
    'cancelled',
    'completed'
);


ALTER TYPE public.booking_status OWNER TO postgres;

--
-- Name: listing_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.listing_type AS ENUM (
    'accommodation',
    'activity',
    'conference_venue'
);


ALTER TYPE public.listing_type OWNER TO postgres;

--
-- Name: pricing_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.pricing_type AS ENUM (
    'per_night',
    'per_person',
    'per_hour',
    'per_day'
);


ALTER TYPE public.pricing_type OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: accommodation_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.accommodation_details (
    listing_id integer NOT NULL,
    max_guests integer NOT NULL,
    bedrooms integer NOT NULL,
    beds integer NOT NULL,
    bathrooms integer NOT NULL,
    has_solar_backup boolean DEFAULT false,
    has_secure_parking boolean DEFAULT false
);


ALTER TABLE public.accommodation_details OWNER TO postgres;

--
-- Name: activity_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_details (
    listing_id integer NOT NULL,
    duration_minutes integer NOT NULL,
    max_group_size integer NOT NULL,
    meeting_point text NOT NULL,
    includes_food boolean DEFAULT false,
    requires_fitness_level character varying(50) DEFAULT 'Easy'::character varying
);


ALTER TABLE public.activity_details OWNER TO postgres;

--
-- Name: admin_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_settings (
    id integer NOT NULL,
    key character varying(100) NOT NULL,
    value text NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.admin_settings OWNER TO postgres;

--
-- Name: admin_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admin_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admin_settings_id_seq OWNER TO postgres;

--
-- Name: admin_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admin_settings_id_seq OWNED BY public.admin_settings.id;


--
-- Name: beds; Type: TABLE; Schema: public; Owner: alexandersekabe
--

CREATE TABLE public.beds (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    type character varying(50) NOT NULL,
    available boolean DEFAULT true
);


ALTER TABLE public.beds OWNER TO alexandersekabe;

--
-- Name: beds_id_seq; Type: SEQUENCE; Schema: public; Owner: alexandersekabe
--

CREATE SEQUENCE public.beds_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.beds_id_seq OWNER TO alexandersekabe;

--
-- Name: beds_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: alexandersekabe
--

ALTER SEQUENCE public.beds_id_seq OWNED BY public.beds.id;


--
-- Name: bookings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bookings (
    id integer NOT NULL,
    listing_id integer,
    guest_id integer,
    start_time timestamp with time zone NOT NULL,
    end_time timestamp with time zone NOT NULL,
    total_guests integer DEFAULT 1 NOT NULL,
    total_price numeric(10,2) NOT NULL,
    status public.booking_status DEFAULT 'pending'::public.booking_status,
    payment_reference character varying(100),
    paid_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.bookings OWNER TO postgres;

--
-- Name: bookings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bookings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bookings_id_seq OWNER TO postgres;

--
-- Name: bookings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bookings_id_seq OWNED BY public.bookings.id;


--
-- Name: countries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.countries (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    country_code character varying(5) NOT NULL
);


ALTER TABLE public.countries OWNER TO postgres;

--
-- Name: countries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.countries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.countries_id_seq OWNER TO postgres;

--
-- Name: countries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.countries_id_seq OWNED BY public.countries.id;


--
-- Name: listing_reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.listing_reviews (
    id integer NOT NULL,
    listing_id integer NOT NULL,
    user_id integer NOT NULL,
    rating smallint NOT NULL,
    comment text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT listing_reviews_comment_check CHECK (((char_length(comment) >= 5) AND (char_length(comment) <= 1000))),
    CONSTRAINT listing_reviews_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


ALTER TABLE public.listing_reviews OWNER TO postgres;

--
-- Name: listing_reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.listing_reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.listing_reviews_id_seq OWNER TO postgres;

--
-- Name: listing_reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.listing_reviews_id_seq OWNED BY public.listing_reviews.id;


--
-- Name: listing_subscriptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.listing_subscriptions (
    id integer NOT NULL,
    listing_id integer NOT NULL,
    host_id integer NOT NULL,
    monthly_rate numeric DEFAULT 200.00 NOT NULL,
    discount_percent integer DEFAULT 0,
    discount_until timestamp with time zone,
    active boolean DEFAULT true,
    next_billing_date timestamp with time zone DEFAULT (now() + '30 days'::interval) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.listing_subscriptions OWNER TO postgres;

--
-- Name: listing_subscriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.listing_subscriptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.listing_subscriptions_id_seq OWNER TO postgres;

--
-- Name: listing_subscriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.listing_subscriptions_id_seq OWNED BY public.listing_subscriptions.id;


--
-- Name: listings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.listings (
    id integer NOT NULL,
    host_id integer,
    title character varying(150) NOT NULL,
    description text NOT NULL,
    type public.listing_type NOT NULL,
    street_address text,
    landmark_directions text,
    latitude numeric(9,6) NOT NULL,
    longitude numeric(9,6) NOT NULL,
    base_price numeric(10,2) NOT NULL,
    price_model public.pricing_type NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    town_id integer
);


ALTER TABLE public.listings OWNER TO postgres;

--
-- Name: listings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.listings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.listings_id_seq OWNER TO postgres;

--
-- Name: listings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.listings_id_seq OWNED BY public.listings.id;


--
-- Name: provinces; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.provinces (
    id integer NOT NULL,
    country_id integer,
    name character varying(100) NOT NULL
);


ALTER TABLE public.provinces OWNER TO postgres;

--
-- Name: provinces_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.provinces_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.provinces_id_seq OWNER TO postgres;

--
-- Name: provinces_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.provinces_id_seq OWNED BY public.provinces.id;


--
-- Name: towns; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.towns (
    id integer NOT NULL,
    province_id integer,
    name character varying(100) NOT NULL,
    postal_code character varying(10)
);


ALTER TABLE public.towns OWNER TO postgres;

--
-- Name: towns_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.towns_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.towns_id_seq OWNER TO postgres;

--
-- Name: towns_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.towns_id_seq OWNED BY public.towns.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    full_name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    phone_number character varying(20),
    is_host boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    password_hash text,
    role character varying(20) DEFAULT 'traveller'::character varying NOT NULL,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['traveller'::character varying, 'host'::character varying, 'admin'::character varying])::text[])))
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
-- Name: venue_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.venue_details (
    listing_id integer NOT NULL,
    seating_capacity integer NOT NULL,
    has_projector boolean DEFAULT false,
    has_sound_system boolean DEFAULT false,
    has_catering_available boolean DEFAULT false,
    has_generator_or_inverter boolean DEFAULT false
);


ALTER TABLE public.venue_details OWNER TO postgres;

--
-- Name: admin_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_settings ALTER COLUMN id SET DEFAULT nextval('public.admin_settings_id_seq'::regclass);


--
-- Name: beds id; Type: DEFAULT; Schema: public; Owner: alexandersekabe
--

ALTER TABLE ONLY public.beds ALTER COLUMN id SET DEFAULT nextval('public.beds_id_seq'::regclass);


--
-- Name: bookings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings ALTER COLUMN id SET DEFAULT nextval('public.bookings_id_seq'::regclass);


--
-- Name: countries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.countries ALTER COLUMN id SET DEFAULT nextval('public.countries_id_seq'::regclass);


--
-- Name: listing_reviews id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listing_reviews ALTER COLUMN id SET DEFAULT nextval('public.listing_reviews_id_seq'::regclass);


--
-- Name: listing_subscriptions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listing_subscriptions ALTER COLUMN id SET DEFAULT nextval('public.listing_subscriptions_id_seq'::regclass);


--
-- Name: listings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listings ALTER COLUMN id SET DEFAULT nextval('public.listings_id_seq'::regclass);


--
-- Name: provinces id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.provinces ALTER COLUMN id SET DEFAULT nextval('public.provinces_id_seq'::regclass);


--
-- Name: towns id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.towns ALTER COLUMN id SET DEFAULT nextval('public.towns_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: accommodation_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.accommodation_details (listing_id, max_guests, bedrooms, beds, bathrooms, has_solar_backup, has_secure_parking) FROM stdin;
2	3	1	2	1	t	t
5	3	1	2	1	t	t
8	5	2	3	1	t	t
11	6	3	4	2	t	t
14	4	2	3	1	f	t
17	2	1	2	1	t	t
20	2	1	1	1	t	t
23	5	2	3	2	t	t
26	8	3	5	3	t	t
29	5	2	3	1	t	t
32	10	4	6	3	t	t
35	10	4	8	3	t	t
38	3	1	2	1	t	t
41	7	3	5	2	f	t
44	6	2	4	2	t	t
47	5	2	3	1	t	t
50	4	1	3	1	f	t
53	4	2	3	1	t	t
56	4	2	3	1	t	t
59	5	2	3	2	t	t
62	8	3	6	3	t	t
65	5	2	3	2	t	t
68	7	3	5	2	t	t
71	2	1	1	1	t	t
74	5	2	3	2	t	t
77	6	3	5	2	t	t
80	5	2	3	1	t	t
83	4	2	2	1	t	t
84	6	3	4	2	t	t
85	8	4	6	3	t	t
86	12	5	8	4	t	t
87	6	3	4	2	t	t
89	2	1	2	1	t	t
\.


--
-- Data for Name: activity_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.activity_details (listing_id, duration_minutes, max_group_size, meeting_point, includes_food, requires_fitness_level) FROM stdin;
3	180	10	Leach Park main gate	f	Easy
7	270	12	Apartheid Museum main entrance	t	Easy
10	180	15	Voortrekker Monument car park	f	Easy
13	210	10	Vilakazi Street bicycle hub	t	Moderate
16	120	20	Mine tour office	f	Easy
19	300	10	Lower Cable Station car park	t	Challenging
22	300	8	Stellenbosch Visitor Centre	t	Easy
25	360	30	Franschhoek railway station	f	Easy
28	150	14	Garden of Eden car park	f	Easy
31	210	12	Victoria Street Market gate	t	Easy
34	600	8	Sani Pass Lodge forecourt	t	Easy
37	120	10	Willard Beach life-saver hut	f	Easy
40	90	20	Botanical Garden main gate	f	Easy
43	480	10	Graskop Visitor Centre	t	Easy
46	300	8	Phabeni Gate pick-up	t	Easy
49	540	8	Hotel pick-up in Gqeberha	t	Easy
52	180	12	Coffee Bay Backpackers	f	Moderate
55	150	10	Camdeboo Park entrance	f	Easy
58	120	25	Museum entrance	f	Easy
61	300	12	Golden Gate main gate	t	Moderate
64	210	10	Parys canoe launch	t	Easy
67	120	15	Game Reserve gate	f	Easy
70	240	8	Manyane Gate	t	Moderate
73	90	20	Church Street bandstand	f	Easy
76	120	20	Mafikeng Museum	f	Easy
79	120	25	Big Hole ticket office	f	Easy
82	150	12	Public jetty	t	Easy
88	120	10		f	Easy
\.


--
-- Data for Name: admin_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_settings (id, key, value, updated_at) FROM stdin;
1	monthly_rate	200.00	2026-12-07 10:06:38.452638+00
2	early_bird_discount	90	2026-12-07 10:06:38.452638+00
3	early_bird_until	2027-12-31	2026-12-07 10:12:46.202885+00
\.


--
-- Data for Name: beds; Type: TABLE DATA; Schema: public; Owner: alexandersekabe
--

COPY public.beds (id, name, type, available) FROM stdin;
1	King Luxury Bed	Premium Deluxe	t
2	Queen Comfort Bed	Standard	t
3	Single Single Bed	Budget	f
\.


--
-- Data for Name: bookings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bookings (id, listing_id, guest_id, start_time, end_time, total_guests, total_price, status, payment_reference, paid_at, created_at) FROM stdin;
\.


--
-- Data for Name: countries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.countries (id, name, country_code) FROM stdin;
1	South Africa	ZA
\.


--
-- Data for Name: listing_reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.listing_reviews (id, listing_id, user_id, rating, comment, created_at, updated_at) FROM stdin;
1	62	4	3	Not bad	2026-12-09 07:08:38.928184+00	2026-12-09 07:08:38.928184+00
\.


--
-- Data for Name: listing_subscriptions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.listing_subscriptions (id, listing_id, host_id, monthly_rate, discount_percent, discount_until, active, next_billing_date, created_at, updated_at) FROM stdin;
1	83	5	200	0	\N	t	2027-01-06 10:10:39.112683+00	2026-12-07 10:10:39.112683+00	2026-12-07 10:10:39.112683+00
2	84	5	200	0	\N	t	2027-01-06 10:10:54.505309+00	2026-12-07 10:10:54.505309+00	2026-12-07 10:10:54.505309+00
3	85	5	200	0	\N	t	2027-01-06 10:11:36.908484+00	2026-12-07 10:11:36.908484+00	2026-12-07 10:11:36.908484+00
4	86	5	200	0	\N	t	2027-01-06 10:12:13.564602+00	2026-12-07 10:12:13.564602+00	2026-12-07 10:12:13.564602+00
5	87	5	200	90	2027-12-31 00:00:00+00	t	2027-01-06 10:13:02.149103+00	2026-12-07 10:13:02.149103+00	2026-12-07 10:13:02.149103+00
6	88	4	200	90	2027-12-31 00:00:00+00	t	2027-01-06 10:18:16.692875+00	2026-12-07 10:18:16.692875+00	2026-12-07 10:18:16.692875+00
7	89	4	200	90	2027-12-31 00:00:00+00	t	2027-01-06 10:19:20.436233+00	2026-12-07 10:19:20.436233+00	2026-12-07 10:19:20.436233+00
\.


--
-- Data for Name: listings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.listings (id, host_id, title, description, type, street_address, landmark_directions, latitude, longitude, base_price, price_model, created_at, town_id) FROM stdin;
2	1	Soweto Kopano kasi Crib	Experience authentic township hospitality with a modern touch. Close to Vilakazi street.	accommodation	\N	Corner of Kumalo road, next to the green water tower	-26.234500	27.911200	650.00	per_night	2026-09-10 00:37:12.462556+00	1
3	1	Barolong Heritage & History Walking Tour	Guided historical walk through the legendary sites of Mahikeng with a local historian.	activity	\N	Meet at the Leach Park entrance gates	-25.855000	25.645000	250.00	per_person	2026-09-10 00:37:12.462556+00	10
4	1	Maluti Mountain Workshop & Meeting Pod	A quiet, scenic multi-purpose hall equipped for team building, strategic planning, and NGO workshops.	conference_venue	\N	Main commercial strip, behind the arts and crafts square	-28.514000	28.423000	2500.00	per_day	2026-09-10 00:37:12.462556+00	16
5	1	Maboneng Loft Apartment	Light-filled industrial loft with city views, fast fibre Wi-Fi and cafes on the doorstep.	accommodation	\N	Near the Maboneng Precinct	-26.200100	28.044300	1150.00	per_night	2026-12-07 09:12:42.941763+00	19
6	1	Sandton Executive Boardroom Suite	Two boardrooms and a breakout lounge for strategy sessions, interviews and product launches.	conference_venue	\N	Close to the Gautrain station	-26.207100	28.051300	6800.00	per_day	2026-12-06 09:12:42.941763+00	19
7	1	Apartheid Museum & Constitution Hill Day Tour	Guided half-day through two of the country's most important heritage sites.	activity	\N	\N	-26.198100	28.052300	420.00	per_person	2026-12-05 09:12:42.941763+00	19
8	1	Jacaranda Garden Cottage	Quiet self-catering cottage under old jacaranda trees, five minutes from Hatfield.	accommodation	\N	Brooklyn, off Lange Street	-25.743900	28.226300	980.00	per_night	2026-12-04 09:12:42.941763+00	20
9	1	Union Buildings View Conference Centre	Tiered auditorium and four seminar rooms with full hybrid-meeting equipment.	conference_venue	\N	Opposite Meintjieskop	-25.750900	28.233300	9500.00	per_day	2026-12-03 09:12:42.941763+00	20
10	1	Voortrekker Monument & Church Square Walk	Relaxed guided walk through Pretoria's monuments, architecture and history.	activity	\N	\N	-25.741900	28.234300	280.00	per_person	2026-12-02 09:12:42.941763+00	20
11	1	Vilakazi Street Guesthouse	Warm family-run guesthouse steps from the famous Vilakazi Street restaurants.	accommodation	\N	Vilakazi Street, Orlando West	-26.263800	27.855500	780.00	per_night	2026-12-01 09:12:42.941763+00	1
12	1	Soweto Community Hall & Learning Hub	Flexible hall with projector and stage, popular for training days and community events.	conference_venue	\N	Near Orlando Stadium	-26.270800	27.862500	3200.00	per_day	2026-11-30 09:12:42.941763+00	1
13	1	Soweto Cycle & Street Food Tour	Guided bicycle route through the township stopping for local street food and live music.	activity	\N	\N	-26.261800	27.863500	360.00	per_person	2026-11-29 09:12:42.941763+00	1
14	1	Diamond Mine Village Cottage	Historic stone cottage with fireplace in Cullinan's old mining village.	accommodation	\N	Oak Avenue, near the mine	-25.673200	28.512600	890.00	per_night	2026-11-28 09:12:42.941763+00	3
15	1	Premier Mine Heritage Boardroom	Characterful boardroom for small executive retreats and team strategy days.	conference_venue	\N	Near the Cullinan Diamond Mine	-25.680200	28.519600	4200.00	per_day	2026-11-27 09:12:42.941763+00	3
16	1	Cullinan Mine Heritage Tour	Walk the historic mine precinct and hear the story of the world's largest rough diamond.	activity	\N	\N	-25.671200	28.520600	310.00	per_person	2026-11-26 09:12:42.941763+00	3
17	1	Camps Bay Sunset Studio	Compact seaside studio with ocean views, a short walk from the beach and restaurants.	accommodation	\N	Victoria Road, Camps Bay	-33.920900	18.421100	1850.00	per_night	2026-11-25 09:12:42.941763+00	23
18	1	Waterfront Harbour Conference Room	Bright waterfront venue with harbour views for conferences and product showcases.	conference_venue	\N	Near the Clock Tower precinct	-33.927900	18.428100	12500.00	per_day	2026-11-24 09:12:42.941763+00	23
19	1	Table Mountain Sunrise Hike	Guided sunrise ascent via Platteklip Gorge with a hot breakfast at the top.	activity	\N	\N	-33.918900	18.429100	520.00	per_person	2026-11-23 09:12:42.941763+00	23
20	1	Oak Street Vineyard Guest Suite	Elegant guest suite with private patio overlooking vines and the Simonsberg.	accommodation	\N	Off the R44 towards Paarl	-33.928100	18.857200	1650.00	per_night	2026-11-22 09:12:42.941763+00	24
21	1	Winelands Leadership Lodge	Retreat-style venue with boardroom, breakout garden and on-site catering team.	conference_venue	\N	Dorp Street area	-33.935100	18.864200	8800.00	per_day	2026-11-21 09:12:42.941763+00	24
22	1	Cape Winelands Tasting & Cheese Tour	Visit three estates for guided tastings paired with local cheeses and charcuterie.	activity	\N	\N	-33.926100	18.865200	650.00	per_person	2026-11-20 09:12:42.941763+00	24
23	1	Huguenot Valley Cottage	Peaceful cottage surrounded by mountains with a plunge pool and secure parking.	accommodation	\N	Just outside the village centre	-33.905400	19.115900	2200.00	per_night	2026-11-19 09:12:42.941763+00	6
24	1	Franschhoek Barrel Room Events Space	Atmospheric barrel cellar converted into a venue for workshops and dinners.	conference_venue	\N	Main Road, Franschhoek	-33.912400	19.122900	7600.00	per_day	2026-11-18 09:12:42.941763+00	6
25	1	Franschhoek Vintage Tram Day Pass	Hop-on hop-off tram and bus loop through vineyards and wine farms.	activity	\N	\N	-33.903400	19.123900	480.00	per_person	2026-11-17 09:12:42.941763+00	6
26	1	Knysna Lagoon View Villa	Spacious villa with sun deck over the lagoon and a short drive to Thesen Island.	accommodation	\N	Leisure Isle Drive	-34.031600	23.044100	2400.00	per_night	2026-11-16 09:12:42.941763+00	5
27	1	Heads Retreat Conference Hall	Open-plan hall with lagoon outlooks, ideal for retreats and large gatherings.	conference_venue	\N	Near the Knysna Heads viewpoint	-34.038600	23.051100	5400.00	per_day	2026-11-15 09:12:42.941763+00	5
28	1	Knysna Forest Canopy Walk	Gentle guided forest trail with treetop walkway and birding.	activity	\N	\N	-34.029600	23.052100	290.00	per_person	2026-11-14 09:12:42.941763+00	5
29	1	Golden Mile Beach Apartment	Fully equipped apartment a short walk from the promenade with sea breezes.	accommodation	\N	Marine Parade	-29.854700	31.018800	1100.00	per_night	2026-11-13 09:12:42.941763+00	27
30	1	Durban Beachfront Meeting Rooms	Modern conference rooms near the beachfront for corporate events and exhibitions.	conference_venue	\N	Walnut Road	-29.861700	31.025800	7900.00	per_day	2026-11-12 09:12:42.941763+00	27
31	1	Durban Curry Trail & Market Tour	Taste bunny chow, spice-market snacks and Indian-inspired street food.	activity	\N	\N	-29.852700	31.026800	450.00	per_person	2026-11-11 09:12:42.941763+00	27
32	1	Southern Drakensberg Hikers Lodge	Cosy lodge with log fires, hearty meals and trail access for hikers.	accommodation	\N	Sani Pass road	-29.783300	29.498300	1350.00	per_night	2026-11-10 09:12:42.941763+00	28
33	1	Drakensberg Mountain Retreat Hall	Remote retreat hall with mountain views and generator backup for team offsites.	conference_venue	\N	Near Himeville	-29.790300	29.505300	4600.00	per_day	2026-11-09 09:12:42.941763+00	28
34	1	Sani Pass Day Tour to Lesotho	Guided 4x4 journey up Sani Pass with a village visit and hot lunch.	activity	\N	\N	-29.781300	29.506300	950.00	per_person	2026-11-08 09:12:42.941763+00	28
35	1	Dolphin Coast Beach House	Family-friendly beach house with garden and braai area on the Dolphin Coast.	accommodation	\N	Compensation Beach road	-29.535200	31.211400	2800.00	per_night	2026-11-07 09:12:42.941763+00	29
36	1	Ballito Innovation Hub	Co-working and meeting space with hot desks, boardrooms and a training lab.	conference_venue	\N	Ballito junction area	-29.542200	31.218400	3600.00	per_day	2026-11-06 09:12:42.941763+00	29
37	1	Ballito Surf & Beach Lesson	Beginner-friendly surf lesson with qualified instructors and all equipment.	activity	\N	\N	-29.533200	31.219400	380.00	per_person	2026-11-05 09:12:42.941763+00	29
38	1	Lowveld Garden Suites	Quiet garden suites a short drive from the Lowveld botanical area.	accommodation	\N	Near Riverside	-25.471300	30.966400	950.00	per_night	2026-11-04 09:12:42.941763+00	30
39	1	Mbombela Business Centre Boardroom	Well-equipped boardrooms in the Riverside business node.	conference_venue	\N	Riverside area	-25.478300	30.973400	3900.00	per_day	2026-11-03 09:12:42.941763+00	30
40	1	Lowveld Botanical Garden Guided Walk	Early-morning guided walk through the river gorge and subtropical garden.	activity	\N	\N	-25.469300	30.974400	120.00	per_person	2026-11-02 09:12:42.941763+00	30
41	1	Panorama Rest Guesthouse	Comfortable guesthouse near God's Window with log fire evenings.	accommodation	\N	Hendriksdal Road	-24.932700	30.842600	920.00	per_night	2026-11-01 09:12:42.941763+00	31
42	1	Graskop Forest Meeting Barn	Rustic timber barn for small workshops, wellness retreats and team-building.	conference_venue	\N	Near the Big Swing	-24.939700	30.849600	2800.00	per_day	2026-10-31 09:12:42.941763+00	31
43	1	Blyde River Canyon Scenic Day Trip	Guided drive through viewpoints including Three Rondavels and Bourke's Luck Potholes.	activity	\N	\N	-24.930700	30.850600	480.00	per_person	2026-10-30 09:12:42.941763+00	31
44	1	Kruger Gate Bush Cottages	Stone-and-thatch cottages minutes from Kruger Park's Phabeni Gate.	accommodation	\N	Phabeni Gate road	-25.043900	31.125600	1750.00	per_night	2026-10-29 09:12:42.941763+00	32
45	1	Sabie River Team Retreat Venue	Riverside retreat venue with boma, breakout decks and full catering.	conference_venue	\N	Off the R536	-25.050900	31.132600	6100.00	per_day	2026-10-28 09:12:42.941763+00	32
46	1	Kruger Big Five Game Drive	Guided open-vehicle drive in the Kruger Park with an experienced ranger.	activity	\N	\N	-25.041900	31.133600	1250.00	per_person	2026-10-27 09:12:42.941763+00	32
47	1	Humewood Seafront Apartment	Bright apartment with sea views near Hobie Beach and the promenade.	accommodation	\N	Marine Drive, Humewood	-33.956800	25.599200	1050.00	per_night	2026-10-26 09:12:42.941763+00	33
48	1	Baywest Business Meeting Suites	Professional meeting suites with fibre, secure parking and onsite catering.	conference_venue	\N	Baywest precinct	-33.963800	25.606200	4800.00	per_day	2026-10-25 09:12:42.941763+00	33
49	1	Addo Elephant Park Day Safari	Full-day guided safari to see elephants, buffalo and other big game.	activity	\N	\N	-33.954800	25.607200	880.00	per_person	2026-10-24 09:12:42.941763+00	33
50	1	Hole in the Wall Beach Cabin	Simple cabin steps from the beach with ocean breezes and sunset decks.	accommodation	\N	Near the Hole in the Wall	-31.978200	29.145600	650.00	per_night	2026-12-07 09:12:42.941763+00	8
51	1	Coffee Bay Wellness Retreat Hall	Open wooden hall for yoga, wellness weekends and small training retreats.	conference_venue	\N	Beach road	-31.985200	29.152600	1900.00	per_day	2026-12-06 09:12:42.941763+00	8
52	1	Hole in the Wall Coastal Hike	Scenic guided coastal walk with village visit and optional swim.	activity	\N	\N	-31.976200	29.153600	220.00	per_person	2026-12-05 09:12:42.941763+00	8
53	1	Valley of Desolation View Cottage	Cottage with long Karoo views, thick walls and cool evenings.	accommodation	\N	Valley of Desolation road	-32.248200	24.527900	980.00	per_night	2026-12-04 09:12:42.941763+00	9
54	1	Karoo Heritage Boardroom	Intimate heritage boardroom within a restored Cape Dutch building.	conference_venue	\N	Church Street	-32.255200	24.534900	2600.00	per_day	2026-12-03 09:12:42.941763+00	9
55	1	Camdeboo National Park Sunset Drive	Guided late-afternoon drive and sundowners at the Valley of Desolation.	activity	\N	\N	-32.246200	24.535900	340.00	per_person	2026-12-02 09:12:42.941763+00	9
56	1	Qunu Heritage Lodge	Modern lodge for visitors exploring Mandela heritage sites around Qunu.	accommodation	\N	Near N2 Qunu turn-off	-31.584900	28.781400	890.00	per_night	2026-12-01 09:12:42.941763+00	7
57	1	Mthatha Civic Conference Centre	Tiered conference hall and breakout rooms with solar and generator backup.	conference_venue	\N	Sutherland Street	-31.591900	28.788400	5200.00	per_day	2026-11-30 09:12:42.941763+00	7
58	1	Nelson Mandela Museum Guided Tour	Guided tour of the Mandela museum precinct in Qunu with local storytelling.	activity	\N	\N	-31.582900	28.789400	180.00	per_person	2026-11-29 09:12:42.941763+00	7
59	1	Maluti Sandstone Cottage	Charming sandstone cottage with a fireplace beneath the Maluti mountains.	accommodation	\N	Near the village square	-28.510700	28.422600	1450.00	per_night	2026-11-28 09:12:42.941763+00	16
60	1	Golden Gate Highlands Retreat Centre	Retreat venue with large hall, breakout lounge and kitchen facilities.	conference_venue	\N	Road to Golden Gate	-28.517700	28.429600	5100.00	per_day	2026-11-27 09:12:42.941763+00	16
61	1	Golden Gate Hiking & Picnic Day	Guided scenic hike on sandstone trails followed by a packed picnic lunch.	activity	\N	\N	-28.508700	28.430600	310.00	per_person	2026-11-26 09:12:42.941763+00	16
62	1	Vaal River Guest Villa	Spacious riverside villa with a braai deck and mooring for small boats.	accommodation	\N	Riverside Drive	-26.896000	27.454500	1900.00	per_night	2026-11-25 09:12:42.941763+00	17
63	1	Parys Business Retreat Lodge	Comfortable lodge with meeting hall and breakout gardens for corporate retreats.	conference_venue	\N	Off Bree Street	-26.903000	27.461500	4200.00	per_day	2026-11-24 09:12:42.941763+00	17
64	1	Vaal River Canoe & Picnic	Relaxed canoe trip along the Vaal River with picnic lunch.	activity	\N	\N	-26.894000	27.462500	350.00	per_person	2026-11-23 09:12:42.941763+00	17
65	1	Baobab Guest Lodge	Modern lodge with shaded patio, secure parking and quick access to the N1.	accommodation	\N	Near Landdros Mare Street	-23.900500	29.465900	780.00	per_night	2026-11-22 09:12:42.941763+00	14
66	1	Polokwane Corporate Learning Centre	Training rooms and boardrooms with high-speed internet and daily catering options.	conference_venue	\N	Hospital Street precinct	-23.907500	29.472900	3400.00	per_day	2026-11-21 09:12:42.941763+00	14
67	1	Polokwane Game Reserve Guided Walk	Walk among zebra and giraffe in a reserve minutes from the city.	activity	\N	\N	-23.898500	29.473900	210.00	per_person	2026-11-20 09:12:42.941763+00	14
68	1	Magaliesberg Bush Lodge	Peaceful bush lodge near the hills with a pool and sunset deck.	accommodation	\N	Off the R104	-25.663600	27.239100	1250.00	per_night	2026-11-19 09:12:42.941763+00	12
69	1	Rustenburg Conference & Training Hub	Large hall and classrooms with solar-backed power for corporate programmes.	conference_venue	\N	Beyers Naude Drive	-25.670600	27.246100	5600.00	per_day	2026-11-18 09:12:42.941763+00	12
70	1	Pilanesberg Walking Safari	Guided bush walk in Pilanesberg Game Reserve with an experienced ranger.	activity	\N	\N	-25.661600	27.247100	520.00	per_person	2026-11-17 09:12:42.941763+00	12
71	1	Mooi River Studio Apartment	Neat studio apartments close to the university, ideal for short stays.	accommodation	\N	Near Mooi River bridge	-26.710500	27.094000	550.00	per_night	2026-11-16 09:12:42.941763+00	11
72	1	Potch Research & Innovation Suite	Seminar rooms with AV, whiteboards and Wi-Fi for workshops and conferences.	conference_venue	\N	Hartbeesfontein Road	-26.717500	27.101000	3000.00	per_day	2026-11-15 09:12:42.941763+00	11
73	1	Potchefstroom Heritage Walk	Guided heritage walk with local history stories.	activity	\N	\N	-26.708500	27.102000	90.00	per_person	2026-11-14 09:12:42.941763+00	11
74	1	Barolong Guest Villa	Quiet villa with garden, covered parking and solar lighting.	accommodation	\N	Near the Mafikeng Museum	-25.856100	25.637200	640.00	per_night	2026-11-13 09:12:42.941763+00	10
75	1	Mahikeng Cultural Conference Centre	Auditorium and break-out rooms for government and community events.	conference_venue	\N	Lucas Mangope Highway	-25.863100	25.644200	4100.00	per_day	2026-11-12 09:12:42.941763+00	10
76	1	Mafikeng Siege History Tour	Guided historical tour of key sites linked to the 1899 Siege of Mafeking.	activity	\N	\N	-25.854100	25.645200	180.00	per_person	2026-11-11 09:12:42.941763+00	10
77	1	Big Hole Heritage Guesthouse	Victorian-style guesthouse a short walk from the Big Hole.	accommodation	\N	Near the Big Hole Museum	-28.724200	24.746900	850.00	per_night	2026-11-10 09:12:42.941763+00	43
78	1	Diamond Fields Conference Centre	Conference venue with solar backup and open courtyard for functions.	conference_venue	\N	Jones Street	-28.731200	24.753900	3900.00	per_day	2026-11-09 09:12:42.941763+00	43
79	1	Big Hole & Mine Museum Tour	Guided tour of the Big Hole viewing platform and the open-air mine museum.	activity	\N	\N	-28.722200	24.754900	160.00	per_person	2026-11-08 09:12:42.941763+00	43
80	1	Orange River Riverside Chalet	Riverside chalet with a pool and shaded braai area overlooking the Orange River.	accommodation	\N	River road, Upington	-28.443800	21.253100	1050.00	per_night	2026-11-07 09:12:42.941763+00	44
81	1	Kalahari Gateway Meeting Hall	Air-conditioned meeting hall with full AV, ideal for regional workshops.	conference_venue	\N	Schroder Street	-28.450800	21.260100	3500.00	per_day	2026-11-06 09:12:42.941763+00	44
82	1	Orange River Sunset Cruise	Relaxed sunset cruise on the Orange River with drinks and snacks.	activity	\N	\N	-28.441800	21.261100	420.00	per_person	2026-11-05 09:12:42.941763+00	44
83	5	Test Cosy Beach Cottage	A beautiful beachfront cottage	accommodation	\N	Near Table Mountain	0.000000	0.000000	500.00	per_night	2026-12-07 10:10:38.968734+00	1
84	5	Test Cottage #2	Another beautiful property	accommodation	\N	Near City Center	0.000000	0.000000	600.00	per_night	2026-12-07 10:10:54.477124+00	1
85	5	Premium Beachfront Villa	Luxury beachfront property with sea views	accommodation	\N	Clifton Beach	0.000000	0.000000	1200.00	per_night	2026-12-07 10:11:36.886692+00	1
86	5	Luxury Mountain Resort	High-end mountain retreat with stunning views	accommodation	\N	Drakensberg Mountains	0.000000	0.000000	2000.00	per_night	2026-12-07 10:12:13.544276+00	1
87	5	Garden Cottage in Wine Country	Peaceful cottage surrounded by vineyards	accommodation	\N	Stellenbosch Wine Estate	0.000000	0.000000	850.00	per_night	2026-12-07 10:13:02.12472+00	1
88	4	Cookes Lake 	A year end party	activity	\N		0.000000	0.000000	2000.00	per_night	2026-12-07 10:18:16.656575+00	1
89	4	Shiela Hotel	A great escape to a village 	accommodation	\N		0.000000	0.000000	200.00	per_night	2026-12-07 10:19:20.412354+00	1
\.


--
-- Data for Name: provinces; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.provinces (id, country_id, name) FROM stdin;
1	1	Gauteng
2	1	Western Cape
4	1	KwaZulu-Natal
6	1	Mpumalanga
3	1	Eastern Cape
8	1	Free State
5	1	Limpopo
7	1	North West
9	1	Northern Cape
\.


--
-- Data for Name: towns; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.towns (id, province_id, name, postal_code) FROM stdin;
1	1	Soweto	\N
2	1	Mamelodi	\N
3	1	Cullinan	\N
4	2	Khayelitsha	\N
5	2	Knysna	\N
6	2	Franschhoek	\N
7	3	Mthatha	\N
8	3	Coffee Bay	\N
9	3	Graaff-Reinet	\N
10	7	Mahikeng	\N
11	7	Potchefstroom	\N
12	7	Rustenburg	\N
13	5	Giyani	\N
14	5	Polokwane	\N
15	5	Thohoyandou	\N
16	8	Clarens	\N
17	8	Parys	\N
18	8	Phuthaditjhaba	\N
19	1	Johannesburg	2000
20	1	Pretoria	0002
23	2	Cape Town	8001
24	2	Stellenbosch	7600
27	4	Durban	4001
28	4	Underberg	3257
29	4	Ballito	4420
30	6	Mbombela	1200
31	6	Graskop	1270
32	6	Hazyview	1242
33	3	Gqeberha	6001
43	9	Kimberley	8301
44	9	Upington	8800
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, full_name, email, phone_number, is_host, created_at, password_hash, role) FROM stdin;
1	Thabo Molefe	thabo@everywhere.co.za	+27821234567	t	2026-09-10 00:29:39.408646+00	\N	host
5	Test User	testuser@test.com	\N	f	2026-12-07 10:10:03.121559+00	$2b$12$VqxILzc7iQe4spwgN2Rus.s92SVqfKZdhOxXTK5BSlRmunpCwlpPK	traveller
4	Alexander Sekabe	alexandersekabe@gmail.com	\N	f	2026-12-07 08:57:39.342632+00	$2b$12$nBkgumvMPomi6AWz7BgCZuPe8GflH8Hqbs9uqgHt7cOKOsJ9pW.xe	admin
\.


--
-- Data for Name: venue_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.venue_details (listing_id, seating_capacity, has_projector, has_sound_system, has_catering_available, has_generator_or_inverter) FROM stdin;
4	25	t	t	t	t
6	40	t	t	t	t
9	180	t	t	t	t
12	120	t	t	t	t
15	30	t	f	t	t
18	150	t	t	t	t
21	60	t	t	t	t
24	80	t	t	t	t
27	100	t	t	t	t
30	200	t	t	t	t
33	70	t	t	t	t
36	50	t	t	f	t
39	45	t	t	t	t
42	35	t	f	t	t
45	90	t	t	t	t
48	60	t	t	t	t
51	40	f	f	t	f
54	25	t	f	t	t
57	160	t	t	t	t
60	70	t	t	t	t
63	55	t	t	t	t
66	80	t	t	t	t
69	220	t	t	t	t
72	90	t	t	t	t
75	200	t	t	t	t
78	120	t	t	t	t
81	90	t	t	t	t
\.


--
-- Name: admin_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admin_settings_id_seq', 43, true);


--
-- Name: beds_id_seq; Type: SEQUENCE SET; Schema: public; Owner: alexandersekabe
--

SELECT pg_catalog.setval('public.beds_id_seq', 3, true);


--
-- Name: bookings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bookings_id_seq', 1, false);


--
-- Name: countries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.countries_id_seq', 1, true);


--
-- Name: listing_reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.listing_reviews_id_seq', 1, true);


--
-- Name: listing_subscriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.listing_subscriptions_id_seq', 7, true);


--
-- Name: listings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.listings_id_seq', 89, true);


--
-- Name: provinces_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.provinces_id_seq', 61, true);


--
-- Name: towns_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.towns_id_seq', 70, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 5, true);


--
-- Name: accommodation_details accommodation_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accommodation_details
    ADD CONSTRAINT accommodation_details_pkey PRIMARY KEY (listing_id);


--
-- Name: activity_details activity_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_details
    ADD CONSTRAINT activity_details_pkey PRIMARY KEY (listing_id);


--
-- Name: admin_settings admin_settings_key_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_settings
    ADD CONSTRAINT admin_settings_key_key UNIQUE (key);


--
-- Name: admin_settings admin_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_settings
    ADD CONSTRAINT admin_settings_pkey PRIMARY KEY (id);


--
-- Name: beds beds_pkey; Type: CONSTRAINT; Schema: public; Owner: alexandersekabe
--

ALTER TABLE ONLY public.beds
    ADD CONSTRAINT beds_pkey PRIMARY KEY (id);


--
-- Name: bookings bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_pkey PRIMARY KEY (id);


--
-- Name: countries countries_country_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.countries
    ADD CONSTRAINT countries_country_code_key UNIQUE (country_code);


--
-- Name: countries countries_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.countries
    ADD CONSTRAINT countries_name_key UNIQUE (name);


--
-- Name: countries countries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.countries
    ADD CONSTRAINT countries_pkey PRIMARY KEY (id);


--
-- Name: listing_reviews listing_reviews_listing_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listing_reviews
    ADD CONSTRAINT listing_reviews_listing_id_user_id_key UNIQUE (listing_id, user_id);


--
-- Name: listing_reviews listing_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listing_reviews
    ADD CONSTRAINT listing_reviews_pkey PRIMARY KEY (id);


--
-- Name: listing_subscriptions listing_subscriptions_listing_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listing_subscriptions
    ADD CONSTRAINT listing_subscriptions_listing_id_key UNIQUE (listing_id);


--
-- Name: listing_subscriptions listing_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listing_subscriptions
    ADD CONSTRAINT listing_subscriptions_pkey PRIMARY KEY (id);


--
-- Name: listings listings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listings
    ADD CONSTRAINT listings_pkey PRIMARY KEY (id);


--
-- Name: provinces provinces_country_id_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.provinces
    ADD CONSTRAINT provinces_country_id_name_key UNIQUE (country_id, name);


--
-- Name: provinces provinces_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.provinces
    ADD CONSTRAINT provinces_pkey PRIMARY KEY (id);


--
-- Name: towns towns_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.towns
    ADD CONSTRAINT towns_pkey PRIMARY KEY (id);


--
-- Name: towns towns_province_id_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.towns
    ADD CONSTRAINT towns_province_id_name_key UNIQUE (province_id, name);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_phone_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_phone_number_key UNIQUE (phone_number);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: venue_details venue_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_details
    ADD CONSTRAINT venue_details_pkey PRIMARY KEY (listing_id);


--
-- Name: idx_bookings_dates; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_bookings_dates ON public.bookings USING btree (start_time, end_time);


--
-- Name: idx_listings_town_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_listings_town_id ON public.listings USING btree (town_id);


--
-- Name: idx_listings_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_listings_type ON public.listings USING btree (type);


--
-- Name: listing_reviews_listing_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX listing_reviews_listing_id_idx ON public.listing_reviews USING btree (listing_id);


--
-- Name: accommodation_details accommodation_details_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accommodation_details
    ADD CONSTRAINT accommodation_details_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id) ON DELETE CASCADE;


--
-- Name: activity_details activity_details_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_details
    ADD CONSTRAINT activity_details_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id) ON DELETE CASCADE;


--
-- Name: bookings bookings_guest_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_guest_id_fkey FOREIGN KEY (guest_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: bookings bookings_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id) ON DELETE RESTRICT;


--
-- Name: listing_reviews listing_reviews_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listing_reviews
    ADD CONSTRAINT listing_reviews_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id) ON DELETE CASCADE;


--
-- Name: listing_reviews listing_reviews_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listing_reviews
    ADD CONSTRAINT listing_reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: listing_subscriptions listing_subscriptions_host_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listing_subscriptions
    ADD CONSTRAINT listing_subscriptions_host_id_fkey FOREIGN KEY (host_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: listing_subscriptions listing_subscriptions_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listing_subscriptions
    ADD CONSTRAINT listing_subscriptions_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id) ON DELETE CASCADE;


--
-- Name: listings listings_host_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listings
    ADD CONSTRAINT listings_host_id_fkey FOREIGN KEY (host_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: listings listings_town_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.listings
    ADD CONSTRAINT listings_town_id_fkey FOREIGN KEY (town_id) REFERENCES public.towns(id) ON DELETE RESTRICT;


--
-- Name: provinces provinces_country_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.provinces
    ADD CONSTRAINT provinces_country_id_fkey FOREIGN KEY (country_id) REFERENCES public.countries(id) ON DELETE CASCADE;


--
-- Name: towns towns_province_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.towns
    ADD CONSTRAINT towns_province_id_fkey FOREIGN KEY (province_id) REFERENCES public.provinces(id) ON DELETE CASCADE;


--
-- Name: venue_details venue_details_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venue_details
    ADD CONSTRAINT venue_details_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id) ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT ALL ON SCHEMA public TO alexandersekabe;


--
-- PostgreSQL database dump complete
--

\unrestrict ASixmXXB6e8RfHmT65WeveYZjORit283XngvHfXf8y9oUj64LiVWObhThuXGyLo

