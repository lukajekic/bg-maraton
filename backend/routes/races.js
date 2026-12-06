
const express = require("express");
const router = express.Router();
const pool = require("../db");

// GET - sve trke
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM races ORDER BY race_date ASC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Greska pri ucitavanju trka."
        });
    }
});

module.exports = router;
