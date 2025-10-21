import { Router } from "express";
import AuthController from "../controllers/auth";
import AuthService from "../services/auth";
import UserRepository from "../repository/user";
import { validationMiddleware } from '../middleware/validation';
import { RegisterRequestDto } from "../dtos/register.request";
import { LoginRequestDto } from "../dtos/login.request";
import UserService from "../services/user";

const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const authService = new AuthService(userRepository, userService);
const authController = new AuthController(authService);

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