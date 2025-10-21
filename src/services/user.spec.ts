import { UserRepository } from '../interfaces/user.repository';
import { User } from '../models/user';
import UserService from './user';

const mockUserRepository: jest.Mocked<UserRepository> = {
  create: jest.fn(),
  findByEmail: jest.fn(),
};

describe('UserService', () => {
  let userService: UserService;

  beforeEach(() => {
    jest.clearAllMocks();
    userService = new UserService(mockUserRepository);
  });

  describe('findByEmail', () => {
    const email = 'test@example.com';

    it('should call the user repository with the correct email', async () => {
      await userService.findByEmail(email);
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(email);
    });

    it('should return the user object when a user is found', async () => {
      const mockUser: User = {
        id: '123-abc',
        email,
        password: 'hashedpassword',
        created_at: new Date(),
      };
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      const result = await userService.findByEmail(email);

      expect(result).toEqual(mockUser);
    });

    it('should return null when no user is found', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      const result = await userService.findByEmail(email);

      expect(result).toBeNull();
    });

    it('should re-throw an error if the repository throws an error', async () => {
      const dbError = new Error('Database connection failed');
      mockUserRepository.findByEmail.mockRejectedValue(dbError);

      await expect(userService.findByEmail(email)).rejects.toThrow(dbError);
    });
  });
});