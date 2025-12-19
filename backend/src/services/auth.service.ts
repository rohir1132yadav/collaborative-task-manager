import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserRepository } from "../repositories/user.repository";
import {
  LoginDto,
  RegisterDto,
  UpdateProfileDto,
} from "../dto/auth.dto";
import { HttpError } from "../utils/httpError";

const JWT_SECRET = process.env.JWT_SECRET || "change-me";
const JWT_EXPIRES_IN = "1d";

export class AuthService {
  constructor(private userRepo = new UserRepository()) {}

  async register(dto: RegisterDto) {
    const existing = await this.userRepo.findByEmail(dto.email);
    if (existing) {
      throw new HttpError(409, "Email already registered");
    }

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.userRepo.create({
      name: dto.name,
      email: dto.email,
      password: hashed,
    });

    return { user, token: this.generateToken(user.id, user.email, user.name) };
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findByEmail(dto.email);
    if (!user) throw new HttpError(401, "Invalid credentials");

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new HttpError(401, "Invalid credentials");

    return { user, token: this.generateToken(user.id, user.email, user.name) };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.userRepo.update(userId, dto);
    return user;
  }

  async getProfile(userId: string) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new HttpError(404, "User not found");
    return user;
  }

  private generateToken(userId: string, email: string, name: string) {
    return jwt.sign({ userId, email, name }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
  }
}
