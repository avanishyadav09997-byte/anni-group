import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  writeBatch,
  serverTimestamp,
  increment,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  testConnection,
  handleFirestoreError,
  OperationType,
  APP_OWNER_EMAIL,
  generateDocId,
  generateJoinCode,
  DEFAULT_AVATAR,
  formatFriendlyFirebaseError,
} from '../lib/firebase';
import {
  AppConfig,
  User,
  Group,
  Message,
  NotificationItem,
  AppSettings,
  Poll,
  GroupEvent,
  GroupTask,
  GroupNote,
  ExpenseItem,
  Member,
  Channel,
} from '../types';

const DEFAULT_APP_CONFIG: AppConfig = {
  appName: 'Avni group',
  tagline: 'Private Groups for People Connected With You',
  welcomeMessage:
    'Welcome! Sign in with Google and enter your group invite code—or create a group—to connect with everyone in real time.',
  icon: '👥',
  ownerName: 'Community Owner',
  ownerId: '',
  inviteOnly: false,
  updatedAt: new Date().toISOString(),
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  language: 'en',
  hidePhone: true,
  muteAllNotifications: false,
  blockedUserIds: [],
};

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as any).toDate === 'function') {
    return (val as any).toDate().toISOString();
  }
  return new Date().toISOString();
}

