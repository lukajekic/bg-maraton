const authenticateToken = require("../middleware/auth");
const requireAdmin = require("../middleware/admin");
const express = require("express");
const router = express.Router();
const pool = require("../db");
const validate = require("../middleware/validate");
const { application, applicationStatus } = require("../validation");

// POST - prijava na smenu
router.post("/applications", authenticateToken, validate(application), async (req, res) => {
    const client = await pool.connect();

    try {
        const {
            shift_id, phone, tshirt_size,
            experience, motivation, consent
        } = req.validated;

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
            `SELECT a.*, u.name, u.email, s.title AS shift_title,
                    s.location, s.starts_at, s.ends_at
             FROM volunteer_applications a
             JOIN volunteer_shifts s ON a.shift_id = s.id
             JOIN users u ON a.user_id = u.id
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
router.put("/applications/:id", authenticateToken, validate(application), async (req, res) => {
    const client = await pool.connect();
    try {
        const {
            shift_id, phone, tshirt_size,
            experience, motivation, consent
        } = req.validated;

        await client.query("BEGIN");
        const current = await client.query(
            `SELECT id, shift_id FROM volunteer_applications
             WHERE id = $1 AND user_id = $2 FOR UPDATE`,
            [req.params.id, req.user.id]
        );
        if (!current.rows.length) {
            await client.query("ROLLBACK");
            return res.status(404).json({ error: "Prijava nije pronađena." });
        }

        if (String(current.rows[0].shift_id) !== String(shift_id)) {
            const shift = await client.query(
                "SELECT capacity FROM volunteer_shifts WHERE id = $1 FOR UPDATE",
                [shift_id]
            );
            if (!shift.rows.length) {
                await client.query("ROLLBACK");
                return res.status(404).json({ error: "Smena ne postoji." });
            }
            const duplicate = await client.query(
                `SELECT id FROM volunteer_applications
                 WHERE shift_id = $1 AND user_id = $2 AND id <> $3`,
                [shift_id, req.user.id, req.params.id]
            );
            if (duplicate.rows.length) {
                await client.query("ROLLBACK");
                return res.status(409).json({ error: "Već ste prijavljeni na ovu smenu." });
            }
            const count = await client.query(
                `SELECT COUNT(*)::int AS total
                 FROM volunteer_applications
                 WHERE shift_id = $1 AND status IN ('pending', 'approved')`,
                [shift_id]
            );
            if (count.rows[0].total >= shift.rows[0].capacity) {
                await client.query("ROLLBACK");
                return res.status(409).json({ error: "Sva mesta na ovoj smeni su popunjena." });
            }
        }

        const result = await client.query(
            `UPDATE volunteer_applications
             SET shift_id = $1, phone = $2, tshirt_size = $3,
                 experience = $4, motivation = $5, consent = $6
             WHERE id = $7 AND user_id = $8
             RETURNING *`,
            [
                shift_id, phone, tshirt_size, experience, motivation,
                consent, req.params.id, req.user.id
            ]
        );

        if (!result.rows.length) {
            await client.query("ROLLBACK");
            return res.status(404).json({
                error: "Prijava nije pronađena."
            });
        }

        await client.query("COMMIT");
        res.json(result.rows[0]);
    } catch (error) {
        await client.query("ROLLBACK");
        console.error(error);
        res.status(500).json({
            error: "Greska pri izmeni prijave."
        });
    } finally {
        client.release();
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
    validate(applicationStatus),
    async (req, res) => {
        const client = await pool.connect();
        try {
            const { status } = req.validated;

            await client.query("BEGIN");
            const current = await client.query(
                `SELECT a.shift_id, a.status, s.capacity
                 FROM volunteer_applications a
                 JOIN volunteer_shifts s ON s.id = a.shift_id
                 WHERE a.id = $1
                 FOR UPDATE OF a, s`,
                [req.params.id]
            );
            if (!current.rows.length) {
                await client.query("ROLLBACK");
                return res.status(404).json({ error: "Prijava nije pronađena." });
            }

            if (status === "approved" && current.rows[0].status === "rejected") {
                const count = await client.query(
                        `SELECT COUNT(*)::int AS total
                         FROM volunteer_applications
                         WHERE shift_id = $1 AND status IN ('pending', 'approved')`,
                        [current.rows[0].shift_id]
                    );
                if (count.rows[0].total >= current.rows[0].capacity) {
                    await client.query("ROLLBACK");
                    return res.status(409).json({ error: "Sva mesta na ovoj smeni su popunjena." });
                }
            }

            const result = await client.query(
                `UPDATE volunteer_applications
                 SET status = $1
                 WHERE id = $2
                 RETURNING *`,
                [status, req.params.id]
            );

            if (!result.rows.length) {
                await client.query("ROLLBACK");
                return res.status(404).json({
                    error: "Prijava nije pronadjena."
                });
            }

            await client.query("COMMIT");
            res.json(result.rows[0]);
        } catch (error) {
            await client.query("ROLLBACK");
            console.error(error);
            res.status(500).json({
                error: "Greska pri promeni statusa."
            });
        } finally {
            client.release();
        }
    }
);

module.exports = router;
