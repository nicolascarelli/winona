import { ProfileResponseDto } from "../dtos/profile.response";
import { User } from "../models/user";

export interface UsersUseCases {
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
    getProfile(id: string): Promise<ProfileResponseDto>;
}