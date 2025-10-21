import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import UsersController from "../controllers/users";
import { usersController } from "../common/components-init";

class UsersRouter {
  public router: Router;

  constructor(private controller: UsersController) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/profile", authMiddleware, this.controller.getProfile);
  }
}

const usersRouter = new UsersRouter(usersController);
export default usersRouter.router;