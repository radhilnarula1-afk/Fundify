import { Request, Response } from 'express';
import { InvestorService } from '../services/investorService.js';
import { AIService } from '../services/aiService.js';

export class InvestorController {
  static async getMe(req: Request, res: Response) {
    try {
      if (!req.user?.id) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' }
        });
      }
      const investor = await InvestorService.getByUserId(req.user.id);
      if (!investor) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'No investor profile found' }
        });
      }
      return res.status(200).json({ success: true, data: investor });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: err.message }
      });
    }
  }

  static async createOrUpdate(req: Request, res: Response) {
    try {
      if (!req.user?.id) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' }
        });
      }
      const investor = await InvestorService.createOrUpdate(req.user.id, req.body);
      return res.status(200).json({ success: true, data: investor });
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_INPUT', message: err.message }
      });
    }
  }

  static async getMatches(req: Request, res: Response) {
    try {
      const startupId = (req.query.startupId as string) || 'startup-1';
      const matches = await AIService.getMatches(startupId);
      return res.status(200).json({ success: true, data: matches });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: err.message }
      });
    }
  }

  static async toggleWatchlist(req: Request, res: Response) {
    try {
      if (!req.user?.id) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' }
        });
      }
      const { startupId } = req.params;
      const result = await InvestorService.toggleWatchlist(req.user.id, startupId);
      return res.status(200).json({ success: true, data: result });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: err.message }
      });
    }
  }

  static async getWatchlist(req: Request, res: Response) {
    try {
      // An unauthenticated visitor simply has an empty watchlist.
      const watchlist = req.user?.id ? await InvestorService.getWatchlist(req.user.id) : [];
      return res.status(200).json({ success: true, data: watchlist });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: err.message }
      });
    }
  }
}
