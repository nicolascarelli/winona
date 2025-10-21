import { Request, Response } from 'express';
import AuthController from './auth';
import UserUseCases from '../interfaces/user.useCases';

const mockUserUseCases: jest.Mocked<UserUseCases> = {
  register: jest.fn(),
};

const mockRequest = {
  body: {},
} as Request;

const mockResponse = {
  status: jest.fn().mockReturnThis(),
  send: jest.fn(),
} as unknown as Response;

describe('AuthController', () => {
  let authController: AuthController;

  beforeEach(() => {
    jest.clearAllMocks();
    authController = new AuthController(mockUserUseCases);
  });

  describe('register', () => {
    it('should call the register use case and return status 201 on success', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      mockRequest.body = { email, password };

      mockUserUseCases.register.mockResolvedValue(undefined);

      await authController.register(mockRequest, mockResponse);

      expect(mockUserUseCases.register).toHaveBeenCalledWith(email, password);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.send).toHaveBeenCalledWith({ message: 'User registered' });
    });

    it('should return a status 500 if the use case throws a generic error', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      mockRequest.body = { email, password };
      const errorMessage = 'Database connection failed';

      mockUserUseCases.register.mockRejectedValue(new Error(errorMessage));

      await authController.register(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.send).toHaveBeenCalledWith({ error: errorMessage });
    });

    it('should return a specific status code if the error has a statusCode property', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      mockRequest.body = { email, password };
      const errorMessage = 'User already exists';
      const error = { message: errorMessage, statusCode: 409 };

      mockUserUseCases.register.mockRejectedValue(error);

      await authController.register(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(mockResponse.send).toHaveBeenCalledWith({ error: errorMessage });
    });
  });
});