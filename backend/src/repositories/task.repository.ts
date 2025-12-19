import { Prisma } from "@prisma/client";
import { prisma } from "../utils/prisma";
import { TaskQueryDto } from "../dto/task.dto";

export class TaskRepository {
  async create(data: Prisma.TaskCreateInput) {
    return prisma.task.create({
      data,
      include: { creator: true, assigned: true },
    });
  }

  async update(id: string, data: Prisma.TaskUpdateInput) {
    return prisma.task.update({
      where: { id },
      data,
      include: { creator: true, assigned: true },
    });
  }

  async remove(id: string) {
    return prisma.task.delete({ where: { id } });
  }

  async findById(id: string) {
    return prisma.task.findUnique({
      where: { id },
      include: { creator: true, assigned: true },
    });
  }

  async list(filters: TaskQueryDto & { currentUserId?: string }) {
    const where: Prisma.TaskWhereInput = {};

    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.assignedTo) where.assignedToId = filters.assignedTo;
    if (filters.createdBy) where.creatorId = filters.createdBy;
    if (filters.overdue) where.dueDate = { lt: new Date() };

    return prisma.task.findMany({
      where,
      orderBy: { dueDate: filters.sort === "asc" ? "asc" : "desc" },
      include: { creator: true, assigned: true },
    });
  }
}

