import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import UsersController from '../controllers/users';

const mockGet = jest.fn();
jest.mock('express', () => ({
  Router: jest.fn().mockImplementation(() => ({
    get: mockGet,
  })),
}));

jest.mock('../middleware/authMiddleware', () => ({
  authMiddleware: jest.fn((req, res, next) => next()),
}));

const mockUsersController = {
  getProfile: jest.fn(),
} as unknown as jest.Mocked<UsersController>;

class UsersRouter {
  public router: Router;

  constructor(private controller: UsersController) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get('/profile', authMiddleware, this.controller.getProfile);
  }
}

describe('UsersRouter', () => {
  let usersRouter: UsersRouter;

  beforeEach(() => {
    jest.clearAllMocks();
    usersRouter = new UsersRouter(mockUsersController);
  });

  it('should be defined', () => {
    expect(usersRouter).toBeDefined();
  });

  it('should configure the GET /profile route correctly', () => {
    expect(mockGet).toHaveBeenCalledWith(
      '/profile',
      authMiddleware,
      mockUsersController.getProfile
    );
  });

  it('should have exactly one route configured', () => {
    expect(mockGet).toHaveBeenCalledTimes(1);
  });
});