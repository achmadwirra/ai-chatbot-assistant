export type Role = 'USER' | 'ASSISTANT' | 'SYSTEM';

export interface Message {
  id: string;
  role: Role;
  content: string;
  tokenCount: number;
  conversationId: string;
}

export interface Conversation {
  id: string;
  title: string;
  model: string;
  deletedAt?: Date | null;
  userId: string;
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
}

export interface AIProvider {
  streamChat(messages: Message[]): AsyncGenerator<string>;
}
