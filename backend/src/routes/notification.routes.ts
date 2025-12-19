import { Router } from "express";
import {
  listUnreadNotifications,
  markNotificationAsRead,
} from "../controllers/notification.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.use(authMiddleware);
router.get("/", listUnreadNotifications);
router.post("/:id/read", markNotificationAsRead);

export default router;

