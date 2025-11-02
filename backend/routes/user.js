import express from "express";
import { login, logout, signup, updateUser, getUser } from "../controllers/user.js";
import { authenticate } from "../middleware/auth.js";
const router = express.Router();

router.post("/update-user", authenticate, updateUser);
router.post("/users", authenticate, getUser);

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

export default router;
