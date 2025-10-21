import { Request, Response } from "express";
import AuthService from "../services/auth";
import RegisterResponseDto from "../dtos/register.response";
import UserUseCases from "../interfaces/user.useCases";

class AuthController {

  constructor(private readonly userUseCases: UserUseCases) {}

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;
      await this.userUseCases.register(email, password);
      res.status(201).send({ message: "User registered" });
    } catch (error) {
      res.status((error as any).statusCode || 500).send({ error: (error as Error).message });
    }
  };
}

export default AuthController;