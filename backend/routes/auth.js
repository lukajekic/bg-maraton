const authenticateToken = require("../middleware/auth");
const express = require("express");
const router = express.Router();
const pool = require("../db");
const bcrypt = require("bcrypt");

const jwt = require("jsonwebtoken");

// POST - registracija
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password || password.length < 8) {
            return res.status(400).json({
                error: "Unesi ime, email i lozinku od najmanje 8 karaktera."
            });
        }

        const existing = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email.toLowerCase()]
        );

        if (existing.rows.length) {
            return res.status(409).json({ error: "Email već postoji." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, name, email, role`,
            [name, email.toLowerCase(), hashedPassword]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greška pri registraciji." });
    }
});

// POST - login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email?.toLowerCase()]
        );

        if (!result.rows.length) {
            return res.status(401).json({ error: "Pogrešan email ili lozinka." });
        }

        const user = result.rows[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);

        if (!validPassword) {
            return res.status(401).json({ error: "Pogrešan email ili lozinka." });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Greška pri prijavi." });
    }
});

// GET - trenutno prijavljeni korisnik
router.get("/me", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, name, email, role
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Korisnik nije pronađen."
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Greška pri učitavanju korisnika."
        });
    }
});

module.exports = router;
