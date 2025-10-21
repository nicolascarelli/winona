import { LoginResponseDto } from "../dtos/login.response";

export default interface AuthUseCases {
  register(email: string, password: string): Promise<void>;
  login(email: string, password: string): Promise<LoginResponseDto>;
}