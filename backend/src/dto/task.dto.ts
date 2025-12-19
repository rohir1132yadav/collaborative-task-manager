import { z } from "zod";

export const priorityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);
export const statusEnum = z.enum(["TODO", "IN_PROGRESS", "REVIEW", "COMPLETED"]);

const dueDateString = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date")
  .refine(
    (value) => new Date(value).getTime() >= Date.now() - 24 * 60 * 60 * 1000,
    "Due date cannot be far in the past"
  );

export const createTaskSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().min(1),
  dueDate: dueDateString,
  priority: priorityEnum,
  status: statusEnum.optional().default("TODO"),
  assignedToId: z.string().uuid(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().min(1).optional(),
  dueDate: dueDateString.optional(),
  priority: priorityEnum.optional(),
  status: statusEnum.optional(),
  assignedToId: z.string().uuid().optional(),
});

export const taskQuerySchema = z.object({
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  sort: z.enum(["asc", "desc"]).optional(),
  assignedTo: z.string().uuid().optional(),
  createdBy: z.string().uuid().optional(),
  overdue: z
    .preprocess((value) => {
      if (value === "true") return true;
      if (value === "false") return false;
      return undefined;
    }, z.boolean().optional()),
});

export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
export type TaskQueryDto = z.infer<typeof taskQuerySchema>;

