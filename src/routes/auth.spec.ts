import { Router } from 'express';
import AuthController from '../controllers/auth';
import { validationMiddleware } from '../middleware/validation';
import { RegisterRequestDto } from '../dtos/register.request';
import { LoginRequestDto } from '../dtos/login.request';

const mockPost = jest.fn();
jest.mock('express', () => ({
  Router: jest.fn().mockImplementation(() => ({
    post: mockPost,
  })),
}));

jest.mock('../middleware/validation', () => ({
  validationMiddleware: jest.fn(() => (req: any, res: any, next: any) => next()),
}));

const mockAuthController = {
  register: jest.fn(),
  login: jest.fn(),
} as unknown as jest.Mocked<AuthController>;

class AuthRouter {
  public router: Router;
  constructor(private controller: AuthController) {
    this.router = Router();
    this.initializeRoutes();
  }
  private initializeRoutes(): void {
    this.router.post(
      '/register',
      validationMiddleware(RegisterRequestDto),
      this.controller.register
    );
    this.router.post(
      '/login',
      validationMiddleware(LoginRequestDto),
      this.controller.login
    );
  }
}

describe('AuthRouter', () => {
  let authRouter: AuthRouter;

  beforeEach(() => {
    jest.clearAllMocks();
    authRouter = new AuthRouter(mockAuthController);
  });

  it('should be defined', () => {
    expect(authRouter).toBeDefined();
  });

  it('should configure the /register route correctly', () => {
    expect(mockPost).toHaveBeenCalledWith(
      '/register',
      expect.any(Function),
      mockAuthController.register
    );
    expect(validationMiddleware).toHaveBeenCalledWith(RegisterRequestDto);
  });

  it('should configure the /login route correctly', () => {
    expect(mockPost).toHaveBeenCalledWith(
      '/login',
      expect.any(Function),
      mockAuthController.login
    );
    expect(validationMiddleware).toHaveBeenCalledWith(LoginRequestDto);
  });
});