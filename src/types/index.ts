export type UserRole = 'owner' | 'admin' | 'member';

export interface AppConfig {
  appName: string;
  tagline: string;
  welcomeMessage: string;
  icon: string;
  ownerName: string;
  ownerId: string;
  inviteOnly: boolean;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  phone?: string;
  email?: string;
  hidePhone?: boolean;
  badges?: string[];
  joinedAt: string;
}

export interface Member {
  userId: string;
  user: User;
  role: UserRole;
  mutedUntil?: string | null;
  joinedAt: string;
}

export interface Channel {
  id: string;
  name: string;
  description?: string;
  isDefault?: boolean;
}

export interface Reaction {
  emoji: string;
  count: number;
  users: string[];
}

export interface PollOption {
  id: string;
  text: string;
  votes: string[];
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  allowMultiple?: boolean;
  isAnonymous?: boolean;
  createdBy: string;
  createdAt: string;
}

export interface GroupEvent {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  location?: string;
  createdBy: string;
  goingUsers: string[];
  maybeUsers: string[];
  declinedUsers: string[];
}

export interface GroupTask {
  id: string;
  groupId: string;
  title: string;
  completed: boolean;
  assignedTo?: string;
  dueDate?: string;
  createdBy: string;
  createdAt?: string;
}

export interface GroupNote {
  id: string;
  groupId: string;
  title: string;
  content: string;
  updatedAt: string;
  updatedBy: string;
  updatedById?: string;
}

export interface ExpenseItem {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  paidBy: string;
  paidByName?: string;
  splitAmong: string[];
  createdAt: string;
}

export type MessageType =
  | 'text'
  | 'image'
  | 'video'
  | 'document'
  | 'voice'
  | 'poll'
  | 'event'
  | 'whiteboard'
  | 'system';

export interface Message {
  id: string;
  groupId: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  isBotMessage?: boolean;
  type: MessageType;
  text?: string;
  mediaUrl?: string;
  mediaName?: string;
  mediaSize?: string;
  audioDuration?: number;
  poll?: Poll;
  event?: GroupEvent;
  reactions: Reaction[];
  replyToId?: string;
  replyToMessage?: {
    id: string;
    senderName: string;
    text: string;
  };
  threadCount?: number;
  isEdited?: boolean;
  isPinned?: boolean;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  icon: string;
  description: string;
  isPublic: boolean;
  joinCode: string;
  inviteLink: string;
  category: 'Tech' | 'Gaming' | 'Education' | 'Sports' | 'Art' | 'General';
  ownerId: string;
  memberCount: number;
  members: Member[];
  channels: Channel[];
  pinnedMessageIds: string[];
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: 'mention' | 'pinned' | 'invite' | 'event' | 'poll';
  groupId: string;
  channelId?: string;
  createdAt: string;
  read: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'es' | 'hi' | 'fr' | 'de';
  hidePhone: boolean;
  muteAllNotifications: boolean;
  blockedUserIds: string[];
}
