import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { verify, JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private configService: ConfigService) {}

  use(req: Request, res: Response, next: NextFunction) {
    try {
      // Extract token from custom auth-token header
      const token = req.headers['auth-token'];
      
      if (!token) {
        throw new UnauthorizedException('No auth-token header found');
      }

      // Get JWT secret from environment
      const secret = this.configService.get<string>('JWT_SECRET');

      if (!secret) {
        throw new Error('JWT_SECRET is not configured');
      }

      // Decode and verify the token
      const decoded = verify(token as string, secret) as any;

      // Extract userId from decoded token
      if (!decoded.userId) {
        throw new UnauthorizedException('Invalid token: userId not found');
      }

      // Inject user information into the request object
      (req as any).user = {
        userId: decoded.userId,
        ...decoded
      };

      next();
    } catch (error) {
      if (error instanceof JsonWebTokenError) {
        throw new UnauthorizedException('Invalid token');
      } else if (error instanceof TokenExpiredError) {
        throw new UnauthorizedException('Token has expired');
      }
      throw error;
    }
  }
}
