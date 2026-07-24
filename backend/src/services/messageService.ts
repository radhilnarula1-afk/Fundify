import { DirectMessage, ConversationSummary } from '@fundify/shared';
import { MOCK_MESSAGES } from '../fixtures/mockData.js';
import fs from 'fs';
import path from 'path';
import { getIO } from '../index.js';
import { StartupService } from './startupService.js';
import { prisma } from '../prisma.js';

/** Turn a raw participant id (often an email) into a human-friendly label. */
function humanizeId(id: string): string {
  if (id.includes('@')) {
    const local = id.split('@')[0];
    return local
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase())
      .trim();
  }
  return id;
}

const DATA_FILE = path.join(process.cwd(), 'data', 'messages.json');

function loadMessages(): DirectMessage[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    }
  } catch (err) {
    console.error('Error loading messages.json:', err);
  }
  return [...MOCK_MESSAGES];
}

function saveMessages(list: DirectMessage[]) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving messages.json:', err);
  }
}

let messagesStore: DirectMessage[] = loadMessages();

export class MessageService {
  static async getConversations(userId: string): Promise<ConversationSummary[]> {
    const userMessages = messagesStore.filter(m => m.senderId === userId || m.recipientId === userId);
    
    // Group by counterparty
    const counterparties = new Map<string, DirectMessage[]>();
    for (const msg of userMessages) {
      const otherId = msg.senderId === userId ? msg.recipientId : msg.senderId;
      if (!counterparties.has(otherId)) {
        counterparties.set(otherId, []);
      }
      counterparties.get(otherId)!.push(msg);
    }

    const summaries: ConversationSummary[] = [];
    for (const [otherId, msgs] of counterparties.entries()) {
      msgs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      const lastMsg = msgs[0];
      const unreadCount = msgs.filter(m => m.recipientId === userId && !m.read).length;

      let name = humanizeId(otherId);
      let startupName: string | undefined;
      let role: string = 'FOUNDER';

      // Prefer the real registered user record for the display name/role.
      try {
        const user = await prisma.user.findUnique({ where: { id: otherId } });
        if (user) {
          if (user.name) name = user.name;
          if (user.role) role = user.role;
        }
      } catch {
        // DB unavailable — fall back to humanized id below.
      }

      // If this counterparty owns a startup (or the thread references one), surface it.
      try {
        const allStartups = await StartupService.getAll({ publishedOnly: false });
        const matched = allStartups.find(s => s.ownerId === otherId || s.id === lastMsg.startupId);
        if (matched) {
          startupName = matched.companyName;
          if (!name || name === humanizeId(otherId)) name = `${matched.companyName} (Founder)`;
        }
      } catch {
        // ignore lookup failure
      }

      summaries.push({
        participantId: otherId,
        participantName: name,
        participantRole: role,
        startupId: lastMsg.startupId,
        startupName,
        lastMessage: lastMsg,
        unreadCount
      });
    }

    return summaries;
  }

  static async getThread(userId: string, recipientId: string): Promise<DirectMessage[]> {
    const thread = messagesStore.filter(
      m => (m.senderId === userId && m.recipientId === recipientId) ||
           (m.senderId === recipientId && m.recipientId === userId)
    );

    thread.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    return thread;
  }

  static async send(senderId: string, recipientId: string, content: string, startupId?: string): Promise<DirectMessage> {
    const newMsg: DirectMessage = {
      id: `msg-${Date.now()}`,
      senderId,
      recipientId,
      startupId,
      content,
      read: false,
      createdAt: new Date().toISOString()
    };

    messagesStore.push(newMsg);
    saveMessages(messagesStore);

    // Broadcast message payload to sender and recipient channels in real-time
    try {
      const io = getIO();
      if (io) {
        io.to(recipientId).emit('message', newMsg);
        io.to(senderId).emit('message', newMsg);
      }
    } catch (err) {
      console.error('Failed to broadcast real-time message via Socket.io:', err);
    }

    return newMsg;
  }
}
