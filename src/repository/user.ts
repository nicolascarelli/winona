import { pool } from "../db";
import { UserRepository as UserRepositoryInterface } from "../interfaces/user.repository";

export default class UserRepository implements UserRepositoryInterface {

    async create(email: string, hashed: string): Promise<void> {
        try {
            await pool.query(
                "INSERT INTO users (email, password) VALUES ($1, $2)",
                [email, hashed]
            );
        } catch (err) {
            throw new Error("Database error: " + (err as Error).message);
        }
    }
}