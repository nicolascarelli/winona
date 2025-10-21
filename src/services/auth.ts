import bcrypt from "bcrypt";
import { UserRepository } from "../interfaces/user.repository";
import UserUseCases from "../interfaces/user.useCases";

export default class AuthService implements UserUseCases {
  constructor(private readonly userRepository: UserRepository) {}

  async register(email: string, password: string): Promise<void> {
    try {
      const hashed = await bcrypt.hash(password, 10);
      await this.userRepository.create(email, hashed);
    } catch (err) {
      throw new Error("Service error: " + (err as Error).message);
    }
  }
}
