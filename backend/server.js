const authRoutes = require("./routes/auth");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db");

const closuresRoutes = require("./routes/closures");
const cheerPointsRoutes = require("./routes/cheerPoints");
const shiftsRoutes = require("./routes/shifts");
const applicationsRoutes = require("./routes/applications");
const racesRoutes = require("./routes/races");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Poreklo nije dozvoljeno CORS pravilima."));
    }
}));
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "Pored trase backend radi!" });
});

app.get("/api/health/db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({
            message: "Baza je povezana!",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greška pri povezivanju sa bazom." });
    }
});

app.use("/api/closures", closuresRoutes);
app.use("/api/cheer-points", cheerPointsRoutes);
app.use("/api/shifts", shiftsRoutes);
app.use("/api", applicationsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/races", racesRoutes);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server radi na portu ${PORT}`);
});