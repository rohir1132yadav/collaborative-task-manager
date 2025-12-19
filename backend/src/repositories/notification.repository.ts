import { Prisma } from "@prisma/client";
import { prisma } from "../utils/prisma";

export class NotificationRepository {
  async create(data: Prisma.NotificationCreateInput) {
    return prisma.notification.create({ data });
  }

  async unreadByUser(userId: string) {
    return prisma.notification.findMany({
      where: { userId, read: false },
      orderBy: { createdAt: "desc" },
    });
  }

  async markAsRead(id: string, userId: string) {
    const existing = await prisma.notification.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) return null;
    return prisma.notification.update({ where: { id }, data: { read: true } });
  }
}

