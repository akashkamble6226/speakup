
import { Request } from 'express';
import { JWTPayload } from 'jose';

export interface AuthenticatedRequest extends Request {
  user: JWTPayload & {
    sub: string;
    email?: string;
    user_metadata?: {
      name?: string;
      phone?: string;
    };
  };
}
