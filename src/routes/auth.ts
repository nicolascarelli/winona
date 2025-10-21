import { Router } from "express";
import AuthController from "../controllers/auth";
import { validationMiddleware } from '../middleware/validation';
import { RegisterRequestDto } from "../dtos/register.request";
import { LoginRequestDto } from "../dtos/login.request";
import { authController } from "../common/components-init";

class AuthRouter {
  public router: Router;

  constructor(private controller: AuthController) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post("/register", validationMiddleware(RegisterRequestDto), this.controller.register);
    this.router.post(
      "/login",
      validationMiddleware(LoginRequestDto),
      this.controller.login
    );
  }
}

const authRouter = new AuthRouter(authController);
export default authRouter.router;