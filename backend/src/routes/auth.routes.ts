import { Router } from "express";
import {
  login,
  me,
  register,
  updateProfile,
} from "../controllers/auth.controller";
import { validate } from "../utils/validate";
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "../dto/auth.dto";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.get("/me", authMiddleware, me);
router.patch(
  "/me",
  authMiddleware,
  validate(updateProfileSchema),
  updateProfile
);

export default router;
