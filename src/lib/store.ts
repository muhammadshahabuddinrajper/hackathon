// API-based state management for HelpHub AI

const API_BASE_URL = 'http://localhost:5000/api';

export type Role = "Need Help" | "Can Help" | "Both";

export type User = {
  _id: string;
  name: string;
  email: string;
  role: Role;
  initials: string;
  location: string;
  skills: string[];
  interests: string[];
  badges: string[];
  trust: number;
  contributions: number;
  avatarHue: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type HelpRequest = {
  _id: string;
  title: string;
  description: string;
  category: string;
  urgency: "Low" | "Medium" | "High";
  tags: string[];
  authorId: User;
  location: string;
  helpersInterested: number;
  status: "Open" | "Solved" | "Closed";
  helpers: Array<{
    userId: User;
    status: string;
    joinedAt: string;
  }>;
  solvedAt?: string;
  solvedBy?: User;
  createdAt: string;
  updatedAt: string;
};

export type Message = {
  _id: string;
  fromId: User;
  toId: User;
  body: string;
  time: string;
  read: boolean;
  readAt?: string;
  conversationId: string;
  createdAt: string;
  updatedAt: string;
};

export type Notification = {
  _id: string;
  userId: string;
  title: string;
  kind: "Status" | "Match" | "Request" | "Reputation" | "Insight";
  time: string;
  read: boolean;
  readAt?: string;
  relatedRequestId?: string;
  relatedUserId?: string;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
};

export type AuthResponse = {
  success: boolean;
  token: string;
  data: {
    id: string;
    name: string;
    email: string;
    role: Role;
    initials: string;
    location: string;
    avatarHue: number;
  };
};

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  count?: number;
  pagination?: {
    next?: { page: number; limit: number };
    prev?: { page: number; limit: number };
  };
};

export type Conversation = {
  user: User;
  lastMessage: Message;
  unreadCount: number;
};

// API utility functions
class ApiClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (this.token) {
      (config.headers as any).Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Network error' }));
        const errorMessage = error.error || `HTTP ${response.status}`;
        console.error(`[API Error] ${endpoint}: ${errorMessage}`, error);
        throw new Error(errorMessage);
      }

      const data = await response.json();
      return data;
    } catch (err) {
      console.error(`[API Error] ${endpoint}:`, err);
      if (err instanceof Error) {
        throw err;
      }
      throw new Error(`HTTPError: ${err}`);
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

const api = new ApiClient();

// Authentication functions
export async function register(userData: {
  name: string;
  email: string;
  password: string;
  role: Role;
  location: string;
}): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/register', userData);
  if (response.success && response.token) {
    api.setToken(response.token);
  }
  return response;
}

export async function login(credentials: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/login', credentials);
  if (response.success && response.token) {
    api.setToken(response.token);
  }
  return response;
}

export async function getCurrentUser(): Promise<User> {
  const response = await api.get<ApiResponse<User>>('/auth/me');
  return response.data;
}

export async function updateUserDetails(userData: {
  name?: string;
  email?: string;
  location?: string;
  skills?: string[];
  interests?: string[];
}): Promise<User> {
  const response = await api.put<ApiResponse<User>>('/auth/updatedetails', userData);
  return response.data;
}

export async function updatePassword(passwordData: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ success: boolean; message: string }> {
  await api.put('/auth/updatepassword', passwordData);
  return { success: true, message: 'Password updated successfully' };
}

export function logout() {
  api.clearToken();
}

// User functions
export async function getUsers(): Promise<User[]> {
  const response = await api.get<ApiResponse<User[]>>('/auth/users');
  return response.data;
}

export async function getUser(id: string): Promise<User> {
  const response = await api.get<ApiResponse<User>>(`/auth/users/${id}`);
  return response.data;
}

export async function getLeaderboard(): Promise<User[]> {
  const users = await getUsers();
  // Sort by trust score descending
  return [...users].sort((a, b) => (b.trust || 0) - (a.trust || 0));
}

