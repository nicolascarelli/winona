import { Request, Response } from 'express';
import UsersController from './users';
import UsersService from '../services/users';
import { ProfileResponseDto } from '../dtos/profile.response';
import { NotFoundError } from '../common/errors/notFound';

const mockUsersService: jest.Mocked<UsersService> = {
  getProfile: jest.fn(),
} as unknown as jest.Mocked<UsersService>;

const mockResponse = {
  status: jest.fn().mockReturnThis(),
  json: jest.fn(),
} as unknown as Response;

describe('UsersController', () => {
  let usersController: UsersController;

  beforeEach(() => {
    jest.clearAllMocks();
    usersController = new UsersController(mockUsersService);
  });

  describe('getProfile', () => {
    const userId = 'user-id-123';
    const mockRequest = {
      user: { id: userId },
    } as unknown as Request;

    it('should return a user profile and status 200 on success', async () => {
      const mockProfile: ProfileResponseDto = {
        id: userId,
        email: 'test@example.com',
        created_at: new Date(),
      };
      mockUsersService.getProfile.mockResolvedValue(mockProfile);

      await usersController.getProfile(mockRequest, mockResponse);

      expect(mockUsersService.getProfile).toHaveBeenCalledWith(userId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(mockProfile);
    });

    it('should return a specific status code if the service throws a known error', async () => {
      const errorMessage = 'User not found';
      const notFoundError = new NotFoundError(errorMessage);
      mockUsersService.getProfile.mockRejectedValue(notFoundError);

      await usersController.getProfile(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(notFoundError.statusCode);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: errorMessage });
    });

    it('should return status 500 if the service throws a generic error', async () => {
      const errorMessage = 'Internal server error';
      const genericError = new Error(errorMessage);
      mockUsersService.getProfile.mockRejectedValue(genericError);

      await usersController.getProfile(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: errorMessage });
    });
  });
});