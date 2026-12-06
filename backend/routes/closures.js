
const express = require("express");
const router = express.Router();
const pool = require("../db");

const authenticateToken = require("../middleware/auth");
const requireAdmin = require("../middleware/admin");

// GET - sva zatvaranja
router.get("/", async (req, res) => {
    try {
        const { street, raceId } = req.query;

        let query = "SELECT * FROM closures WHERE 1=1";
        const values = [];

        if (street) {
            values.push(`%${street}%`);
            query += ` AND street_name ILIKE $${values.length}`;
        }

        if (raceId) {
            values.push(raceId);
            query += ` AND race_id = $${values.length}`;
        }

        query += " ORDER BY closed_from ASC";

        const result = await pool.query(query, values);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri ucitavanju zatvaranja." });
    }
});

// GET - jedno zatvaranje
router.get("/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM closures WHERE id = $1",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Zatvaranje nije pronadjeno." });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri ucitavanju zatvaranja." });
    }
});

// POST - dodavanje zatvaranja (samo admin)
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const {
            race_id, street_name, district,
            closed_from, closed_to, transit_note,
            tow_deadline, geojson
        } = req.body;

        if (!race_id || !street_name || !closed_from || !closed_to) {
            return res.status(400).json({
                error: "Obavezna polja nisu popunjena."
            });
        }

        const result = await pool.query(
            `INSERT INTO closures
            (race_id, street_name, district, closed_from,
             closed_to, transit_note, tow_deadline, geojson)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
            RETURNING *`,
            [
                race_id, street_name, district,
                closed_from, closed_to, transit_note,
                tow_deadline, geojson ? JSON.stringify(geojson) : null
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri dodavanju zatvaranja." });
    }
});

// PUT - izmena zatvaranja (samo admin)
router.put("/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const {
            race_id, street_name, district,
            closed_from, closed_to, transit_note,
            tow_deadline, geojson
        } = req.body;

        const result = await pool.query(
            `UPDATE closures SET
            race_id = $1,
            street_name = $2,
            district = $3,
            closed_from = $4,
            closed_to = $5,
            transit_note = $6,
            tow_deadline = $7,
            geojson = $8
            WHERE id = $9
            RETURNING *`,
            [
                race_id, street_name, district,
                closed_from, closed_to, transit_note,
                tow_deadline, geojson ? JSON.stringify(geojson) : null,
                req.params.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Zatvaranje nije pronadjeno." });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri izmeni zatvaranja." });
    }
});

// DELETE - brisanje zatvaranja (samo admin)
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            "DELETE FROM closures WHERE id = $1 RETURNING *",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Zatvaranje nije pronadjeno." });
        }

        res.json({ message: "Zatvaranje uspesno obrisano." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri brisanju zatvaranja." });
    }
});

module.exports = router;

