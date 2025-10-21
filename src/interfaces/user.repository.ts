import { User } from "../models/user";

export interface UserRepository {
    create(email: string, hashed: string): Promise<void>;
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
}