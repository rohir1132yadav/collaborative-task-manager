import { Request, Response, NextFunction } from "express";
import { NotificationRepository } from "../repositories/notification.repository";

const notificationRepo = new NotificationRepository();

export const listUnreadNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const notifications = await notificationRepo.unreadByUser(req.user.id);
    res.json(notifications);
  } catch (error) {
    next(error);
  }
};

export const markNotificationAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const notification = await notificationRepo.markAsRead(
      req.params.id,
      req.user.id
    );
    if (!notification) return res.status(404).json({ message: "Not found" });
    res.json(notification);
  } catch (error) {
    next(error);
  }
};