// Help Request functions
export async function getRequests(params?: {
  page?: number;
  limit?: number;
  status?: string;
  category?: string;
  urgency?: string;
  location?: string;
}): Promise<{ data: HelpRequest[]; pagination?: any; count: number }> {
  const queryParams = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) queryParams.append(key, value.toString());
    });
  }

  const endpoint = `/requests${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
  const response = await api.get<ApiResponse<HelpRequest[]>>(endpoint);

  return {
    data: response.data,
    pagination: response.pagination,
    count: response.count || response.data.length
  };
}

export async function getRequestById(id: string): Promise<HelpRequest> {
  const response = await api.get<ApiResponse<HelpRequest>>(`/requests/${id}`);
  return response.data;
}

export const getRequest = getRequestById;

export async function createRequest(requestData: {
  title: string;
  description: string;
  category: string;
  urgency?: "Low" | "Medium" | "High";
  tags?: string[];
  location: string;
}): Promise<HelpRequest> {
  const response = await api.post<ApiResponse<HelpRequest>>('/requests', requestData);
  return response.data;
}

export async function updateRequest(
  id: string,
  requestData: Partial<{
    title: string;
    description: string;
    category: string;
    urgency: "Low" | "Medium" | "High";
    tags: string[];
    location: string;
  }>
): Promise<HelpRequest> {
  const response = await api.put<ApiResponse<HelpRequest>>(`/requests/${id}`, requestData);
  return response.data;
}

export async function deleteRequest(id: string): Promise<void> {
  await api.delete(`/requests/${id}`);
}

export async function expressInterest(requestId: string): Promise<HelpRequest> {
  const response = await api.put<ApiResponse<HelpRequest>>(`/requests/${requestId}/interest`);
  return response.data;
}

export async function solveRequest(requestId: string): Promise<HelpRequest> {
  const response = await api.put<ApiResponse<HelpRequest>>(`/requests/${requestId}/solve`);
  return response.data;
}

// Message functions
export async function getMessages(userId: string): Promise<Message[]> {
  const response = await api.get<ApiResponse<Message[]>>(`/messages/${userId}`);
  return response.data;
}

export async function sendMessage(toId: string, body: string): Promise<Message>;
export async function sendMessage(messageData: { toId: string; body: string; }): Promise<Message>;
export async function sendMessage(arg1: any, arg2?: string): Promise<Message> {
  const data = typeof arg1 === 'string' ? { toId: arg1, body: arg2! } : arg1;
  const response = await api.post<ApiResponse<Message>>('/messages', data);
  return response.data;
}

export async function getConversations(): Promise<Conversation[]> {
  const response = await api.get<ApiResponse<Conversation[]>>('/messages/conversations');
  return response.data;
}

export async function markMessagesAsRead(userId: string): Promise<void> {
  await api.put(`/messages/${userId}/read`);
}

export async function getUnreadMessageCount(): Promise<{ unreadCount: number }> {
  const response = await api.get<ApiResponse<{ unreadCount: number }>>('/messages/unread');
  return response.data;
}

// Notification functions
export async function getNotifications(): Promise<Notification[]> {
  const response = await api.get<ApiResponse<Notification[]>>('/notifications');
  return response.data;
}

export async function getUnreadNotificationCount(): Promise<{ unreadCount: number }> {
  const response = await api.get<ApiResponse<{ unreadCount: number }>>('/notifications/unread');
  return response.data;
}

export async function markNotificationAsRead(notificationId: string): Promise<Notification> {
  const response = await api.put<ApiResponse<Notification>>(`/notifications/${notificationId}/read`);
  return response.data;
}

export async function markAllNotificationsAsRead(): Promise<void> {
  await api.put('/notifications/read-all');
}

export async function deleteNotification(notificationId: string): Promise<void> {
  await api.delete(`/notifications/${notificationId}`);
}

// Legacy compatibility functions (for gradual migration)
export function getSession(): { id: string; role: Role; email: string } | null {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      id: payload.id,
      role: payload.role,
      email: payload.email
    };
  } catch {
    return null;
  }
}

export function setSession(session: { id: string; role: Role; email: string } | null) {
  // This is now handled by the API client
  if (!session) {
    api.clearToken();
  }
}


// Error handling utility
export class ApiError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

