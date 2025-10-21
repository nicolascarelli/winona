import { HttpErrorCode } from "./codes.enum";

export class UnauthorizedError extends Error {
  public readonly statusCode = HttpErrorCode.UNAUTHORIZED;

  constructor(message: string) {
    super(message);
  }
}