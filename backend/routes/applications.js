const authenticateToken = require("../middleware/auth");
const requireAdmin = require("../middleware/admin");
const express = require("express");
const router = express.Router();
const pool = require("../db");

// POST - prijava na smenu
router.post("/applications", authenticateToken, async (req, res) => {
    const client = await pool.connect();

    try {
        const {
            shift_id, phone, tshirt_size,
            experience, motivation, consent
        } = req.body || {};

        if (
            !shift_id || !phone ||
            !tshirt_size || !experience ||
            !motivation || consent !== true
        ) {
            return res.status(400).json({
                error: "Sva polja su obavezna."
            });
        }

        if (motivation.length < 20 || motivation.length > 300) {
            return res.status(400).json({
                error: "Motivacija mora imati 20-300 karaktera."
            });
        }

        await client.query("BEGIN");

        const shift = await client.query(
            `SELECT * FROM volunteer_shifts
             WHERE id = $1 FOR UPDATE`,
            [shift_id]
        );

        if (!shift.rows.length) {
            await client.query("ROLLBACK");
            return res.status(404).json({ error: "Smena ne postoji." });
        }

        const existing = await client.query(
            `SELECT id FROM volunteer_applications
             WHERE shift_id = $1 AND user_id = $2`,
            [shift_id, req.user.id]
        );

        if (existing.rows.length) {
            await client.query("ROLLBACK");
            return res.status(409).json({
                error: "Vec si prijavljen/a na ovu smenu."
            });
        }

        const count = await client.query(
            `SELECT COUNT(*)::int AS total
             FROM volunteer_applications
             WHERE shift_id = $1
             AND status IN ('pending', 'approved')`,
            [shift_id]
        );

        if (count.rows[0].total >= shift.rows[0].capacity) {
            await client.query("ROLLBACK");
            return res.status(409).json({
                error: "Sva mesta na ovoj smeni su popunjena."
            });
        }

        const result = await client.query(
            `INSERT INTO volunteer_applications
             (shift_id, user_id, phone, tshirt_size,
              experience, motivation, consent)
             VALUES ($1,$2,$3,$4,$5,$6,$7)
             RETURNING *`,
            [shift_id, req.user.id, phone, tshirt_size,
             experience, motivation, consent]
        );

        await client.query("COMMIT");
        res.status(201).json(result.rows[0]);

    } catch (error) {
        await client.query("ROLLBACK");
        console.error(error);
        res.status(500).json({ error: "Greska pri prijavi." });
    } finally {
        client.release();
    }
});

// GET - moje prijave
router.get("/applications/mine", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT a.*, s.title AS shift_title,
                    s.location, s.starts_at, s.ends_at
             FROM volunteer_applications a
             JOIN volunteer_shifts s ON a.shift_id = s.id
             WHERE a.user_id = $1
             ORDER BY a.created_at DESC`,
            [req.user.id]
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Greska pri ucitavanju prijava."
        });
    }
});

// PUT - izmena moje prijave
router.put("/applications/:id", authenticateToken, async (req, res) => {
    try {
        const {
            phone, tshirt_size,
            experience, motivation, consent
        } = req.body;

        if (
            !phone || !tshirt_size ||
            !experience || !motivation ||
            typeof motivation !== "string" ||
            motivation.length < 20 ||
            motivation.length > 300 ||
            consent !== true
        ) {
            return res.status(400).json({
                error: "Podaci nisu ispravni."
            });
        }

        const result = await pool.query(
            `UPDATE volunteer_applications
             SET phone = $1, tshirt_size = $2,
                 experience = $3, motivation = $4, consent = $5
             WHERE id = $6 AND user_id = $7
             RETURNING *`,
            [
                phone, tshirt_size, experience, motivation,
                consent, req.params.id, req.user.id
            ]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                error: "Prijava nije pronadjena."
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Greska pri izmeni prijave."
        });
    }
});

// DELETE - otkazivanje prijave
router.delete("/applications/:id", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM volunteer_applications
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [req.params.id, req.user.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                error: "Prijava nije pronadjena."
            });
        }

        res.json({
            message: "Prijava uspesno otkazana."
        });

    } catch (error) {
        console.error("DELETE APPLICATION ERROR:", error);

        res.status(500).json({
            error: "Greska pri otkazivanju."
        });
    }
});

// GET - admin pregled svih prijava
router.get(
    "/admin/applications",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT a.*, u.name, u.email,
                        s.title AS shift_title, s.location
                 FROM volunteer_applications a
                 JOIN users u ON a.user_id = u.id
                 JOIN volunteer_shifts s ON a.shift_id = s.id
                 ORDER BY a.created_at DESC`
            );

            res.json(result.rows);
        } catch (error) {
            console.error(error);
            res.status(500).json({
                error: "Greska pri ucitavanju prijava."
            });
        }
    }
);

// PATCH - admin odobrava ili odbija prijavu
router.patch(
    "/admin/applications/:id",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { status } = req.body;

            if (!["pending", "approved", "rejected"].includes(status)) {
                return res.status(400).json({
                    error: "Status nije ispravan."
                });
            }

            const result = await pool.query(
                `UPDATE volunteer_applications
                 SET status = $1
                 WHERE id = $2
                 RETURNING *`,
                [status, req.params.id]
            );

            if (!result.rows.length) {
                return res.status(404).json({
                    error: "Prijava nije pronadjena."
                });
            }

            res.json(result.rows[0]);
        } catch (error) {
            console.error(error);
            res.status(500).json({
                error: "Greska pri promeni statusa."
            });
        }
    }
);

module.exports = router;
