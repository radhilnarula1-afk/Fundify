import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma.js';

export interface AuthUser {
  id: string;
  email: string;
  role: 'FOUNDER' | 'INVESTOR' | 'ADMIN' | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function authContext(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.header('authorization') || '';

    let userId: string | null = null;
    let userRole: AuthUser['role'] = null;
    let userEmail: string = '';

    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const decoded = jwt.decode(token) as any;
        if (decoded) {
          userId = decoded.dbId || decoded.email || decoded.sub;
          userEmail = decoded.email || userId;
          userRole = decoded.role || null;
        }
      } catch (err) {
        console.error('Error decoding JWT token:', err);
      }
    }

    // Fall back to x-user-id header if Bearer token is missing or didn't yield a userId
    if (!userId) {
      const headerUserId = req.header('x-user-id');
      const headerRole = req.header('x-user-role');
      if (headerUserId) {
        userId = headerUserId;
        userEmail = headerUserId;
        userRole = (headerRole as AuthUser['role']) || null;
      }
    }

    if (userId) {
      // Look up real user in database to ensure role & ID are accurate
      const dbUser = await prisma.user.findFirst({
        where: { OR: [{ id: userId }, { email: userEmail || userId }] }
      });

      if (dbUser) {
        req.user = {
          id: dbUser.id,
          email: dbUser.email,
          role: (dbUser.role as AuthUser['role']) || userRole
        };
      } else {
        req.user = {
          id: userId,
          email: userEmail || userId,
          role: userRole
        };
      }
    }
  } catch (err) {
    console.error('Error in authContext middleware:', err);
  }

  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user?.id) {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHENTICATED', message: 'Authentication required to access this resource.' }
    });
  }
  next();
}

export function requireRole(...allowedRoles: Array<'FOUNDER' | 'INVESTOR' | 'ADMIN'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHENTICATED', message: 'Authentication required.' }
      });
    }

    if (!req.user.role || !allowedRoles.includes(req.user.role as any)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: `Access denied. This resource requires one of the following roles: ${allowedRoles.join(', ')}.`
        }
      });
    }

    next();
  };
}
