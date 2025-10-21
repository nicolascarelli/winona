import { pool } from "../db";
import { UserRepository as UserRepositoryInterface } from "../interfaces/user.repository";
import { User } from "../models/user";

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

    async findByEmail(email: string): Promise<User | null> {
        try {
            const result = await pool.query(
                "SELECT * FROM users WHERE email = $1",
                [email]
            );
            if (result.rows.length === 0) {
                return null;
            }
            return result.rows[0] as User;
        } catch (err) {
            throw new Error("Database error: " + (err as Error).message);
        }
    }   

    async findById(id: string): Promise<User | null> {
        try {
            const result = await pool.query(
                "SELECT * FROM users WHERE id = $1",
                [id]
            );
            if (result.rows.length === 0) {
                return null;
            }
            return result.rows[0] as User;
        } catch (err) {
            throw new Error("Database error: " + (err as Error).message);
        }
    }
}