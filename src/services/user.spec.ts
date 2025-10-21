import { NotFoundError } from "../common/errors/notFound";
import { ProfileResponseDto } from "../dtos/profile.response";
import { UserRepository } from "../interfaces/user.repository";
import { User } from "../models/user";
import UsersService from "./users";

const mockUserRepository: jest.Mocked<UserRepository> = {
  create: jest.fn(),
  findByEmail: jest.fn(),
  findById: jest.fn(),
};

describe("UsersService", () => {
  let usersService: UsersService;

  beforeEach(() => {
    jest.clearAllMocks();
    usersService = new UsersService(mockUserRepository);
  });

  describe("findByEmail", () => {
    const email = "test@example.com";

    it("should call the user repository with the correct email", async () => {
      await usersService.findByEmail(email);
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(email);
    });

    it("should return the user object when a user is found", async () => {
      const mockUser: User = {
        id: "123-abc",
        email,
        password: "hashedpassword",
        created_at: new Date(),
      };
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      const result = await usersService.findByEmail(email);

      expect(result).toEqual(mockUser);
    });

    it("should return null when no user is found", async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      const result = await usersService.findByEmail(email);

      expect(result).toBeNull();
    });

    it("should re-throw an error if the repository throws an error", async () => {
      const dbError = new Error("Database connection failed");
      mockUserRepository.findByEmail.mockRejectedValue(dbError);

      await expect(usersService.findByEmail(email)).rejects.toThrow(dbError);
    });
  });

  describe("getProfile", () => {
    const userId = "123-abc";
    const mockUser: User = {
      id: userId,
      email: "test@example.com",
      password: "hashedpassword",
      created_at: new Date(),
    };

    it("should return a profile DTO when a user is found", async () => {
      mockUserRepository.findById.mockResolvedValue(mockUser);

      const result = await usersService.getProfile(userId);

      const expectedProfile: ProfileResponseDto = {
        id: mockUser.id,
        email: mockUser.email,
        created_at: mockUser.created_at,
      };

      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(expectedProfile);
      expect(result).not.toHaveProperty("password");
    });

    it("should throw a NotFoundError when no user is found", async () => {
      mockUserRepository.findById.mockResolvedValue(null);

      const getProfilePromise = usersService.getProfile(userId);

      await expect(getProfilePromise).rejects.toThrow(NotFoundError);
      await expect(getProfilePromise).rejects.toThrow("User not found");
    });

    it("should re-throw an error if the repository throws an error", async () => {
      const dbError = new Error("Database connection failed");
      mockUserRepository.findById.mockRejectedValue(dbError);

      await expect(usersService.getProfile(userId)).rejects.toThrow(dbError);
    });
  });
});