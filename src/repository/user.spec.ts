import { pool } from '../db';
import UserRepository from './user';
import { User } from '../models/user';

jest.mock('../db', () => ({
  pool: {
    query: jest.fn(),
  },
}));

const mockedPool = pool as jest.Mocked<typeof pool>;

describe('UserRepository', () => {
  let userRepository: UserRepository;

  beforeEach(() => {
    mockedPool.query.mockClear();
    userRepository = new UserRepository();
  });

  describe('create', () => {
    it('should execute the insert query with correct email and password', async () => {
      const email = 'test@example.com';
      const hashed = 'hashedpassword123';
      mockedPool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 });

      await userRepository.create(email, hashed);

      expect(mockedPool.query).toHaveBeenCalledWith(
        'INSERT INTO users (email, password) VALUES ($1, $2)',
        [email, hashed]
      );
    });

    it('should throw an error if the database query fails', async () => {
      const dbError = new Error('DB connection error');
      mockedPool.query.mockRejectedValueOnce(dbError);

      await expect(userRepository.create('test@fail.com', 'pw')).rejects.toThrow(
        `Database error: ${dbError.message}`
      );
    });
  });

  describe('findByEmail', () => {
    it('should return a user object if a user is found', async () => {
      const email = 'found@example.com';
      const mockUser: User = {
        id: '123-abc',
        email,
        password: 'hashedpassword',
        created_at: new Date(),
      };
      mockedPool.query.mockResolvedValueOnce({ rows: [mockUser], rowCount: 1 });

      const user = await userRepository.findByEmail(email);

      expect(mockedPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      expect(user).toEqual(mockUser);
    });

    it('should return null if no user is found', async () => {
      const email = 'notfound@example.com';
      mockedPool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 });

      const user = await userRepository.findByEmail(email);

      expect(mockedPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      expect(user).toBeNull();
    });



    it('should throw an error if the database query fails', async () => {
      const email = 'fail@example.com';
      const dbError = new Error('DB query failed');
      mockedPool.query.mockRejectedValueOnce(dbError);

      await expect(userRepository.findByEmail(email)).rejects.toThrow(
        `Database error: ${dbError.message}`
      );
    });
  });
});