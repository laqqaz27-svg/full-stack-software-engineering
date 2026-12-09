# Community Platform — System Design

## 1. User Stories

1. As a resident, I want to join my estate community so that I can connect with my neighbours.
2. As a community member, I want to view community information so that I understand its purpose.
3. As a community administrator, I want to edit the community description so that information stays accurate.
4. As a member, I want to list my skills so that other members can discover what I can offer.
5. As a community moderator, I want to remove inappropriate posts so that the community remains safe.
6. As a member, I want to receive notifications so that I stay informed about community activities.

## 2. Roles

### Platform-level roles

- **Member:** Can use the platform, join communities, and edit their own profile.
- **Admin:** Can manage any community and user across the platform.

### Community-level roles

- **Member:** Can view and participate in their community.
- **Moderator:** Can remove posts and handle reports within their community.
- **Admin:** Can edit community information and manage its members.

A user can have different roles in different communities. Community-level roles belong to the Membership entity, not directly to the User entity.

## 3. Entities

### User

- `id`: Unique user identifier.
- `email`: User's email address.
- `password`: Securely hashed password.
- `displayName`: Name displayed on the platform.
- `platformRole`: Platform-level role.
- `profile`: Profile information containing bio, location, and skills.

### Community

- `id`: Unique community identifier.
- `name`: Community name.
- `slug`: URL-friendly community name.
- `description`: Description of the community.
- `type`: Community type (estate, school, co-operative, or other).

### Membership

- `id`: Unique membership identifier.
- `userId`: ID of the user who joined.
- `communityId`: ID of the community joined.
- `role`: Community-level role.
- `joinedAt`: Date and time the user joined.

### Notification

- `id`: Unique notification identifier.
- `userId`: ID of the receiving user.
- `message`: Notification message.
- `isRead`: Whether the notification has been read.
- `createdAt`: Date and time the notification was created.

### AuditLog

- `id`: Unique audit record identifier.
- `userId`: ID of the person who performed the action.
- `action`: Description of what happened.
- `target`: The resource affected.
- `createdAt`: Date and time the action occurred.

### Entity relationships

- A User can have many Memberships.
- A Community can have many Memberships.
- A Membership connects one User to one Community.
- A User receives many Notifications.
- A User can perform many actions recorded in AuditLogs.
- A User profile contains a bio, location, and list of skills.

## 4. API Design

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/communities` | List communities; supports optional search |
| GET | `/api/communities/:id` | Get one community by ID |
| POST | `/api/communities` | Create a community |
| PATCH | `/api/communities/:id` | Update a community |
| POST | `/api/communities/:id/members` | Join a community |
| GET | `/api/users/me` | Get the current user's profile |
| PATCH | `/api/users/me/profile` | Update the current user's profile |

### HTTP status codes

- `200 OK`: Request completed successfully.
- `201 Created`: A resource was created successfully.
- `400 Bad Request`: The request contains invalid data.
- `401 Unauthorized`: Authentication is required.
- `403 Forbidden`: The user does not have permission.
- `404 Not Found`: The requested resource does not exist.
- `409 Conflict`: The request conflicts with existing data.
- `500 Internal Server Error`: An unexpected server error occurred.y