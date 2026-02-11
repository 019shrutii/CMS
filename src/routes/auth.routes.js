const express = require("express");
const router = express.Router();
const { sendOTP, verifyOTP, signup, login } = require("../controllers/auth.controller");

router.post("/sendotp", sendOTP);
router.post("/verifyotp", verifyOTP);
router.post("/register", signup);
router.post("/login", login);

module.exports = router;
