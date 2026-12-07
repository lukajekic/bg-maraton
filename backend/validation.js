const { z } = require("zod");

const email = z.string().trim().email("Unesite ispravnu email adresu.").max(255);
const password = z.string()
    .min(8, "Lozinka mora imati najmanje 8 znakova.")
    .regex(/\d/, "Lozinka mora sadržati najmanje jednu cifru.");
const phone = z.string()
    .trim()
    .regex(/^(\+3816\d{7,8}|06\d{7,8})$/, "Telefon mora biti u formatu 06... ili +3816....");
const coordinate = (min, max, label) => z.coerce.number()
    .min(min, `${label} je van dozvoljenog opsega.`)
    .max(max, `${label} je van dozvoljenog opsega.`);

const authRegister = z.object({
    name: z.string().trim().min(2, "Unesite ime i prezime.").max(100),
    email,
    password
});
const authLogin = z.object({
    email,
    password
});
const point = z.object({
    race_id: z.coerce.number().int().positive(),
    title: z.string().trim().min(3, "Naziv mora imati najmanje 3 znaka.").max(150),
    description: z.string().trim().max(2000).optional().default(""),
    category: z.string().trim().max(100).optional().default(""),
    km_mark: z.coerce.number().min(0).max(42.195),
    lat: coordinate(-90, 90, "Geografska širina"),
    lng: coordinate(-180, 180, "Geografska dužina")
});
const closure = z.object({
    race_id: z.coerce.number().int().positive(),
    street_name: z.string().trim().min(2, "Unesite naziv ulice.").max(255),
    district: z.string().trim().max(100).optional().default(""),
    closed_from: z.string().min(1, "Unesite početak zatvaranja."),
    closed_to: z.string().min(1, "Unesite kraj zatvaranja."),
    transit_note: z.string().max(5000).optional().default(""),
    tow_deadline: z.string().optional().nullable().default(null),
    lat: coordinate(-90, 90, "Geografska širina"),
    lng: coordinate(-180, 180, "Geografska dužina"),
    geojson: z.unknown().optional().nullable()
});
const shift = z.object({
    race_id: z.coerce.number().int().positive(),
    title: z.string().trim().min(3).max(150),
    location: z.string().trim().min(2).max(255),
    starts_at: z.string().min(1),
    ends_at: z.string().min(1),
    capacity: z.coerce.number().int().min(0),
    description: z.string().max(2000).optional().default("")
});
const application = z.object({
    shift_id: z.coerce.number().int().positive(),
    phone,
    tshirt_size: z.enum(["XS", "S", "M", "L", "XL", "XXL"]),
    experience: z.enum(["nema", "do_1_god", "1_plus_god"]),
    motivation: z.string().trim().min(20).max(300),
    consent: z.literal(true)
});
const applicationStatus = z.object({
    status: z.enum(["approved", "rejected"])
});

module.exports = {
    authRegister,
    authLogin,
    point,
    closure,
    shift,
    application,
    applicationStatus,
    email,
    phone,
    password
};
