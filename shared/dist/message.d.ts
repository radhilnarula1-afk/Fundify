export interface DirectMessage {
    id: string;
    senderId: string;
    recipientId: string;
    startupId?: string;
    content: string;
    read: boolean;
    createdAt: string;
}
export interface ConversationSummary {
    participantId: string;
    participantName: string;
    participantRole: string;
    startupId?: string;
    startupName?: string;
    lastMessage?: DirectMessage;
    unreadCount: number;
}
