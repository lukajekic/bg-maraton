export const RACES = [
  { id: 1, name: '42 km Maraton', distance_km: 42.195, race_date: '2026-04-19', start_time: '08:00' },
  { id: 2, name: '21 km Polumaraton', distance_km: 21.1, race_date: '2026-04-18', start_time: '09:00' },
  { id: 3, name: '10 km Trka', distance_km: 10.0, race_date: '2026-04-18', start_time: '18:00' }
];

export const ROUTE_POLYLINE = [
  [44.8162, 20.4605], // Trg republike (Start)
  [44.8124, 20.4631], // Terazije
  [44.8087, 20.4658], // Kralja Milana
  [44.8021, 20.4664], // Slavija
  [44.8054, 20.4538], // Nemanjina / Savski trg
  [44.8095, 20.4485], // Beograd na vodi (novina 2026)
  [44.8148, 20.4312], // Brankov most -> Novi Beograd
  [44.8205, 20.4150], // Bulevar Mihajla Pupina
  [44.8142, 20.4021], // Bulevar umetnosti
  [44.8162, 20.4605]  // Povratak na Trg republike
];

export const INITIAL_CLOSURES = [
  {
    id: 1,
    race_id: 1,
    street_name: 'Kralja Milana',
    district: 'Stari grad / Vračar',
    closed_from: '06:00',
    closed_to: '15:30',
    transit_note: 'Trolejbusi 19, 21, 22, 29 ne saobraćaju. Linija 31 skraćena do Studentskog trga.',
    tow_deadline: 'Subota 22:00 (Parking servis uklanja vozila sa trase)',
    lat: 44.8087,
    lng: 20.4658
  },
  {
    id: 2,
    race_id: 1,
    street_name: 'Bulevar kralja Aleksandra (od Takovske do Beogradske)',
    district: 'Palilula / Vračar',
    closed_from: '06:30',
    closed_to: '14:00',
    transit_note: 'Tramvaji 6, 7 i 14 preusmereni. Uspostavlja se privremena autobuska linija 6A.',
    tow_deadline: 'Subota 22:00',
    lat: 44.8091,
    lng: 20.4712
  },
  {
    id: 3,
    race_id: 1,
    street_name: 'Savska i Beograd na vodi (Hercegovačka / Bulevar Vudroa Vilsona)',
    district: 'Savski venac',
    closed_from: '07:00',
    closed_to: '14:30',
    transit_note: 'Novina na trasi 2026! Linije 36, 51, 511 saobraćaju izmenjenom trasom preko Mostara.',
    tow_deadline: 'Subota 21:00',
    lat: 44.8095,
    lng: 20.4485
  },
  {
    id: 4,
    race_id: 1,
    street_name: 'Brankov most i Bulevar Mihajla Pupina',
    district: 'Novi Beograd',
    closed_from: '07:30',
    closed_to: '14:00',
    transit_note: 'Potpuna obustava u oba smera. Koristiti Gazelu ili Most na Adi za prelazak reke.',
    tow_deadline: 'Subota 22:00',
    lat: 44.8148,
    lng: 20.4312
  },
  {
    id: 5,
    race_id: 2,
    street_name: 'Terazije i Kolarčeva',
    district: 'Stari grad',
    closed_from: '07:00',
    closed_to: '13:00',
    transit_note: 'Zona starta i cilja polumaratona. Pešački prelaz isključivo kroz podzemne prolaze.',
    tow_deadline: 'Petak 22:00',
    lat: 44.8124,
    lng: 20.4631
  },
  {
    id: 6,
    race_id: 3,
    street_name: 'Ušće — Bulevar Nikole Tesle',
    district: 'Novi Beograd',
    closed_from: '16:30',
    closed_to: '20:30',
    transit_note: 'Večernja trka na 10 km. Linije 15, 84, 704, 706 preusmerene na Bulevar Mihajla Pupina.',
    tow_deadline: 'Subota 14:00',
    lat: 44.8221,
    lng: 20.4368
  }
];

export const INITIAL_CHEER_POINTS = [
  {
    id: 1,
    user_id: 2,
    author: 'Aleksandra',
    race_id: 1,
    title: 'Bubnjevi i transparenti kod Slavije',
    description: 'Okupljamo se ispred fontane, donosimo trube i vodu za podelu uz ogradu.',
    category: 'Muzika i buka',
    km_mark: 3.5,
    lat: 44.8021,
    lng: 20.4664,
    rsvpCount: 34,
    userRsvped: false
  },
  {
    id: 2,
    user_id: 3,
    author: 'Vukašin',
    race_id: 1,
    title: 'Navijačka zona Beograd na vodi (Promenada)',
    description: 'Najbolji pogled na novu deonicu trase, puno prostora za decu i ekipu.',
    category: 'Porodična zona',
    km_mark: 8.2,
    lat: 44.8095,
    lng: 20.4485,
    rsvpCount: 51,
    userRsvped: true
  },
  {
    id: 3,
    user_id: 1,
    author: 'Luka (Admin)',
    race_id: 1,
    title: 'Uspon na Brankov most — kritični 38. km',
    description: 'Ovde trkačima najviše pada energija pred cilj. Dođite da ih izguramo uzbrdo!',
    category: 'Podrška na usponu',
    km_mark: 38.0,
    lat: 44.8148,
    lng: 20.4312,
    rsvpCount: 68,
    userRsvped: false
  }
];

export const INITIAL_SHIFTS = [
  {
    id: 1,
    race_id: 1,
    title: 'Okrepna stanica #4 — Beograd na vodi',
    location: 'Bulevar Vudroa Vilsona bb',
    starts_at: 'Nedelja 07:30',
    ends_at: '13:30',
    capacity: 25,
    filled: 19,
    description: 'Priprema čaša sa vodom i izotonikom, dodavanje trkačima i održavanje čistoće zone.'
  },
  {
    id: 2,
    race_id: 1,
    title: 'Eko štab i ploging tim — Trg republike',
    location: 'Trg republike (kod spomenika)',
    starts_at: 'Nedelja 08:00',
    ends_at: '15:00',
    capacity: 15,
    filled: 11,
    description: 'Prikupljanje i razvrstavanje ambalažnog otpada u saradnji sa eko-timom maratona.'
  },
  {
    id: 3,
    race_id: 2,
    title: 'Usmeravanje publike — Terazije',
    location: 'Terazije 23',
    starts_at: 'Subota 08:00',
    ends_at: '12:30',
    capacity: 12,
    filled: 12,
    description: 'Pomoć građanima pri prelasku trase na označenim pešačkim koridorima.'
  }
];
