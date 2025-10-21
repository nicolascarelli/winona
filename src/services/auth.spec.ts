import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import AuthService from "./auth";
import UserService from "./user";
import { UserRepository } from "../interfaces/user.repository";
import { BadRequestError } from "../common/errors/badRequest";
import { UnauthorizedError } from "../common/errors/unauthorized";
import { User } from "../models/user";
import { LoginResponseDto } from "../dtos/login.response";

jest.mock("bcrypt");
jest.mock("jsonwebtoken");
jest.mock("./user");

const mockUserRepository: jest.Mocked<UserRepository> = {
  create: jest.fn(),
  findByEmail: jest.fn(),
};

const mockUserService: jest.Mocked<UserService> = new UserService(
  mockUserRepository
) as jest.Mocked<UserService>;
mockUserService.findByEmail = jest.fn();

const mockedBcryptHash = bcrypt.hash as jest.Mock;
const mockedBcryptCompare = bcrypt.compare as jest.Mock;
const mockedJwtSign = jwt.sign as jest.Mock;

describe("AuthService", () => {
  let authService: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    authService = new AuthService(mockUserRepository, mockUserService);
  });

  describe("register", () => {
    const email = "test@example.com";
    const password = "password123";
    const hashedPassword = "hashedpassword";

    it("should create a new user if the email does not exist", async () => {
      mockUserService.findByEmail.mockResolvedValue(null);
      mockedBcryptHash.mockResolvedValue(hashedPassword);

      await authService.register(email, password);

      expect(mockUserService.findByEmail).toHaveBeenCalledWith(email);
      expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
      expect(mockUserRepository.create).toHaveBeenCalledWith(
        email,
        hashedPassword
      );
    });

    it("should throw a BadRequestError when a user already exists", async () => {
      const existingUser: User = {
        id: "1",
        email,
        password: "oldhashedpassword",
        created_at: new Date(),
      };
      mockUserService.findByEmail.mockResolvedValue(existingUser);

      const registerPromise = authService.register(email, password);

      await expect(registerPromise).rejects.toThrow(BadRequestError);
      await expect(registerPromise).rejects.toThrow(
        "User already exists with this email."
      );
      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });

    it("should re-throw the original error if findByEmail fails", async () => {
      const dbError = new Error("DB connection failed");
      mockUserService.findByEmail.mockRejectedValue(dbError);

      await expect(authService.register(email, password)).rejects.toThrow(
        dbError
      );
    });
  });

  describe("login", () => {
    const email = "test@example.com";
    const password = "password123";
    const mockUser: User = {
      id: "123-abc",
      email,
      password: "hashedpassword",
      created_at: new Date(),
    };
    const mockToken = "mock-jwt-token";

    it("should return a token if login is successful", async () => {
      mockUserService.findByEmail.mockResolvedValue(mockUser);
      mockedBcryptCompare.mockResolvedValue(true);
      mockedJwtSign.mockReturnValue(mockToken);

      const result = await authService.login(email, password);

      expect(mockUserService.findByEmail).toHaveBeenCalledWith(email);
      expect(mockedBcryptCompare).toHaveBeenCalledWith(
        password,
        mockUser.password
      );
      expect(mockedJwtSign).toHaveBeenCalled();
      expect(result).toEqual({ token: mockToken });
    });

    it("should throw an UnauthorizedError if user is not found", async () => {
      mockUserService.findByEmail.mockResolvedValue(null);

      const loginPromise = authService.login(email, password);

      await expect(loginPromise).rejects.toThrow(UnauthorizedError);
      await expect(loginPromise).rejects.toThrow("Invalid credentials");
    });

    it("should throw an UnauthorizedError if password does not match", async () => {
      mockUserService.findByEmail.mockResolvedValue(mockUser);
      mockedBcryptCompare.mockResolvedValue(false);

      const loginPromise = authService.login(email, password);

      await expect(loginPromise).rejects.toThrow(UnauthorizedError);
      await expect(loginPromise).rejects.toThrow("Invalid credentials");
    });

    it("should re-throw the original error if findByEmail fails", async () => {
      const dbError = new Error("DB connection failed");
      mockUserService.findByEmail.mockRejectedValue(dbError);

      await expect(authService.login(email, password)).rejects.toThrow(dbError);
    });
  });
});