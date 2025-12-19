import { Router } from "express";
import {
  addTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from "../controllers/task.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validate } from "../utils/validate";
import {
  createTaskSchema,
  taskQuerySchema,
  updateTaskSchema,
} from "../dto/task.dto";

const router = Router();

router.use(authMiddleware);
router.get("/", validate(taskQuerySchema, "query"), listTasks);
router.post("/", validate(createTaskSchema), addTask);
router.get("/:id", getTask);
router.patch("/:id", validate(updateTaskSchema), updateTask);
router.delete("/:id", deleteTask);

export default router;
