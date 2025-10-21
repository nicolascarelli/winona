export interface UserRepository {
    create(email: string, hashed: string): Promise<void>;
}