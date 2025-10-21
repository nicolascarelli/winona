import bcrypt from 'bcrypt';
import AuthService from './auth';
import { UserRepository } from '../interfaces/user.repository';
import { BadRequestError } from '../common/errors/badRequest';
import { User } from '../models/user';

jest.mock('bcrypt');

const mockUserRepository: jest.Mocked<UserRepository> = {
  create: jest.fn(),
  findByEmail: jest.fn(),
};

const mockedBcryptHash = bcrypt.hash as jest.Mock;

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    authService = new AuthService(mockUserRepository);
  });

  describe('register', () => {
    const email = 'test@example.com';
    const password = 'password123';
    const hashedPassword = 'hashedpassword';

    it('should create a new user if the email does not exist', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockedBcryptHash.mockResolvedValue(hashedPassword);

      await authService.register(email, password);

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(email);
      expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
      expect(mockUserRepository.create).toHaveBeenCalledWith(email, hashedPassword);
    });

    it('should throw a BadRequestError when a user already exists', async () => {
      const existingUser: User = { id: '1', email, password: 'oldhashedpassword', created_at: new Date() };
      mockUserRepository.findByEmail.mockResolvedValue(existingUser);

      const registerPromise = authService.register(email, password);

      await expect(registerPromise).rejects.toThrow(BadRequestError);
      await expect(registerPromise).rejects.toThrow('User already exists with this email.');
      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });

    it('should re-throw the original error if findByEmail fails', async () => {
      const dbError = new Error('DB connection failed');
      mockUserRepository.findByEmail.mockRejectedValue(dbError);

      await expect(authService.register(email, password)).rejects.toThrow(dbError);
    });

    it('should re-throw the original error if bcrypt.hash fails', async () => {
      const hashError = new Error('bcrypt failed');
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockedBcryptHash.mockRejectedValue(hashError);

      await expect(authService.register(email, password)).rejects.toThrow(hashError);
    });

    it('should re-throw the original error if userRepository.create fails', async () => {
      const createError = new Error('Insert failed');
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockedBcryptHash.mockResolvedValue(hashedPassword);
      mockUserRepository.create.mockRejectedValue(createError);

      await expect(authService.register(email, password)).rejects.toThrow(createError);
    });
  });
});