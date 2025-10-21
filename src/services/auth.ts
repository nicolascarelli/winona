import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserRepository } from "../interfaces/user.repository";
import AuthUseCases from "../interfaces/auth.useCases";
import { BadRequestError } from "../common/errors/badRequest";
import { UnauthorizedError } from "../common/errors/unauthorized";
import { LoginResponseDto } from "../dtos/login.response";
import UserService from "./users";
import { EXPIRES_IN } from "../common/settings";

export default class AuthService implements AuthUseCases {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userService: UserService
  ) {}

  async register(email: string, password: string): Promise<void> {
    const existingUser = await this.userService.findByEmail(email);
    if (existingUser) {
      throw new BadRequestError("User already exists with this email.");
    }
    
    const hashed = await bcrypt.hash(password, 10);
    await this.userRepository.create(email, hashed);
  }

  async login(email: string, password: string): Promise<LoginResponseDto> {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, {
      expiresIn: EXPIRES_IN,
    });

    return { token };
  }
}
