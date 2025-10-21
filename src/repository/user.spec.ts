import { pool } from '../db';
import UserRepository from './user';
import { User } from '../models/user';

jest.mock('../db', () => ({
  pool: {
    query: jest.fn(),
  },
}));

const mockedPoolQuery = pool.query as jest.Mock;

describe('UserRepository', () => {
  let userRepository: UserRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    userRepository = new UserRepository();
  });

  describe('create', () => {
    const email = 'test@example.com';
    const hashedPassword = 'hashedpassword';

    it('should call pool.query with correct SQL and parameters', async () => {
      mockedPoolQuery.mockResolvedValueOnce(undefined);
      await userRepository.create(email, hashedPassword);

      expect(mockedPoolQuery).toHaveBeenCalledWith(
        'INSERT INTO users (email, password) VALUES ($1, $2)',
        [email, hashedPassword]
      );
    });

    it('should throw an error if pool.query fails', async () => {
      const dbError = new Error('Connection failed');
      mockedPoolQuery.mockRejectedValueOnce(dbError);

      await expect(userRepository.create(email, hashedPassword)).rejects.toThrow(
        `Database error: ${dbError.message}`
      );
    });
  });

  describe('findByEmail', () => {
    const email = 'test@example.com';

    it('should return a user when found', async () => {
      const mockUser: User = { id: '1', email, password: 'pw', created_at: new Date() };
      mockedPoolQuery.mockResolvedValueOnce({ rows: [mockUser] });

      const result = await userRepository.findByEmail(email);

      expect(mockedPoolQuery).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      expect(result).toEqual(mockUser);
    });

    it('should return null when user is not found', async () => {
      mockedPoolQuery.mockResolvedValueOnce({ rows: [] });

      const result = await userRepository.findByEmail(email);

      expect(result).toBeNull();
    });

    it('should throw an error if pool.query fails', async () => {
      const dbError = new Error('Query failed');
      mockedPoolQuery.mockRejectedValueOnce(dbError);

      await expect(userRepository.findByEmail(email)).rejects.toThrow(
        `Database error: ${dbError.message}`
      );
    });
  });

  describe('findById', () => {
    const id = 'user-id-123';

    it('should return a user when found', async () => {
      const mockUser: User = { id, email: 'test@test.com', password: 'pw', created_at: new Date() };
      mockedPoolQuery.mockResolvedValueOnce({ rows: [mockUser] });

      const result = await userRepository.findById(id);

      expect(mockedPoolQuery).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE id = $1',
        [id]
      );
      expect(result).toEqual(mockUser);
    });

    it('should return null when user is not found', async () => {
      mockedPoolQuery.mockResolvedValueOnce({ rows: [] });

      const result = await userRepository.findById(id);

      expect(result).toBeNull();
    });

    it('should throw an error if pool.query fails', async () => {
      const dbError = new Error('Query failed');
      mockedPoolQuery.mockRejectedValueOnce(dbError);

      await expect(userRepository.findById(id)).rejects.toThrow(
        `Database error: ${dbError.message}`
      );
    });
  });
});