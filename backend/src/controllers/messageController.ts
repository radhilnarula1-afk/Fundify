import { Request, Response } from 'express';
import { MessageService } from '../services/messageService.js';

export class MessageController {
  static async getConversations(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHENTICATED', message: 'Authentication required.' }
        });
      }
      const summaries = await MessageService.getConversations(userId);
      return res.status(200).json({ success: true, data: summaries });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: err.message }
      });
    }
  }

  static async getThread(req: Request, res: Response) {
    try {
      const { recipientId } = req.params;
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHENTICATED', message: 'Sign in required.' }
        });
      }
      const thread = await MessageService.getThread(userId, recipientId);
      return res.status(200).json({ success: true, data: thread });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: err.message }
      });
    }
  }

  static async send(req: Request, res: Response) {
    try {
      const { recipientId, content, startupId } = req.body;
      const senderId = req.user?.id;
      if (!senderId) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHENTICATED', message: 'Sign in required to send messages.' }
        });
      }
      if (!recipientId || !content) {
        return res.status(400).json({
          success: false,
          error: { code: 'INVALID_INPUT', message: 'recipientId and content are required' }
        });
      }
      const sent = await MessageService.send(senderId, recipientId, content, startupId);
      return res.status(201).json({ success: true, data: sent });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: { code: 'SERVER_ERROR', message: err.message }
      });
    }
  }
}
