import { Request, Response } from "express";
import UserService from "../services/users";
import { HttpErrorCode } from "../common/errors/codes.enum";

export default class UsersController {
  constructor(private readonly userService: UserService) {}

  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      const userProfile = await this.userService.getProfile(userId);
      res.status(200).json(userProfile);
    } catch (error: any) {
      res
        .status(error.statusCode || HttpErrorCode.INTERNAL_SERVER_ERROR)
        .json({ error: error.message });
    }
  };
}