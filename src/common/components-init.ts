import AuthController from "../controllers/auth";
import UsersController from "../controllers/users";
import AuthService from "../services/auth";
import UserService from "../services/users";
import UserRepository from "../repository/user";

const userRepository = new UserRepository();
const userService = new UserService(userRepository);

const authService = new AuthService(userRepository, userService);
export const authController = new AuthController(authService);
export const usersController = new UsersController(userService);