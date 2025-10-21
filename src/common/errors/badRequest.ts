import { HttpErrorCode } from "./codes.enum";

export class BadRequestError extends Error {
  public readonly statusCode = HttpErrorCode.BAD_REQUEST;

  constructor(message: string) {
    super(message);
  }
}