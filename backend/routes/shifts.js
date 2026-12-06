const authenticateToken = require("../middleware/auth");
const requireAdmin = require("../middleware/admin");
const express = require("express");
const router = express.Router();
const pool = require("../db");

// GET - sve smene i broj slobodnih mesta
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                s.*,
                COUNT(a.id) FILTER (
                    WHERE a.status IN ('pending', 'approved')
                )::int AS reserved_places,
                GREATEST(
                    s.capacity - COUNT(a.id) FILTER (
                        WHERE a.status IN ('pending', 'approved')
                    ), 0
                )::int AS available_places
            FROM volunteer_shifts s
            LEFT JOIN volunteer_applications a
                ON s.id = a.shift_id
            GROUP BY s.id
            ORDER BY s.starts_at ASC
        `);

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri ucitavanju smena." });
    }
});

// GET - jedna smena
router.get("/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM volunteer_shifts WHERE id = $1",
            [req.params.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({ error: "Smena nije pronadjena." });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska." });
    }
});

// POST - kreiranje smene
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const {
            race_id, title, location,
            starts_at, ends_at, capacity, description
        } = req.body;

        if (
            !race_id || !title || !location ||
            !starts_at || !ends_at || capacity == null ||
            Number(capacity) < 0
        ) {
            return res.status(400).json({
                error: "Proveri obavezna polja i kapacitet."
            });
        }

        const result = await pool.query(
            `INSERT INTO volunteer_shifts
            (race_id, title, location, starts_at, ends_at,
             capacity, description)
            VALUES ($1,$2,$3,$4,$5,$6,$7)
            RETURNING *`,
            [race_id, title, location, starts_at,
             ends_at, capacity, description]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri kreiranju smene." });
    }
});

// PUT - izmena smene
router.put("/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const {
            race_id, title, location,
            starts_at, ends_at, capacity, description
        } = req.body;

        if (capacity != null && Number(capacity) < 0) {
            return res.status(400).json({ error: "Kapacitet ne moze biti negativan." });
        }

        const result = await pool.query(
            `UPDATE volunteer_shifts
             SET race_id = $1, title = $2, location = $3,
                 starts_at = $4, ends_at = $5,
                 capacity = $6, description = $7
             WHERE id = $8
             RETURNING *`,
            [race_id, title, location, starts_at,
             ends_at, capacity, description, req.params.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({ error: "Smena nije pronadjena." });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri izmeni smene." });
    }
});

// DELETE - brisanje smene
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM volunteer_shifts
             WHERE id = $1 RETURNING id`,
            [req.params.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({ error: "Smena nije pronadjena." });
        }

        res.json({ message: "Smena uspesno obrisana." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greska pri brisanju smene." });
    }
});

module.exports = router;
