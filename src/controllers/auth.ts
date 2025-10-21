import { Request, Response } from "express";
import UserUseCases from "../interfaces/user.useCases";
import { Server } from "http";
import { HttpErrorCode } from "../common/errors/codes.enum";

class AuthController {

  constructor(private readonly userUseCases: UserUseCases) {}

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;
      await this.userUseCases.register(email, password);
      res.status(201).send({ message: "User registered" });
    } catch (error) {
      res.status((error as any).statusCode || HttpErrorCode.INTERNAL_SERVER_ERROR).send({ error: (error as Error).message });
    }
  };
}

export default AuthController;