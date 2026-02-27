const express = require("express");
const router = express.Router();

// ✅ CORRECT PATH & FILE NAME
const { approveCafe,getPendingCafes } = require("../controllers/admin.controller");

// Admin approves cafe
router.put("/approve-cafe/:id", approveCafe);
router.get("/get/cafe", getPendingCafes);

module.exports = router;
