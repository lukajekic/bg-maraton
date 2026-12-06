
const express = require("express");
const router = express.Router();
const pool = require("../db");
const authenticateToken = require("../middleware/auth");

// GET - lista navijackih tacaka (javno)
router.get("/", async (req, res) => {
    try {
        const { raceId, category } = req.query;

        let query = `
            SELECT cp.*, COUNT(cr.user_id)::int AS rsvp_count
            FROM cheer_points cp
            LEFT JOIN cheer_rsvps cr
            ON cp.id = cr.cheer_point_id
            WHERE 1=1
        `;
        const values = [];

        if (raceId) {
            values.push(raceId);
            query += ` AND cp.race_id = $${values.length}`;
        }

        if (category) {
            values.push(category);
            query += ` AND cp.category = $${values.length}`;
        }

        query += ` GROUP BY cp.id ORDER BY cp.created_at DESC`;

        const result = await pool.query(query, values);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri ucitavanju tacaka." });
    }
});

// POST - dodavanje tacke (prijavljeni korisnik)
router.post("/", authenticateToken, async (req, res) => {
    try {
        const {
            race_id, title, description,
            category, km_mark, lat, lng
        } = req.body;

        if (!race_id || !title || lat == null || lng == null) {
            return res.status(400).json({
                error: "Nedostaju obavezna polja."
            });
        }

        const result = await pool.query(
            `INSERT INTO cheer_points
            (user_id, race_id, title, description, category,
             km_mark, lat, lng)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
            RETURNING *`,
            [req.user.id, race_id, title, description,
             category, km_mark, lat, lng]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri dodavanju tacke." });
    }
});

// PUT - izmena sopstvene tacke
router.put("/:id", authenticateToken, async (req, res) => {
    try {
        const {
            title, description, category,
            km_mark, lat, lng
        } = req.body;

        if (!title || lat == null || lng == null) {
            return res.status(400).json({
                error: "Nedostaju obavezna polja."
            });
        }

        const result = await pool.query(
            `UPDATE cheer_points
             SET title = $1, description = $2, category = $3,
                 km_mark = $4, lat = $5, lng = $6
             WHERE id = $7 AND user_id = $8
             RETURNING *`,
            [title, description, category, km_mark,
             lat, lng, req.params.id, req.user.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                error: "Tacka nije pronadjena ili nije tvoja."
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri izmeni tacke." });
    }
});

// DELETE - brisanje sopstvene tacke
router.delete("/:id", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM cheer_points
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [req.params.id, req.user.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                error: "Tacka nije pronadjena ili nije tvoja."
            });
        }

        res.json({ message: "Tacka uspesno obrisana." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri brisanju tacke." });
    }
});

// POST - idem tamo (RSVP)
router.post("/:id/rsvp", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `INSERT INTO cheer_rsvps (user_id, cheer_point_id)
             VALUES ($1, $2)
             ON CONFLICT DO NOTHING
             RETURNING *`,
            [req.user.id, req.params.id]
        );

        res.status(201).json({
            message: result.rows.length
                ? "Uspesno si se prijavio/la."
                : "Vec si prijavljen/a."
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri prijavi." });
    }
});

// DELETE - otkazi RSVP
router.delete("/:id/rsvp", authenticateToken, async (req, res) => {
    try {
        await pool.query(
            `DELETE FROM cheer_rsvps
             WHERE user_id = $1 AND cheer_point_id = $2`,
            [req.user.id, req.params.id]
        );

        res.json({ message: "Prijava je otkazana." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri otkazivanju." });
    }
});

module.exports = router;
