import { NotFoundError } from "../common/errors/notFound";
import { ProfileResponseDto } from "../dtos/profile.response";
import { UserRepository } from "../interfaces/user.repository";
import { UsersUseCases } from "../interfaces/users.useCases";
import { User } from "../models/user";

export default class UsersService implements UsersUseCases {
  constructor(private readonly userRepository: UserRepository) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }

  async getProfile(id: string): Promise<ProfileResponseDto> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    return {
      id: user.id,
      email: user.email,
      created_at: user.created_at,
    };
  }
}
