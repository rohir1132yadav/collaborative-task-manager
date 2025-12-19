import { Request, Response, NextFunction } from "express";
import { UserRepository } from "../repositories/user.repository";

const userRepo = new UserRepository();

export const listUsers = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const users = await userRepo.list();
    res.json(users);
  } catch (error) {
    next(error);
  }
};

