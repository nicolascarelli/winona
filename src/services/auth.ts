import bcrypt from "bcrypt";
import { UserRepository } from "../interfaces/user.repository";
import UserUseCases from "../interfaces/user.useCases";
import { User } from "../models/user";
import { BadRequestError } from "../common/errors/badRequest";
import { InternalServerError } from "../common/errors/internalServerError";

export default class AuthService implements UserUseCases {
  constructor(private readonly userRepository: UserRepository) {}

  async register(email: string, password: string): Promise<void> {
    const hashed = await bcrypt.hash(password, 10);
    const existingUser = await this.getUserByEmail(email);
    if (existingUser) {
    throw new BadRequestError("User already exists with this email.");
    }
    await this.userRepository.create(email, hashed);
  }

  private async getUserByEmail(email: string): Promise<User | null> {
    const user = await this.userRepository.findByEmail(email);
    return user;
  }

}
