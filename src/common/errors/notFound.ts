import { HttpErrorCode } from "./codes.enum";

export class NotFoundError extends Error {
  public readonly statusCode = HttpErrorCode.NOT_FOUND;

  constructor(message: string) {
    super(message);
  }
}