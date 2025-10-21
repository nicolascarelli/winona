import { Request, Response } from 'express';
import AuthController from './auth';
import AuthUseCases from '../interfaces/auth.useCases';
import { LoginResponseDto } from '../dtos/login.response';

const mockAuthUseCases: jest.Mocked<AuthUseCases> = {
  register: jest.fn(),
  login: jest.fn(),
};

const mockRequest = {
  body: {},
} as Request;

const mockResponse = {
  status: jest.fn().mockReturnThis(),
  send: jest.fn(),
  json: jest.fn(),
} as unknown as Response;

describe('AuthController', () => {
  let authController: AuthController;

  beforeEach(() => {
    jest.clearAllMocks();
    authController = new AuthController(mockAuthUseCases);
  });

  describe('register', () => {
    it('should call the register use case and return status 201 on success', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      mockRequest.body = { email, password };

      mockAuthUseCases.register.mockResolvedValue(undefined);

      await authController.register(mockRequest, mockResponse);

      expect(mockAuthUseCases.register).toHaveBeenCalledWith(email, password);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.send).toHaveBeenCalledWith({ message: 'User registered' });
    });

    it('should return a status 500 if the use case throws a generic error', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      mockRequest.body = { email, password };
      const errorMessage = 'Database connection failed';

      mockAuthUseCases.register.mockRejectedValue(new Error(errorMessage));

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

      mockAuthUseCases.register.mockRejectedValue(error);

      await authController.register(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(mockResponse.send).toHaveBeenCalledWith({ error: errorMessage });
    });
  });

  describe('login', () => {
    it('should call the login use case and return status 200 with a token on success', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      mockRequest.body = { email, password };
      const loginResult: LoginResponseDto = { token: 'some-jwt-token' };

      mockAuthUseCases.login.mockResolvedValue(loginResult);

      await authController.login(mockRequest, mockResponse);

      expect(mockAuthUseCases.login).toHaveBeenCalledWith(email, password);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(loginResult);
    });

    it('should return a specific status code if the error has a statusCode property', async () => {
      const email = 'test@example.com';
      const password = 'wrong-password';
      mockRequest.body = { email, password };
      const errorMessage = 'Invalid credentials';
      const error = { message: errorMessage, statusCode: 401 };

      mockAuthUseCases.login.mockRejectedValue(error);

      await authController.login(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.send).toHaveBeenCalledWith({ error: errorMessage });
    });

    it('should return a status 500 if the use case throws a generic error', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      mockRequest.body = { email, password };
      const errorMessage = 'JWT signing failed';

      mockAuthUseCases.login.mockRejectedValue(new Error(errorMessage));

      await authController.login(mockRequest, mockResponse);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.send).toHaveBeenCalledWith({ error: errorMessage });
    });
  });
});