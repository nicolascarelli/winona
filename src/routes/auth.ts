import { Router } from "express";
import AuthController from "../controllers/auth";
import AuthService from "../services/auth";
import UserRepository from "../repository/user";
import { validationMiddleware } from '../middleware/validation';
import { RegisterRequestDto } from "../dtos/register.request";

// This is the dependency injection container / composition root
const userRepository = new UserRepository();
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);

class AuthRouter {
  public router: Router;

  constructor(private controller: AuthController) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post("/register", validationMiddleware(RegisterRequestDto), this.controller.register);
    // this.router.post("/login", this.controller.login);
  }
}

// Export an instance of the router
const authRouter = new AuthRouter(authController);
export default authRouter.router;