function buildInviteLink(joinCode: string): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/?join=${joinCode}`;
  }
  return `/?join=${joinCode}`;
}

export function extractJoinCode(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const queryMatch = trimmed.match(/[?&]join=([a-zA-Z0-9]+)/i);
  if (queryMatch) return queryMatch[1].toUpperCase();
  const pathMatch = trimmed.match(/\/j\/([a-zA-Z0-9]+)/i);
  if (pathMatch) return pathMatch[1].toUpperCase();
  return trimmed.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

interface AppContextType {
  authReady: boolean;
  isAuthenticated: boolean;
  isAppOwner: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithGoogle: () => Promise<boolean>;
  logoutUser: () => Promise<void>;

  appConfig: AppConfig;
  updateAppConfig: (updates: Partial<Pick<AppConfig, 'appName' | 'tagline' | 'welcomeMessage' | 'icon' | 'ownerName' | 'inviteOnly'>>) => Promise<void>;

  currentUser: User;
  updateProfile: (updated: Partial<Pick<User, 'name' | 'bio' | 'phone'>>) => Promise<void>;

  groups: Group[];
  publicGroups: Group[];
  fetchPublicGroups: () => Promise<void>;
  activeGroupId: string | null;
  activeGroup: Group | null;
  setActiveGroupId: (id: string | null) => void;

  activeChannelId: string | null;
  activeChannel: Channel | null;
  setActiveChannelId: (id: string | null) => void;

  messages: Message[];
  activeGroupMessages: Message[];
  activeChannelMessages: Message[];
  sendMessage: (msg: Partial<Message>) => Promise<Message | null>;
  editMessage: (messageId: string, newText: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  addReaction: (messageId: string, emoji: string) => Promise<void>;
  togglePinMessage: (messageId: string) => Promise<void>;

  // Group Operations
  createGroup: (groupData: {
    name: string;
    icon: string;
    description: string;
    category: Group['category'];
    isPublic: boolean;
  }) => Promise<Group>;
  joinGroupCode: (code: string) => Promise<{ ok: boolean; error?: string; groupId?: string }>;
  leaveGroup: (groupId: string) => Promise<void>;
  deleteGroup: (groupId: string) => Promise<void>;
  updateGroupSettings: (groupId: string, settings: Partial<Pick<Group, 'name' | 'description' | 'icon' | 'isPublic' | 'category'>>) => Promise<void>;
  addChannel: (groupId: string, name: string, description?: string) => Promise<void>;
  removeChannel: (groupId: string, channelId: string) => Promise<void>;
  removeMember: (groupId: string, userId: string) => Promise<void>;
  toggleMemberRole: (groupId: string, userId: string) => Promise<void>;
  muteMember: (groupId: string, userId: string, until: string | null) => Promise<void>;

  // Tools & Widgets
  polls: Poll[];
  votePoll: (messageId: string, optionId: string) => Promise<void>;
  createPoll: (question: string, options: string[], allowMultiple?: boolean) => Promise<void>;

  events: GroupEvent[];
  rsvpEvent: (messageId: string, status: 'going' | 'maybe' | 'declined') => Promise<void>;
  createEvent: (title: string, description: string, dateTime: string, location?: string) => Promise<void>;

  tasks: GroupTask[];
  addTask: (title: string, assignedTo?: string, dueDate?: string) => Promise<void>;
  toggleTask: (taskId: string) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;

  notes: GroupNote[];
  saveNote: (id: string | null, title: string, content: string) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;

  expenses: ExpenseItem[];
  addExpense: (title: string, amount: number, splitAmong: string[]) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;

  // Voice & Video Call Room
  isInVoiceRoom: boolean;
  isMicMuted: boolean;
  isCameraOn: boolean;
  isScreenSharing: boolean;
  toggleVoiceRoom: () => void;
  toggleMic: () => void;
  toggleCamera: () => void;
  toggleScreenShare: () => void;

  // AI Assistant
  callGroupBot: (prompt: string) => Promise<void>;
  summarizeActiveChannel: () => Promise<string>;

  // Search & Navigation
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeTab: 'chat' | 'media' | 'members' | 'tools' | 'info';
  setActiveTab: (tab: 'chat' | 'media' | 'members' | 'tools' | 'info') => void;

  // Pending invite code from URL
  pendingJoinCode: string | null;
  clearPendingJoinCode: () => void;

  // Notifications & Settings
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => Promise<void>;
  clearNotifications: () => Promise<void>;
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
  toast: { type: 'success' | 'error'; message: string } | null;
  clearToast: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const EMPTY_USER: User = {
  id: '',
  name: 'Guest',
  avatar: DEFAULT_AVATAR,
  bio: '',
  badges: [],
  joinedAt: new Date().toISOString(),
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User>(EMPTY_USER);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [appConfig, setAppConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);

  const [groups, setGroups] = useState<Group[]>([]);
  const [publicGroups, setPublicGroups] = useState<Group[]>([]);
  const [activeGroupId, setActiveGroupIdState] = useState<string | null>(null);
  const [activeChannelId, setActiveChannelIdState] = useState<string | null>(null);

  const [activeMembers, setActiveMembers] = useState<Member[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<GroupTask[]>([]);
  const [notes, setNotes] = useState<GroupNote[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [isInVoiceRoom, setIsInVoiceRoom] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | 'media' | 'members' | 'tools' | 'info'>('chat');
  const [pendingJoinCode, setPendingJoinCode] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const join = params.get('join');
      return join ? extractJoinCode(join) : null;
    }
    return null;
  });

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  const isAuthenticated = !!firebaseUser;
  const uid = firebaseUser?.uid || null;
  const isAppOwner =
    !!firebaseUser &&
    firebaseUser.emailVerified &&
    firebaseUser.email?.toLowerCase() === APP_OWNER_EMAIL.toLowerCase();

  // Startup connectivity probe
  useEffect(() => {
    testConnection();
  }, []);

  // Theme class sync
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  // Auth state subscription & initial profile bootstrap
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        setCurrentUser(EMPTY_USER);
        setGroups([]);
        setPublicGroups([]);
        setActiveGroupIdState(null);
        setActiveChannelIdState(null);
        setActiveMembers([]);
        setMessages([]);
        setTasks([]);
        setNotes([]);
        setExpenses([]);
        setNotifications([]);
        setAuthReady(true);
        return;
      }

      try {
        const publicRef = doc(db, 'users', fbUser.uid);
        const privateRef = doc(db, 'usersPrivate', fbUser.uid);
        const [publicSnap, privateSnap] = await Promise.all([
          getDoc(publicRef),
          getDoc(privateRef),
        ]);

        const fallbackName = (fbUser.displayName || fbUser.email?.split('@')[0] || 'Member').slice(0, 80);
        const fallbackAvatar = (fbUser.photoURL || DEFAULT_AVATAR).slice(0, 500);
        const isOwnerAccount =
          fbUser.emailVerified && fbUser.email?.toLowerCase() === APP_OWNER_EMAIL.toLowerCase();

        if (!publicSnap.exists()) {
          const newPublic = {
            id: fbUser.uid,
            name: fallbackName,
            avatar: fallbackAvatar,
            bio: isOwnerAccount ? 'Community Owner & Admin' : 'Connected Member',
            badges: isOwnerAccount ? ['Owner'] : [],
            joinedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(publicRef, newPublic);
          setCurrentUser({
            id: fbUser.uid,
            name: fallbackName,
            avatar: fallbackAvatar,
            bio: newPublic.bio,
            badges: newPublic.badges,
            email: fbUser.email || undefined,
            joinedAt: new Date().toISOString(),
          });
        } else {
          const data = publicSnap.data();
          setCurrentUser({
            id: data.id,
            name: data.name || fallbackName,
            avatar: data.avatar || fallbackAvatar,
            bio: data.bio || '',
            badges: Array.isArray(data.badges) ? data.badges : [],
            email: fbUser.email || undefined,
            joinedAt: toIsoString(data.joinedAt),
          });
        }

        if (!privateSnap.exists()) {
          const newPrivate = {
            id: fbUser.uid,
            email: (fbUser.email || '').slice(0, 200),
            phone: '',
            hidePhone: true,
            theme: 'dark' as const,
            language: 'en' as const,
            muteAllNotifications: false,
            blockedUserIds: [] as string[],
            updatedAt: serverTimestamp(),
          };
          await setDoc(privateRef, newPrivate);
          setSettings(DEFAULT_SETTINGS);
        } else {
          const pData = privateSnap.data();
          setSettings({
            theme: pData.theme || 'dark',
            language: pData.language || 'en',
            hidePhone: typeof pData.hidePhone === 'boolean' ? pData.hidePhone : true,
            muteAllNotifications: !!pData.muteAllNotifications,
            blockedUserIds: Array.isArray(pData.blockedUserIds) ? pData.blockedUserIds : [],
          });
          setCurrentUser((prev) => ({
            ...prev,
            phone: pData.phone || '',
            hidePhone: typeof pData.hidePhone === 'boolean' ? pData.hidePhone : true,
          }));
        }
      } catch (err) {
        console.error('Failed to initialize user profile:', err);
        showToast('error', formatFriendlyFirebaseError(err));
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, [showToast]);

  // Live Community Branding Config listener
  useEffect(() => {
    if (!authReady || !uid) return;
    const configRef = doc(db, 'appConfig', 'community');
    const unsubscribe = onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setAppConfig({
            appName: data.appName || DEFAULT_APP_CONFIG.appName,
            tagline: data.tagline || DEFAULT_APP_CONFIG.tagline,
            welcomeMessage: data.welcomeMessage || DEFAULT_APP_CONFIG.welcomeMessage,
            icon: data.icon || DEFAULT_APP_CONFIG.icon,
            ownerName: data.ownerName || DEFAULT_APP_CONFIG.ownerName,
            ownerId: data.ownerId || '',
            inviteOnly: !!data.inviteOnly,
            updatedAt: toIsoString(data.updatedAt),
          });
          if (typeof document !== 'undefined') {
            document.title = `${data.appName || 'Avni group'} — Community Groups`;
          }
        }
      },
      (err) => {
        console.error('Config read error:', err);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  // Subscribe to user's joined group memberships index
  useEffect(() => {
    if (!authReady || !uid) return;
    const path = `users/${uid}/memberships`;
    const q = query(collection(db, path), limit(50));
    const unsubscribe = onSnapshot(
      q,
      async (snapshot) => {
        const groupIds = snapshot.docs.map((d) => d.id);
        if (groupIds.length === 0) {
          setGroups([]);
          setActiveGroupIdState(null);
          return;
        }

        const fetched: Group[] = [];
        await Promise.all(
          groupIds.map(async (gId) => {
            try {
              const gSnap = await getDoc(doc(db, 'groups', gId));
              if (!gSnap.exists()) return;
              const d = gSnap.data();
              fetched.push({
                id: d.id,
                name: d.name,
                icon: d.icon || '👥',
                description: d.description || '',
                isPublic: !!d.isPublic,
                joinCode: d.joinCode,
                inviteLink: buildInviteLink(d.joinCode),
                category: d.category || 'General',
                ownerId: d.ownerId,
                memberCount: typeof d.memberCount === 'number' ? d.memberCount : 1,
                members: [],
                channels: Array.isArray(d.channels) ? d.channels : [],
                pinnedMessageIds: Array.isArray(d.pinnedMessageIds) ? d.pinnedMessageIds : [],
                createdAt: toIsoString(d.createdAt),
              });
            } catch (err) {
              console.warn('Could not load group', gId, err);
            }
          })
        );

        fetched.sort((a, b) => a.name.localeCompare(b.name));
        setGroups(fetched);

        setActiveGroupIdState((prev) => {
          if (prev && fetched.some((g) => g.id === prev)) return prev;
          const saved = localStorage.getItem('gv_active_group');
          if (saved && fetched.some((g) => g.id === saved)) return saved;
          return fetched[0]?.id || null;
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  // Subscribe to user's private notifications
  useEffect(() => {
    if (!authReady || !uid) return;
    const path = `users/${uid}/notifications`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(30));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: NotificationItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id,
            title: data.title,
            body: data.body,
            type: data.type,
            groupId: data.groupId,
            channelId: data.channelId,
            read: !!data.read,
            createdAt: toIsoString(data.createdAt),
          };
        });
        setNotifications(list);
      },
      (error) => {
        console.warn('Notifications listener error:', error);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  // Live listener for active group document (channels, name, pins, memberCount)
  useEffect(() => {
    if (!authReady || !uid || !activeGroupId) {
      setActiveMembers([]);
      setMessages([]);
      setTasks([]);
      setNotes([]);
      setExpenses([]);
      return;
    }

    localStorage.setItem('gv_active_group', activeGroupId);
    const groupPath = `groups/${activeGroupId}`;
    const unsubGroup = onSnapshot(
      doc(db, 'groups', activeGroupId),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        const updatedGroup: Group = {
          id: d.id,
          name: d.name,
          icon: d.icon || '👥',
          description: d.description || '',
          isPublic: !!d.isPublic,
          joinCode: d.joinCode,
          inviteLink: buildInviteLink(d.joinCode),
          category: d.category || 'General',
          ownerId: d.ownerId,
          memberCount: typeof d.memberCount === 'number' ? d.memberCount : 1,
          members: [],
          channels: Array.isArray(d.channels) ? d.channels : [],
          pinnedMessageIds: Array.isArray(d.pinnedMessageIds) ? d.pinnedMessageIds : [],
          createdAt: toIsoString(d.createdAt),
        };
        setGroups((prev) => {
          const exists = prev.some((g) => g.id === updatedGroup.id);
          if (!exists) return [...prev, updatedGroup];
          return prev.map((g) =>
            g.id === updatedGroup.id ? { ...updatedGroup, members: g.members } : g
          );
        });
        setActiveChannelIdState((prevCh) => {
          if (prevCh && updatedGroup.channels.some((c) => c.id === prevCh)) return prevCh;
          return updatedGroup.channels[0]?.id || null;
        });
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, groupPath);
      }
    );

    // Members listener
    const membersPath = `groups/${activeGroupId}/members`;
    const unsubMembers = onSnapshot(
      query(collection(db, membersPath), limit(100)),
      (snap) => {
        const mems: Member[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            userId: d.userId,
            role: d.role,
            mutedUntil: d.mutedUntil || null,
            joinedAt: toIsoString(d.joinedAt),
            user: {
              id: d.userId,
              name: d.name || 'Member',
              avatar: d.avatar || DEFAULT_AVATAR,
              bio: d.bio || '',
              joinedAt: toIsoString(d.joinedAt),
            },
          };
        });
        setActiveMembers(mems);
        setGroups((prev) =>
          prev.map((g) => (g.id === activeGroupId ? { ...g, members: mems } : g))
        );
      },
      (err) => {
        console.warn('Members listener error:', err);
      }
    );

    // Messages listener (live real-time sync, bounded to latest 150)
    const msgPath = `groups/${activeGroupId}/messages`;
    const unsubMessages = onSnapshot(
      query(collection(db, msgPath), orderBy('createdAt', 'asc'), limit(150)),
      (snap) => {
        const msgs: Message[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: d.id,
            groupId: d.groupId,
            channelId: d.channelId,
            senderId: d.senderId,
            senderName: d.senderName,
            senderAvatar: d.senderAvatar || DEFAULT_AVATAR,
            isBotMessage: !!d.isBotMessage,
            type: d.type,
            text: d.text,
            mediaUrl: d.mediaUrl,
            mediaName: d.mediaName,
            mediaSize: d.mediaSize,
            audioDuration: d.audioDuration,
            poll: d.poll,
            event: d.event,
            reactions: Array.isArray(d.reactions) ? d.reactions : [],
            replyToId: d.replyToId,
            replyToMessage: d.replyToMessage,
            isEdited: !!d.isEdited,
            isPinned: !!d.isPinned,
            createdAt: toIsoString(d.createdAt),
          };
        });
        setMessages(msgs);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, msgPath);
      }
    );

    // Tasks listener
    const tasksPath = `groups/${activeGroupId}/tasks`;
    const unsubTasks = onSnapshot(
      query(collection(db, tasksPath), orderBy('createdAt', 'desc'), limit(50)),
      (snap) => {
        setTasks(
          snap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: d.id,
              groupId: d.groupId,
              title: d.title,
              completed: !!d.completed,
              assignedTo: d.assignedTo,
              dueDate: d.dueDate,
              createdBy: d.createdBy,
              createdAt: toIsoString(d.createdAt),
            };
          })
        );
      },
      (err) => console.warn('Tasks listener error:', err)
    );

    // Notes listener
    const notesPath = `groups/${activeGroupId}/notes`;
    const unsubNotes = onSnapshot(
      query(collection(db, notesPath), orderBy('updatedAt', 'desc'), limit(50)),
      (snap) => {
        setNotes(
          snap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: d.id,
              groupId: d.groupId,
              title: d.title,
              content: d.content,
              updatedBy: d.updatedBy,
              updatedById: d.updatedById,
              updatedAt: toIsoString(d.updatedAt),
            };
          })
        );
      },
      (err) => console.warn('Notes listener error:', err)
    );

    // Expenses listener
    const expPath = `groups/${activeGroupId}/expenses`;
    const unsubExpenses = onSnapshot(
      query(collection(db, expPath), orderBy('createdAt', 'desc'), limit(50)),
      (snap) => {
        setExpenses(
          snap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: d.id,
              groupId: d.groupId,
              title: d.title,
              amount: Number(d.amount) || 0,
              paidBy: d.paidBy,
              paidByName: d.paidByName,
              splitAmong: Array.isArray(d.splitAmong) ? d.splitAmong : [],
              createdAt: toIsoString(d.createdAt),
            };
          })
        );
      },
      (err) => console.warn('Expenses listener error:', err)
    );

    return () => {
      unsubGroup();
      unsubMembers();
      unsubMessages();
      unsubTasks();
      unsubNotes();
      unsubExpenses();
    };
  }, [authReady, uid, activeGroupId]);

  const activeGroup = groups.find((g) => g.id === activeGroupId) || null;
  const activeGroupWithMembers: Group | null = activeGroup
    ? { ...activeGroup, members: activeMembers.length > 0 ? activeMembers : activeGroup.members }
    : null;
  const activeChannel =
    activeGroupWithMembers?.channels.find((c) => c.id === activeChannelId) ||
    activeGroupWithMembers?.channels[0] ||
    null;

  const activeGroupMessages = messages.filter((m) => m.groupId === activeGroupId);
  const activeChannelMessages = messages.filter(
    (m) => m.groupId === activeGroupId && m.channelId === (activeChannel?.id || activeChannelId)
  );

  const setActiveGroupId = useCallback(
    (groupId: string | null) => {
      setActiveGroupIdState(groupId);
      if (groupId) {
        const g = groups.find((group) => group.id === groupId);
        if (g && g.channels.length > 0) {
          setActiveChannelIdState(g.channels[0].id);
        }
      }
      setActiveTab('chat');
    },
    [groups]
  );

  const setActiveChannelId = useCallback((channelId: string | null) => {
    setActiveChannelIdState(channelId);
    setActiveTab('chat');
  }, []);

  // Auth Actions
  const loginWithGoogle = async (): Promise<boolean> => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err) {
      const friendly = formatFriendlyFirebaseError(err);
      setAuthError(friendly);
      return false;
    }
  };

  const logoutUser = async () => {
    await signOut(auth);
  };

  // Community Owner Branding Config
  const updateAppConfig = async (
    updates: Partial<
      Pick<AppConfig, 'appName' | 'tagline' | 'welcomeMessage' | 'icon' | 'ownerName' | 'inviteOnly'>
    >
  ) => {
    if (!uid || !isAppOwner) {
      showToast('error', 'Only the app owner can update community branding.');
      return;
    }
    const next = {
      appName: (updates.appName ?? appConfig.appName).trim().slice(0, 60) || 'Avni group',
      tagline: (updates.tagline ?? appConfig.tagline).trim().slice(0, 120),
      welcomeMessage: (updates.welcomeMessage ?? appConfig.welcomeMessage).trim().slice(0, 500),
      icon: (updates.icon ?? appConfig.icon).trim().slice(0, 12) || '👥',
      ownerName: (updates.ownerName ?? appConfig.ownerName).trim().slice(0, 80) || currentUser.name,
      ownerId: uid,
      inviteOnly: typeof updates.inviteOnly === 'boolean' ? updates.inviteOnly : appConfig.inviteOnly,
      updatedAt: serverTimestamp(),
    };
    const path = 'appConfig/community';
    try {
      await setDoc(doc(db, 'appConfig', 'community'), next);
      showToast('success', 'Community branding saved!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  // Profile Updates
  const updateProfile = async (updated: Partial<Pick<User, 'name' | 'bio' | 'phone'>>) => {
    if (!uid) return;
    const cleanName = (updated.name ?? currentUser.name).trim().slice(0, 80) || currentUser.name;
    const cleanBio = (updated.bio ?? currentUser.bio).trim().slice(0, 300);
    const cleanPhone = (updated.phone ?? currentUser.phone ?? '').trim().slice(0, 40);

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', uid), {
        name: cleanName,
        bio: cleanBio,
        updatedAt: serverTimestamp(),
      });
      if (updated.phone !== undefined) {
        batch.update(doc(db, 'usersPrivate', uid), {
          phone: cleanPhone,
          updatedAt: serverTimestamp(),
        });
      }
      if (activeGroupId) {
        const memberRef = doc(db, 'groups', activeGroupId, 'members', uid);
        batch.update(memberRef, {
          name: cleanName,
          bio: cleanBio,
          avatar: currentUser.avatar.slice(0, 500),
        });
      }
      await batch.commit();
      setCurrentUser((prev) => ({
        ...prev,
        name: cleanName,
        bio: cleanBio,
        phone: updated.phone !== undefined ? cleanPhone : prev.phone,
      }));
      showToast('success', 'Profile updated.');
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  // Fetch public groups on demand (quota-efficient)
  const fetchPublicGroups = useCallback(async () => {
    if (!uid) return;
    const path = 'groups';
    try {
      const q = query(collection(db, path), where('isPublic', '==', true), limit(50));
      const snap = await getDocs(q);
      const list: Group[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: d.id,
          name: d.name,
          icon: d.icon || '👥',
          description: d.description || '',
          isPublic: true,
          joinCode: d.joinCode,
          inviteLink: buildInviteLink(d.joinCode),
          category: d.category || 'General',
          ownerId: d.ownerId,
          memberCount: typeof d.memberCount === 'number' ? d.memberCount : 1,
          members: [],
          channels: Array.isArray(d.channels) ? d.channels : [],
          pinnedMessageIds: Array.isArray(d.pinnedMessageIds) ? d.pinnedMessageIds : [],
          createdAt: toIsoString(d.createdAt),
        };
      });
      setPublicGroups(list);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }, [uid]);

  // Helper to log a personal notification
  const addSelfNotification = async (notif: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>) => {
    if (!uid) return;
    const notifId = generateDocId('ntf');
    try {
      await setDoc(doc(db, 'users', uid, 'notifications', notifId), {
        id: notifId,
        title: notif.title.slice(0, 120),
        body: notif.body.slice(0, 400),
        type: notif.type,
        groupId: notif.groupId,
        ...(notif.channelId ? { channelId: notif.channelId } : {}),
        read: false,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Could not save notification:', err);
    }
  };

  // Create Group (Atomic 4-doc writeBatch)
  const createGroup = async (groupData: {
    name: string;
    icon: string;
    description: string;
    category: Group['category'];
    isPublic: boolean;
  }): Promise<Group> => {
    if (!uid) throw new Error('Please sign in first.');

    const newId = generateDocId('grp');
    const joinCode = generateJoinCode(groupData.name);
    const defaultChannels: Channel[] = [
      { id: `ch_${Date.now()}_gen`, name: 'general', description: 'General discussion', isDefault: true },
      { id: `ch_${Date.now()}_ann`, name: 'announcements', description: 'Important updates' },
    ];
    const cleanName = groupData.name.trim().slice(0, 80);
    const cleanDesc = (groupData.description || 'A community space for connected members.').trim().slice(0, 400);
    const cleanIcon = (groupData.icon || '👥').slice(0, 12);

    const batch = writeBatch(db);

    batch.set(doc(db, 'groups', newId), {
      id: newId,
      name: cleanName,
      icon: cleanIcon,
      description: cleanDesc,
      isPublic: groupData.isPublic,
      joinCode,
      category: groupData.category,
      ownerId: uid,
      memberCount: 1,
      channels: defaultChannels,
      pinnedMessageIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'groups', newId, 'members', uid), {
      userId: uid,
      name: currentUser.name.slice(0, 80),
      avatar: currentUser.avatar.slice(0, 500),
      bio: currentUser.bio.slice(0, 300),
      role: 'owner',
      joinedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'users', uid, 'memberships', newId), {
      groupId: newId,
      groupName: cleanName,
      groupIcon: cleanIcon,
      role: 'owner',
      joinedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'inviteCodes', joinCode), {
      code: joinCode,
      groupId: newId,
      groupName: cleanName,
      groupIcon: cleanIcon,
      isPublic: groupData.isPublic,
      ownerId: uid,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `groups/${newId}`);
    }

    const created: Group = {
      id: newId,
      name: cleanName,
      icon: cleanIcon,
      description: cleanDesc,
      isPublic: groupData.isPublic,
      joinCode,
      inviteLink: buildInviteLink(joinCode),
      category: groupData.category,
      ownerId: uid,
      memberCount: 1,
      members: [
        {
          userId: uid,
          user: currentUser,
          role: 'owner',
          joinedAt: new Date().toISOString(),
        },
      ],
      channels: defaultChannels,
      pinnedMessageIds: [],
      createdAt: new Date().toISOString(),
    };

    setActiveGroupIdState(newId);
    setActiveChannelIdState(defaultChannels[0].id);
    setActiveTab('chat');
    showToast('success', `Group "${cleanName}" created! Share code ${joinCode} to invite people.`);
    await addSelfNotification({
      title: `Created ${cleanName}`,
      body: `Share invite code ${joinCode} or the invite link so connected people can join.`,
      type: 'invite',
      groupId: newId,
      channelId: defaultChannels[0].id,
    });
    return created;
  };

  // Join Group via Code / Invite Link (supports private groups securely)
  const joinGroupCode = async (
    input: string
  ): Promise<{ ok: boolean; error?: string; groupId?: string }> => {
    if (!uid) return { ok: false, error: 'Please sign in with Google first.' };

    const cleanCode = extractJoinCode(input);
    if (cleanCode.length < 4 || cleanCode.length > 16) {
      return { ok: false, error: 'Enter a valid invite code (4–16 letters/numbers) or invite link.' };
    }

    try {
      const inviteSnap = await getDoc(doc(db, 'inviteCodes', cleanCode));
      if (!inviteSnap.exists()) {
        return { ok: false, error: `No group found for code "${cleanCode}". Double-check the invite link.` };
      }

      const invite = inviteSnap.data();
      const targetGroupId: string = invite.groupId;

      // Already a member?
      const existingMemberSnap = await getDoc(doc(db, 'groups', targetGroupId, 'members', uid));
      if (existingMemberSnap.exists()) {
        setActiveGroupIdState(targetGroupId);
        setActiveTab('chat');
        return { ok: true, groupId: targetGroupId };
      }

      // Atomic join batch (member + index + increment)
      const batch = writeBatch(db);
      batch.set(doc(db, 'groups', targetGroupId, 'members', uid), {
        userId: uid,
        name: currentUser.name.slice(0, 80),
        avatar: currentUser.avatar.slice(0, 500),
        bio: currentUser.bio.slice(0, 300),
        role: 'member',
        usedJoinCode: cleanCode,
        joinedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'users', uid, 'memberships', targetGroupId), {
        groupId: targetGroupId,
        groupName: String(invite.groupName || 'Group').slice(0, 80),
        groupIcon: String(invite.groupIcon || '👥').slice(0, 12),
        role: 'member',
        joinedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'groups', targetGroupId), {
        memberCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      setActiveGroupIdState(targetGroupId);
      setActiveTab('chat');
      setPendingJoinCode(null);
      if (typeof window !== 'undefined' && window.location.search.includes('join=')) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      showToast('success', `Joined ${invite.groupName}!`);
      await addSelfNotification({
        title: `Joined ${invite.groupName}`,
        body: 'You are now connected to the group.',
        type: 'invite',
        groupId: targetGroupId,
      });
      return { ok: true, groupId: targetGroupId };
    } catch (error) {
      return { ok: false, error: formatFriendlyFirebaseError(error) };
    }
  };

  // Leave Group
  const leaveGroup = async (groupId: string) => {
    if (!uid) return;
    const g = groups.find((grp) => grp.id === groupId);
    if (!g) return;
    if (g.ownerId === uid) {
      showToast('error', 'As the group owner, you can delete the group instead of leaving.');
      return;
    }

    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'groups', groupId, 'members', uid));
      batch.delete(doc(db, 'users', uid, 'memberships', groupId));
      batch.update(doc(db, 'groups', groupId), {
        memberCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      if (activeGroupId === groupId) {
        const remaining = groups.filter((x) => x.id !== groupId);
        setActiveGroupIdState(remaining[0]?.id || null);
      }
      showToast('success', `Left ${g.name}.`);
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  // Delete Group (Owner or App Admin)
  const deleteGroup = async (groupId: string) => {
    if (!uid) return;
    const g = groups.find((grp) => grp.id === groupId);
    if (!g) return;
    if (g.ownerId !== uid && !isAppOwner) {
      showToast('error', 'Only the group owner can delete this group.');
      return;
    }
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'inviteCodes', g.joinCode));
      batch.delete(doc(db, 'users', uid, 'memberships', groupId));
      batch.delete(doc(db, 'groups', groupId));
      await batch.commit();
      if (activeGroupId === groupId) {
        const remaining = groups.filter((x) => x.id !== groupId);
        setActiveGroupIdState(remaining[0]?.id || null);
      }
      showToast('success', `Deleted ${g.name}.`);
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  // Update Group Settings
  const updateGroupSettings = async (
    groupId: string,
    updates: Partial<Pick<Group, 'name' | 'description' | 'icon' | 'isPublic' | 'category'>>
  ) => {
    if (!uid) return;
    const g = groups.find((grp) => grp.id === groupId);
    if (!g) return;
    const cleanName = (updates.name ?? g.name).trim().slice(0, 80);
    const cleanDesc = (updates.description ?? g.description).trim().slice(0, 400);
    const cleanIcon = (updates.icon ?? g.icon).slice(0, 12);
    const cleanPublic = typeof updates.isPublic === 'boolean' ? updates.isPublic : g.isPublic;
    const cleanCategory = updates.category ?? g.category;

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'groups', groupId), {
        name: cleanName,
        description: cleanDesc,
        icon: cleanIcon,
        isPublic: cleanPublic,
        category: cleanCategory,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'inviteCodes', g.joinCode), {
        groupName: cleanName,
        groupIcon: cleanIcon,
        isPublic: cleanPublic,
      });
      batch.update(doc(db, 'users', uid, 'memberships', groupId), {
        groupName: cleanName,
        groupIcon: cleanIcon,
      });
      await batch.commit();
      showToast('success', 'Group settings updated.');
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const addChannel = async (groupId: string, name: string, description?: string) => {
    const g = groups.find((grp) => grp.id === groupId);
    if (!g || g.channels.length >= 20) return;
    const cleanName = name.toLowerCase().trim().replace(/[^a-z0-9\-]/g, '-').slice(0, 32);
    if (!cleanName) return;

    const newChannel: Channel = {
      id: `ch_${Date.now()}`,
      name: cleanName,
      description: (description || '').slice(0, 120),
    };
    try {
      await updateDoc(doc(db, 'groups', groupId), {
        channels: [...g.channels, newChannel],
        updatedAt: serverTimestamp(),
      });
      setActiveChannelIdState(newChannel.id);
      showToast('success', `Channel #${cleanName} added.`);
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const removeChannel = async (groupId: string, channelId: string) => {
    const g = groups.find((grp) => grp.id === groupId);
    if (!g || g.channels.length <= 1) return;
    try {
      const updated = g.channels.filter((c) => c.id !== channelId);
      await updateDoc(doc(db, 'groups', groupId), {
        channels: updated,
        updatedAt: serverTimestamp(),
      });
      if (activeChannelId === channelId) {
        setActiveChannelIdState(updated[0].id);
      }
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const removeMember = async (groupId: string, userId: string) => {
    if (!uid) return;
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'groups', groupId, 'members', userId));
      batch.delete(doc(db, 'users', userId, 'memberships', groupId));
      batch.update(doc(db, 'groups', groupId), {
        memberCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast('success', 'Member removed from group.');
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const toggleMemberRole = async (groupId: string, userId: string) => {
    const mem = activeMembers.find((m) => m.userId === userId);
    if (!mem || mem.role === 'owner') return;
    const newRole = mem.role === 'admin' ? 'member' : 'admin';
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'groups', groupId, 'members', userId), { role: newRole });
      batch.update(doc(db, 'users', userId, 'memberships', groupId), { role: newRole });
      await batch.commit();
      showToast('success', `Updated ${mem.user.name} to ${newRole}.`);
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const muteMember = async (groupId: string, userId: string, until: string | null) => {
    try {
      await updateDoc(doc(db, 'groups', groupId, 'members', userId), {
        mutedUntil: until,
      });
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  // Messaging Actions
  const sendMessage = async (msg: Partial<Message>): Promise<Message | null> => {
    if (!uid || !activeGroupId || !activeChannel) return null;

    const msgId = generateDocId('msg');
    const safeMediaUrl =
      msg.mediaUrl && msg.mediaUrl.length <= 200000 ? msg.mediaUrl : undefined;

    if (msg.mediaUrl && !safeMediaUrl) {
      showToast('error', 'File is too large for chat storage. Please share a smaller image or a link.');
      return null;
    }

    const payload: Record<string, unknown> = {
      id: msgId,
      groupId: activeGroupId,
      channelId: activeChannel.id,
      senderId: uid,
      senderName: (msg.isBotMessage ? 'GroupBot AI' : currentUser.name).slice(0, 80),
      senderAvatar: (msg.isBotMessage ? DEFAULT_AVATAR : currentUser.avatar).slice(0, 500),
      type: msg.type || 'text',
      reactions: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (msg.isBotMessage) payload.isBotMessage = true;
    if (msg.text !== undefined) payload.text = msg.text.slice(0, 4000);
    if (safeMediaUrl) payload.mediaUrl = safeMediaUrl;
    if (msg.mediaName) payload.mediaName = msg.mediaName.slice(0, 200);
    if (msg.mediaSize) payload.mediaSize = msg.mediaSize.slice(0, 40);
    if (typeof msg.audioDuration === 'number') payload.audioDuration = Math.min(3600, Math.max(0, msg.audioDuration));
    if (msg.poll) payload.poll = msg.poll;
    if (msg.event) payload.event = msg.event;
    if (msg.replyToId) payload.replyToId = msg.replyToId;
    if (msg.replyToMessage) payload.replyToMessage = msg.replyToMessage;

    const path = `groups/${activeGroupId}/messages/${msgId}`;
    try {
      await setDoc(doc(db, 'groups', activeGroupId, 'messages', msgId), payload);
      return {
        ...(payload as unknown as Message),
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const editMessage = async (messageId: string, newText: string) => {
    if (!uid || !activeGroupId) return;
    const clean = newText.trim().slice(0, 4000);
    if (!clean) return;
    try {
      await updateDoc(doc(db, 'groups', activeGroupId, 'messages', messageId), {
        text: clean,
        isEdited: true,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const deleteMessage = async (messageId: string) => {
    if (!uid || !activeGroupId) return;
    try {
      await deleteDoc(doc(db, 'groups', activeGroupId, 'messages', messageId));
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const addReaction = async (messageId: string, emoji: string) => {
    if (!uid || !activeGroupId) return;
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;

    const existingRx = msg.reactions.find((r) => r.emoji === emoji);
    let newReactions = [...msg.reactions];

    if (existingRx) {
      if (existingRx.users.includes(uid)) {
        newReactions = newReactions
          .map((r) =>
            r.emoji === emoji
              ? { ...r, count: r.count - 1, users: r.users.filter((u) => u !== uid) }
              : r
          )
          .filter((r) => r.count > 0);
      } else {
        newReactions = newReactions.map((r) =>
          r.emoji === emoji ? { ...r, count: r.count + 1, users: [...r.users, uid] } : r
        );
      }
    } else if (newReactions.length < 30) {
      newReactions.push({ emoji, count: 1, users: [uid] });
    }

    try {
      await updateDoc(doc(db, 'groups', activeGroupId, 'messages', messageId), {
        reactions: newReactions,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const togglePinMessage = async (messageId: string) => {
    if (!uid || !activeGroupId || !activeGroup) return;
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;
    const nextPinned = !msg.isPinned;
    const updatedPinIds = nextPinned
      ? Array.from(new Set([...activeGroup.pinnedMessageIds, messageId])).slice(0, 50)
      : activeGroup.pinnedMessageIds.filter((id) => id !== messageId);

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'groups', activeGroupId, 'messages', messageId), {
        isPinned: nextPinned,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'groups', activeGroupId), {
        pinnedMessageIds: updatedPinIds,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  // Polls & Events
  const polls = activeGroupMessages.filter((m) => m.type === 'poll' && m.poll).map((m) => m.poll!);

  const votePoll = async (messageId: string, optionId: string) => {
    if (!uid || !activeGroupId) return;
    const msg = messages.find((m) => m.id === messageId);
    if (!msg || !msg.poll) return;

    const updatedOptions = msg.poll.options.map((opt) => {
      const hasVoted = opt.votes.includes(uid);
      if (opt.id === optionId) {
        return {
          ...opt,
          votes: hasVoted ? opt.votes.filter((u) => u !== uid) : [...opt.votes, uid],
        };
      } else if (!msg.poll?.allowMultiple) {
        return { ...opt, votes: opt.votes.filter((u) => u !== uid) };
      }
      return opt;
    });

    try {
      await updateDoc(doc(db, 'groups', activeGroupId, 'messages', messageId), {
        poll: { ...msg.poll, options: updatedOptions },
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const createPoll = async (question: string, options: string[], allowMultiple = false) => {
    if (!uid) return;
    const pollObj: Poll = {
      id: generateDocId('poll'),
      question: question.trim().slice(0, 240),
      options: options.slice(0, 10).map((opt, i) => ({ id: `opt_${i}`, text: opt.trim().slice(0, 120), votes: [] })),
      allowMultiple,
      createdBy: uid,
      createdAt: new Date().toISOString(),
    };
    await sendMessage({ type: 'poll', poll: pollObj, text: `📊 Poll: ${pollObj.question}` });
  };

  const events = activeGroupMessages.filter((m) => m.type === 'event' && m.event).map((m) => m.event!);

  const rsvpEvent = async (messageId: string, status: 'going' | 'maybe' | 'declined') => {
    if (!uid || !activeGroupId) return;
    const msg = messages.find((m) => m.id === messageId);
    if (!msg || !msg.event) return;
    const ev = msg.event;
    const cleanGoing = ev.goingUsers.filter((u) => u !== uid);
    const cleanMaybe = ev.maybeUsers.filter((u) => u !== uid);
    const cleanDeclined = ev.declinedUsers.filter((u) => u !== uid);
    if (status === 'going') cleanGoing.push(uid);
    if (status === 'maybe') cleanMaybe.push(uid);
    if (status === 'declined') cleanDeclined.push(uid);

    try {
      await updateDoc(doc(db, 'groups', activeGroupId, 'messages', messageId), {
        event: {
          ...ev,
          goingUsers: cleanGoing,
          maybeUsers: cleanMaybe,
          declinedUsers: cleanDeclined,
        },
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const createEvent = async (title: string, description: string, dateTime: string, location?: string) => {
    if (!uid) return;
    const eventObj: GroupEvent = {
      id: generateDocId('evt'),
      title: title.trim().slice(0, 120),
      description: description.trim().slice(0, 400),
      dateTime,
      location: (location || '').trim().slice(0, 120),
      createdBy: uid,
      goingUsers: [uid],
      maybeUsers: [],
      declinedUsers: [],
    };
    await sendMessage({ type: 'event', event: eventObj, text: `📅 Event: ${eventObj.title}` });
  };

  // Group Tasks
  const addTask = async (title: string, assignedTo?: string, dueDate?: string) => {
    if (!uid || !activeGroupId) return;
    const taskId = generateDocId('tsk');
    const payload: Record<string, unknown> = {
      id: taskId,
      groupId: activeGroupId,
      title: title.trim().slice(0, 200),
      completed: false,
      assignedTo: assignedTo || uid,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (dueDate) payload.dueDate = dueDate.slice(0, 64);

    try {
      await setDoc(doc(db, 'groups', activeGroupId, 'tasks', taskId), payload);
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const toggleTask = async (taskId: string) => {
    if (!uid || !activeGroupId) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    try {
      await updateDoc(doc(db, 'groups', activeGroupId, 'tasks', taskId), {
        completed: !task.completed,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!uid || !activeGroupId) return;
    try {
      await deleteDoc(doc(db, 'groups', activeGroupId, 'tasks', taskId));
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  // Group Notes
  const saveNote = async (id: string | null, title: string, content: string) => {
    if (!uid || !activeGroupId) return;
    const cleanTitle = title.trim().slice(0, 120);
    const cleanContent = content.slice(0, 10000);
    try {
      if (id) {
        await updateDoc(doc(db, 'groups', activeGroupId, 'notes', id), {
          title: cleanTitle,
          content: cleanContent,
          updatedBy: currentUser.name.slice(0, 80),
          updatedById: uid,
          updatedAt: serverTimestamp(),
        });
      } else {
        const noteId = generateDocId('note');
        await setDoc(doc(db, 'groups', activeGroupId, 'notes', noteId), {
          id: noteId,
          groupId: activeGroupId,
          title: cleanTitle,
          content: cleanContent,
          updatedBy: currentUser.name.slice(0, 80),
          updatedById: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      showToast('success', 'Note saved.');
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const deleteNote = async (id: string) => {
    if (!uid || !activeGroupId) return;
    try {
      await deleteDoc(doc(db, 'groups', activeGroupId, 'notes', id));
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  // Group Expenses
  const addExpense = async (title: string, amount: number, splitAmong: string[]) => {
    if (!uid || !activeGroupId) return;
    const expId = generateDocId('exp');
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 0) return;

    try {
      await setDoc(doc(db, 'groups', activeGroupId, 'expenses', expId), {
        id: expId,
        groupId: activeGroupId,
        title: title.trim().slice(0, 120),
        amount: numericAmount,
        paidBy: uid,
        paidByName: currentUser.name.slice(0, 80),
        splitAmong: splitAmong.slice(0, 100),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  const deleteExpense = async (id: string) => {
    if (!uid || !activeGroupId) return;
    try {
      await deleteDoc(doc(db, 'groups', activeGroupId, 'expenses', id));
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  // Voice/Video Room local controls
  const toggleVoiceRoom = () => setIsInVoiceRoom((prev) => !prev);
  const toggleMic = () => setIsMicMuted((prev) => !prev);
  const toggleCamera = () => setIsCameraOn((prev) => !prev);
  const toggleScreenShare = () => setIsScreenSharing((prev) => !prev);

  // AI Assistant Call (writes reply with senderId = currentUser.id + isBotMessage: true for identity integrity)
  const callGroupBot = async (prompt: string) => {
    if (!activeGroupWithMembers || !activeChannel || !uid) return;
    await sendMessage({ text: `@GroupBot ${prompt}` });

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          groupName: activeGroupWithMembers.name,
          channelName: activeChannel.name,
          recentMessages: activeChannelMessages.slice(-10),
        }),
      });
      const data = await response.json();
      const botReply = data.reply || 'I am right here! How else can I help?';
      await sendMessage({
        type: 'text',
        text: botReply,
        isBotMessage: true,
      });
    } catch (err) {
      console.error('Failed to query GroupBot:', err);
      showToast('error', 'Could not reach GroupBot right now.');
    }
  };

  const summarizeActiveChannel = async (): Promise<string> => {
    if (!activeGroupWithMembers || !activeChannel) return 'No active group selected.';
    if (activeChannelMessages.length === 0) return 'No messages yet in this channel to summarize.';

    try {
      const response = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: activeChannelMessages,
          groupName: activeGroupWithMembers.name,
          channelName: activeChannel.name,
        }),
      });
      const data = await response.json();
      return data.summary || 'Summary could not be generated.';
    } catch (err) {
      console.error('Summarize failed:', err);
      return 'Failed to reach AI summarizer service.';
    }
  };

  // Notifications & Settings
  const markNotificationRead = async (id: string) => {
    if (!uid) return;
    try {
      await updateDoc(doc(db, 'users', uid, 'notifications', id), { read: true });
    } catch (err) {
      console.warn('Mark notif read error:', err);
    }
  };

  const clearNotifications = async () => {
    if (!uid || notifications.length === 0) return;
    try {
      const batch = writeBatch(db);
      notifications.forEach((n) => {
        batch.delete(doc(db, 'users', uid, 'notifications', n.id));
      });
      await batch.commit();
    } catch (err) {
      console.warn('Clear notifications error:', err);
    }
  };

  const updateSettings = async (newSettings: Partial<AppSettings>) => {
    if (!uid) return;
    const merged: AppSettings = { ...settings, ...newSettings };
    setSettings(merged);
    try {
      await updateDoc(doc(db, 'usersPrivate', uid), {
        hidePhone: merged.hidePhone,
        theme: merged.theme,
        language: merged.language,
        muteAllNotifications: merged.muteAllNotifications,
        blockedUserIds: merged.blockedUserIds.slice(0, 100),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      showToast('error', formatFriendlyFirebaseError(error));
    }
  };

  return (
    <AppContext.Provider
      value={{
        authReady,
        isAuthenticated,
        isAppOwner,
        authError,
        clearAuthError: () => setAuthError(null),
        loginWithGoogle,
        logoutUser,

        appConfig,
        updateAppConfig,

        currentUser,
        updateProfile,

        groups,
        publicGroups,
        fetchPublicGroups,
        activeGroupId,
        activeGroup: activeGroupWithMembers,
        setActiveGroupId,

        activeChannelId,
        activeChannel,
        setActiveChannelId,

        messages,
        activeGroupMessages,
        activeChannelMessages,
        sendMessage,
        editMessage,
        deleteMessage,
        addReaction,
        togglePinMessage,

        createGroup,
        joinGroupCode,
        leaveGroup,
        deleteGroup,
        updateGroupSettings,
        addChannel,
        removeChannel,
        removeMember,
        toggleMemberRole,
        muteMember,

        polls,
        votePoll,
        createPoll,

        events,
        rsvpEvent,
        createEvent,

        tasks,
        addTask,
        toggleTask,
        deleteTask,

        notes,
        saveNote,
        deleteNote,

        expenses,
        addExpense,
        deleteExpense,

        isInVoiceRoom,
        isMicMuted,
        isCameraOn,
        isScreenSharing,
        toggleVoiceRoom,
        toggleMic,
        toggleCamera,
        toggleScreenShare,

        callGroupBot,
        summarizeActiveChannel,

        searchQuery,
        setSearchQuery,
        activeTab,
        setActiveTab,

        pendingJoinCode,
        clearPendingJoinCode: () => setPendingJoinCode(null),

        notifications,
        markNotificationRead,
        clearNotifications,
        settings,
        updateSettings,
        toast,
        clearToast: () => setToast(null),
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
