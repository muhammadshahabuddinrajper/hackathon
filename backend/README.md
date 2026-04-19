# HelpHub AI Backend API

A comprehensive REST API for the HelpHub AI platform built with Node.js, Express, and MongoDB.

## Features

- 🔐 JWT Authentication
- 📝 Help Requests Management
- 💬 Real-time Messaging
- 🔔 Notifications System
- 👥 User Management
- 🔍 Advanced Filtering & Pagination
- 🛡️ Input Validation & Error Handling

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: bcryptjs for password hashing

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB instance
- npm or yarn

### Installation

1. Clone the repository and navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
CLIENT_URL=http://localhost:8080
```

4. Start the server:
```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password

### Help Requests
- `GET /api/requests` - Get all requests (with filtering/pagination)
- `GET /api/requests/:id` - Get single request
- `POST /api/requests` - Create new request
- `PUT /api/requests/:id` - Update request
- `DELETE /api/requests/:id` - Delete request
- `PUT /api/requests/:id/interest` - Express interest in helping
- `PUT /api/requests/:id/solve` - Mark request as solved

### Messages
- `GET /api/messages/conversations` - Get user conversations
- `GET /api/messages/:userId` - Get messages with specific user
- `POST /api/messages` - Send message
- `PUT /api/messages/:userId/read` - Mark messages as read
- `GET /api/messages/unread` - Get unread message count

### Notifications
- `GET /api/notifications` - Get user notifications
- `GET /api/notifications/unread` - Get unread notification count
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all notifications as read
- `DELETE /api/notifications/:id` - Delete notification

### Health Check
- `GET /api/health` - API health status

## Data Models

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: 'Need Help', 'Can Help', 'Both'),
  initials: String,
  location: String,
  skills: [String],
  interests: [String],
  badges: [String],
  trust: Number (0-100),
  contributions: Number,
  avatarHue: Number,
  isActive: Boolean
}
```

### HelpRequest
```javascript
{
  title: String,
  description: String,
  category: String,
  urgency: String (enum: 'Low', 'Medium', 'High'),
  tags: [String],
  authorId: ObjectId (ref: User),
  location: String,
  helpersInterested: Number,
  status: String (enum: 'Open', 'Solved', 'Closed'),
  helpers: [{
    userId: ObjectId (ref: User),
    status: String,
    joinedAt: Date
  }],
  solvedAt: Date,
  solvedBy: ObjectId (ref: User)
}
```

### Message
```javascript
{
  fromId: ObjectId (ref: User),
  toId: ObjectId (ref: User),
  body: String,
  time: String,
  read: Boolean,
  readAt: Date,
  conversationId: String
}
```

### Notification
```javascript
{
  userId: ObjectId (ref: User),
  title: String,
  kind: String (enum: 'Status', 'Match', 'Request', 'Reputation', 'Insight'),
  time: String,
  read: Boolean,
  readAt: Date,
  relatedRequestId: ObjectId (ref: HelpRequest),
  relatedUserId: ObjectId (ref: User),
  metadata: Mixed
}
```

## Authentication

All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Error Handling

The API uses consistent error response format:
```json
{
  "success": false,
  "error": "Error message",
  "stack": "Error stack (development only)"
}
```

## Validation

Input validation is handled using express-validator. Invalid requests return 400 status with detailed error messages.

## Pagination

List endpoints support pagination:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 25)

Response includes pagination metadata:
```json
{
  "success": true,
  "count": 25,
  "pagination": {
    "next": { "page": 2, "limit": 25 },
    "prev": null
  },
  "data": [...]
}
```

## Filtering

Requests endpoint supports advanced filtering:
- `status`: Filter by status
- `category`: Filter by category
- `urgency`: Filter by urgency
- `location`: Filter by location
- `authorId`: Filter by author

## Development

### Project Structure
```
backend/
├── config/
│   └── database.js          # Database connection
├── controllers/             # Route controllers
│   ├── auth.js
│   ├── requests.js
│   ├── messages.js
│   └── notifications.js
├── middleware/
│   ├── auth.js             # Authentication middleware
│   └── errorHandler.js     # Error handling middleware
├── models/                 # Mongoose models
│   ├── User.js
│   ├── HelpRequest.js
│   ├── Message.js
│   └── Notification.js
├── routes/                 # API routes
│   ├── auth.js
│   ├── requests.js
│   ├── messages.js
│   └── notifications.js
├── .env                    # Environment variables
├── package.json
├── server.js               # Main server file
└── README.md
```

## License

ISC