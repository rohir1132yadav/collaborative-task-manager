import { Server } from "socket.io";
import { TaskRepository } from "../repositories/task.repository";
import { NotificationRepository } from "../repositories/notification.repository";
import { UserRepository } from "../repositories/user.repository";
import { CreateTaskDto, TaskQueryDto, UpdateTaskDto } from "../dto/task.dto";
import { HttpError } from "../utils/httpError";

export class TaskService {
  constructor(
    private taskRepo = new TaskRepository(),
    private notificationRepo = new NotificationRepository(),
    private userRepo = new UserRepository(),
    private io?: Server
  ) {}

  async create(dto: CreateTaskDto, creatorId: string) {
    const assignee = await this.userRepo.findById(dto.assignedToId);
    if (!assignee) throw new HttpError(404, "Assignee not found");

    const task = await this.taskRepo.create({
      title: dto.title,
      description: dto.description,
      dueDate: new Date(dto.dueDate),
      priority: dto.priority,
      status: dto.status ?? "TODO",
      creator: { connect: { id: creatorId } },
      assigned: { connect: { id: dto.assignedToId } },
      notifications: {
        create: {
          user: { connect: { id: dto.assignedToId } },
          message: `You have been assigned to ${dto.title}`,
        },
      },
    });

    this.emitTaskUpdate(task);
    this.emitAssignment(task.assignedToId, task);
    return task;
  }

  async update(id: string, dto: UpdateTaskDto) {
    const existing = await this.taskRepo.findById(id);
    if (!existing) throw new HttpError(404, "Task not found");

    const assigneeChanged =
      dto.assignedToId && dto.assignedToId !== existing.assignedToId;

    if (dto.assignedToId) {
      const assignee = await this.userRepo.findById(dto.assignedToId);
      if (!assignee) throw new HttpError(404, "Assignee not found");
    }

    const updated = await this.taskRepo.update(id, {
      title: dto.title,
      description: dto.description,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      priority: dto.priority,
      status: dto.status,
      assigned: dto.assignedToId
        ? { connect: { id: dto.assignedToId } }
        : undefined,
    });

    if (assigneeChanged && updated.assignedToId) {
      await this.notificationRepo.create({
        user: { connect: { id: updated.assignedToId } },
        task: { connect: { id: updated.id } },
        message: `You were assigned to ${updated.title}`,
      });
      this.emitAssignment(updated.assignedToId, updated);
    }

    this.emitTaskUpdate(updated);
    return updated;
  }

  async remove(id: string) {
    await this.taskRepo.remove(id);
  }

  async findById(id: string) {
    const task = await this.taskRepo.findById(id);
    if (!task) throw new HttpError(404, "Task not found");
    return task;
  }

  async list(filters: TaskQueryDto) {
    return this.taskRepo.list(filters);
  }

  private emitTaskUpdate(task: unknown) {
    this.io?.to("tasks").emit("task:updated", task);
  }

  private emitAssignment(userId: string, task: unknown) {
    this.io?.to(`user:${userId}`).emit("task:assigned", task);
  }
}
