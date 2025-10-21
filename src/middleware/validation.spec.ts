import { Request, Response, NextFunction } from 'express';
import { IsString, IsEmail, IsNotEmpty } from 'class-validator';
import { validationMiddleware } from './validation';

class TestDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;
}

const mockRequest = {
  body: {},
} as Request;

const mockResponse = {
  status: jest.fn().mockReturnThis(),
  json: jest.fn(),
} as unknown as Response;

const mockNext: NextFunction = jest.fn();

describe('Validation Middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should call next() if validation is successful', async () => {
    mockRequest.body = {
      email: 'test@example.com',
      name: 'John Doe',
    };
    const middleware = validationMiddleware(TestDto);

    await middleware(mockRequest, mockResponse, mockNext);

    expect(mockNext).toHaveBeenCalledTimes(1);
    expect(mockResponse.status).not.toHaveBeenCalled();
    expect(mockResponse.json).not.toHaveBeenCalled();
  });

  it('should return a 400 error if validation fails', async () => {
    mockRequest.body = {
      email: 'not-an-email',
    };
    const middleware = validationMiddleware(TestDto);

    await middleware(mockRequest, mockResponse, mockNext);

    expect(mockNext).not.toHaveBeenCalled();
    expect(mockResponse.status).toHaveBeenCalledWith(400);
    expect(mockResponse.json).toHaveBeenCalledWith({
      errors: [
        'email must be an email',
        'name should not be empty',
        'name must be a string',
      ],
    });
  });

  it('should return a 400 error if the body is empty', async () => {
    mockRequest.body = {};
    const middleware = validationMiddleware(TestDto);

    await middleware(mockRequest, mockResponse, mockNext);

    expect(mockNext).not.toHaveBeenCalled();
    expect(mockResponse.status).toHaveBeenCalledWith(400);
    expect(mockResponse.json).toHaveBeenCalledWith({
      errors: [
        'email must be an email',
        'name should not be empty',
        'name must be a string',
      ],
    });
  });
});