import { UserRepository } from "../interfaces/user.repository";
import { User } from "../models/user";

export default class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }
}