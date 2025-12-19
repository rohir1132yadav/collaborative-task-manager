import { Request, Response, NextFunction } from "express";
import { TaskService } from "../services/task.service";

const createTaskService = (req: Request) =>
  new TaskService(undefined, undefined, undefined, req.app.get("io"));

export const addTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const service = createTaskService(req);
    const task = await service.create(req.body, req.user.id);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const listTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const service = createTaskService(req);
    const tasks = await service.list(req.query as any);
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

export const getTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const service = createTaskService(req);
    const task = await service.findById(req.params.id);
    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const service = createTaskService(req);
    const task = await service.update(req.params.id, req.body);
    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const service = createTaskService(req);
    await service.remove(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
