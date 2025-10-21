import { Request, Response } from "express";
import AuthUseCases from "../interfaces/auth.useCases";
import { HttpErrorCode } from "../common/errors/codes.enum";

class AuthController {

  constructor(private readonly authUseCases: AuthUseCases) {}

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;
      await this.authUseCases.register(email, password);
      res.status(201).send({ message: "User registered" });
    } catch (error) {
      res.status((error as any).statusCode || HttpErrorCode.INTERNAL_SERVER_ERROR).send({ error: (error as Error).message });
    }
  };

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;
      const result = await this.authUseCases.login(email, password);
      res.status(200).json(result);
    } catch (error: any) {
      res
        .status(error.statusCode || HttpErrorCode.INTERNAL_SERVER_ERROR)
        .send({ error: error.message });
    }
  };
}

export default AuthController;