import { HttpErrorCode } from "./codes.enum";

export class InternalServerError extends Error {
  public readonly statusCode = HttpErrorCode.INTERNAL_SERVER_ERROR;

  constructor(message: string) {
    super(message);
  }
}