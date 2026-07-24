import { Request, Response } from 'express';
import { AIService } from '../services/aiService.js';

export class AIController {
  static async analyzeStartup(req: Request, res: Response) {
    try {
      const { startupId } = req.body;
      if (!startupId) {
        return res.status(400).json({
          success: false,
          error: { code: 'INVALID_INPUT', message: 'startupId is required' }
        });
      }
      const analysis = await AIService.analyzeStartup(startupId);
      return res.status(200).json({ success: true, data: analysis });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: err.message }
      });
    }
  }

  static async generateMemo(req: Request, res: Response) {
    try {
      const { startupId, investorId } = req.body;
      if (!startupId || !investorId) {
        return res.status(400).json({
          success: false,
          error: { code: 'INVALID_INPUT', message: 'startupId and investorId are required' }
        });
      }
      const memo = await AIService.generateMemo(startupId, investorId);
      return res.status(200).json({ success: true, data: memo });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: err.message }
      });
    }
  }

  static async dueDiligence(req: Request, res: Response) {
    try {
      const { startupId, question } = req.body;
      if (!startupId || !question) {
        return res.status(400).json({
          success: false,
          error: { code: 'INVALID_INPUT', message: 'startupId and question are required' }
        });
      }
      const result = await AIService.askDueDiligence(startupId, question);
      return res.status(200).json({ success: true, data: result });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: err.message }
      });
    }
  }
}
