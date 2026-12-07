// Ručna JS validacija u skladu sa sekcijom 10 projektne dokumentacije (bez oslanjanja samo na HTML5 atribute)

export function validateVolunteerForm(values, shifts) {
  const errors = {};

  // 1. Ime i prezime: min. 2 reči, samo slova, 3-60 znakova
  const fullName = (values.fullName || '').trim();
  const words = fullName.split(/\s+/).filter(Boolean);
  const lettersRegex = /^[A-Za-zČčĆćŽžŠšĐđ\s-]+$/;
  if (fullName.length < 3 || fullName.length > 60) {
    errors.fullName = 'Ime i prezime mora imati između 3 i 60 znakova.';
  } else if (words.length < 2) {
    errors.fullName = 'Unesite i ime i prezime (najmanje 2 reči).';
  } else if (!lettersRegex.test(fullName)) {
    errors.fullName = 'Dozvoljena su samo slova (bez brojeva i specijalnih znakova).';
  }

  // 2. E-mail: regex + mora sadržati @ i domen sa tačkom
  const email = (values.email || '').trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email)) {
    errors.email = 'Unesite ispravnu e-mail adresu (npr. ime@domen.rs).';
  }

  // 3. Telefon: srpski format +381... ili 06..., 8-12 cifara
  const phoneRaw = (values.phone || '').replace(/[\s-]/g, '');
  const phoneRegex = /^(\+3816\d{7,8}|06\d{7,8})$/;
  if (!phoneRegex.test(phoneRaw)) {
    errors.phone = 'Telefon mora biti u formatu 06... ili +3816... (8-12 cifara).';
  }

  // 4. Smena: obavezno, ne sme biti puna
  const selectedShift = shifts.find((s) => String(s.id) === String(values.shiftId));
  if (!selectedShift) {
    errors.shiftId = 'Izaberite smenu za volontiranje.';
  } else if (Number(selectedShift.availablePlaces ?? selectedShift.capacity - (selectedShift.reservedPlaces || 0)) <= 0) {
    errors.shiftId = 'Izabrana smena je popunjena. Izaberite drugu.';
  }

  // 5. Veličina majice: obavezno
  if (!['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(values.tshirtSize)) {
    errors.tshirtSize = 'Izaberite veličinu majice.';
  }

  // 6. Iskustvo: radio obavezno
  if (!['nema', 'do_1_god', '1_plus_god'].includes(values.experience)) {
    errors.experience = 'Označite nivo prethodnog iskustva.';
  }

  // 7. Motivacija: 20-300 znakova
  const motivation = (values.motivation || '').trim();
  if (motivation.length < 20 || motivation.length > 300) {
    errors.motivation = `Motivacija mora imati između 20 i 300 znakova (trenutno: ${motivation.length}).`;
  }

  // 8. Saglasnost: checkbox mora biti označen
  if (!values.consent) {
    errors.consent = 'Morate potvrditi saglasnost sa pravilima organizacije.';
  }

  return errors;
}

export function validatePaceCalculator(kmInput, paceInput) {
  const errors = {};
  const km = Number(kmInput);
  if (Number.isNaN(km) || km <= 0 || km > 42.195) {
    errors.km = 'Kilometar mora biti u opsegu od 0.1 do 42.195 km.';
  }
  const paceMatch = /^(\d{1,2}):([0-5]\d)$/.exec((paceInput || '').trim());
  if (!paceMatch) {
    errors.pace = 'Unesite tempo u formatu m:ss (npr. 5:30).';
  }
  return errors;
}
