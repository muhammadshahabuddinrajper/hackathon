// In-memory database store
class InMemoryDb {
  constructor() {
    this.users = [];
    this.requests = [];
    this.messages = [];
    this.notifications = [];
    this.nextUserId = 1;
    this.nextRequestId = 1;
    this.nextMessageId = 1;
    this.nextNotificationId = 1;
  }

  // User operations
  findUserByEmail(email) {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    return this.users.find(u => u._id === id);
  }

  createUser(userData) {
    const user = {
      _id: `user_${this.nextUserId++}`,
      ...userData,
      badges: userData.badges || [],
      skills: userData.skills || [],
      interests: userData.interests || [],
      trust: userData.trust || 0,
      contributions: userData.contributions || 0,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.users.push(user);
    return user;
  }

  updateUser(id, updates) {
    const user = this.findUserById(id);
    if (!user) return null;
    Object.assign(user, updates, { updatedAt: new Date().toISOString() });
    return user;
  }

  getAllUsers() {
    return this.users;
  }

  // Request operations
  createRequest(requestData) {
    const request = {
      _id: `request_${this.nextRequestId++}`,
      ...requestData,
      helpers: [],
      status: 'Open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.requests.push(request);
    return request;
  }

  findRequestById(id) {
    return this.requests.find(r => r._id === id);
  }

  getAllRequests(filters = {}) {
    let filtered = [...this.requests];
    if (filters.status) filtered = filtered.filter(r => r.status === filters.status);
    if (filters.category) filtered = filtered.filter(r => r.category === filters.category);
    return filtered;
  }

  updateRequest(id, updates) {
    const request = this.findRequestById(id);
    if (!request) return null;
    Object.assign(request, updates, { updatedAt: new Date().toISOString() });
    return request;
  }

  deleteRequest(id) {
    const index = this.requests.findIndex(r => r._id === id);
    if (index > -1) {
      this.requests.splice(index, 1);
      return true;
    }
    return false;
  }

  // Message operations
  createMessage(messageData) {
    const message = {
      _id: `message_${this.nextMessageId++}`,
      ...messageData,
      read: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.messages.push(message);
    return message;
  }

  getMessagesByUser(userId) {
    return this.messages.filter(m => m.fromId === userId || m.toId === userId);
  }

  getConversations(userId) {
    const conversations = {};
    this.messages.forEach(msg => {
      const otherUserId = msg.fromId === userId ? msg.toId : msg.fromId;
      if (!conversations[otherUserId]) {
        conversations[otherUserId] = {
          user: this.findUserById(otherUserId),
          messages: [],
          unreadCount: 0
        };
      }
      conversations[otherUserId].messages.push(msg);
      if (msg.toId === userId && !msg.read) {
        conversations[otherUserId].unreadCount++;
      }
    });
    return Object.values(conversations);
  }

  markMessagesAsRead(userId, otherUserId) {
    this.messages.forEach(msg => {
      if (msg.toId === userId && msg.fromId === otherUserId) {
        msg.read = true;
        msg.readAt = new Date().toISOString();
      }
    });
  }

  getUnreadCount(userId) {
    return this.messages.filter(m => m.toId === userId && !m.read).length;
  }

  // Notification operations
  createNotification(notificationData) {
    const notification = {
      _id: `notification_${this.nextNotificationId++}`,
      ...notificationData,
      read: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.notifications.push(notification);
    return notification;
  }

  getNotificationsByUser(userId) {
    return this.notifications.filter(n => n.userId === userId).sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  }

  markNotificationAsRead(id) {
    const notification = this.notifications.find(n => n._id === id);
    if (notification) {
      notification.read = true;
      notification.readAt = new Date().toISOString();
      notification.updatedAt = new Date().toISOString();
    }
    return notification;
  }

  markAllNotificationsAsRead(userId) {
    this.notifications.forEach(n => {
      if (n.userId === userId && !n.read) {
        n.read = true;
        n.readAt = new Date().toISOString();
      }
    });
  }

  getUnreadNotificationCount(userId) {
    return this.notifications.filter(n => n.userId === userId && !n.read).length;
  }

  deleteNotification(id) {
    const index = this.notifications.findIndex(n => n._id === id);
    if (index > -1) {
      this.notifications.splice(index, 1);
      return true;
    }
    return false;
  }
}

// Create and export singleton instance
const db = new InMemoryDb();

module.exports = db;
