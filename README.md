# Sandbox API Documentation

This sandbox API is a complete replica of your production authentication API that returns fake data instead of making real OAuth calls. It's perfect for testing, development, and demos without using real credentials or making actual API requests.

## 🚀 Quick Start

All sandbox endpoints are prefixed with `/api/sandbox/` instead of `/api/`. Everything else works exactly the same as your production API.

**Production:** `/api/auth/link`  
**Sandbox:** `/api/sandbox/auth/link`

## 📋 Available Endpoints

### 1. `/api/sandbox/auth/link` (POST)
Simulates OAuth linking for Discord, Google, and Roblox.

**Request:**
```json
{
  "data": "fake_auth_code_or_token",
  "type": "discord|google|roblox",
  "verifier": "code_verifier_for_roblox"
}
```

**Response Examples:**

**Discord:**
```json
{
  "status": "success",
  "user": {
    "id": "123456789012345678",
    "username": "sandbox_user",
    "discriminator": "0001",
    "avatar": "abc123def456ghi789",
    "email": "sandbox@discord.com",
    "verified": true
  },
  "sandbox": true
}
```

**Google:**
```json
{
  "status": "success",
  "user": {
    "id": "987654321098765432",
    "name": "Sandbox User", 
    "email": "sandbox@gmail.com",
    "picture": "https://lh3.googleusercontent.com/a/sandbox-profile-pic"
  },
  "sandbox": true
}
```

**Roblox:**
```json
{
  "status": "success",
  "user": {
    "sub": "555666777888999000",
    "name": "SandboxPlayer123",
    "nickname": "SandboxPlayer123",
    "preferred_username": "SandboxPlayer123",
    "created_at": 1234567890,
    "profile": "https://www.roblox.com/users/555666777888999000/profile",
    "picture": "https://tr.rbxcdn.com/38c6edcb50633730ff4cf39ac8859840/420/420/Hat/Png"
  },
  "sandbox": true
}
```

### 2. `/api/sandbox/auth/authorize` (POST)
Creates fake JWT tokens with sandbox data.

**Request:**
```json
{
  "discord": {
    "id": "123456789012345678",
    "username": "sandbox_user",
    "avatar": "abc123def456ghi789"
  },
  "google": {
    "user": {
      "id": "987654321098765432",
      "email": "sandbox@gmail.com",
      "name": "Sandbox User",
      "picture": "https://lh3.googleusercontent.com/a/sandbox-profile-pic"
    }
  },
  "roblox": {
    "user": {
      "sub": "555666777888999000",
      "name": "SandboxPlayer123"
    }
  },
  "scopes": ["identify", "email", "profile"]
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzUxMiIsInR5cCI6IkpXVCJ9...",
  "sandbox": true
}
```

### 3. `/api/sandbox/auth/callback` (POST)
Simulates OAuth callback responses.

**Request:**
```json
{
  "token": "fake_access_token",
  "type": "discord|google|roblox"
}
```

**Response:** Returns fake user data for the specified provider (same format as link endpoint).

### 4. `/api/sandbox/auth/roblox/link` (GET)
Returns fake Roblox OAuth authorization URLs.

**Response:**
```json
{
  "link": "https://sandbox.apis.roblox.com/oauth/v1/authorize?client_id=sandbox_client_id_123456789&...",
  "verifier": "base64_encoded_verifier",
  "sandbox": true,
  "note": "This is a sandbox URL and will not work with real Roblox OAuth"
}
```

### 5. `/api/sandbox/auth/@users/verify` (GET)
Verifies sandbox JWT tokens or returns fake user data for any token.

**Headers/Query/Cookie:**
- `Authorization: Bearer <token>`
- `?token=<token>`
- `Cookie: auth_token=<token>`

**Response:**
```json
{
  "iss": "sandbox.hawaiian.gg",
  "aud": "sandbox.auth.hawaiian.gg",
  "iat": 1234567890,
  "exp": 1234568490,
  "jti": "fake-jti-abc123",
  "scopes": ["identify", "email", "profile"],
  "providers": {
    "discord": {
      "id": "123456789012345678",
      "username": "sandbox_user",
      "avatar": "abc123def456ghi789"
    },
    "google": {
      "id": "987654321098765432",
      "email": "sandbox@gmail.com",
      "name": "Sandbox User",
      "picture": "https://lh3.googleusercontent.com/a/sandbox-profile-pic"
    },
    "roblox": {
      "id": "555666777888999000",
      "username": "SandboxPlayer123"
    }
  },
  "metadata": {
    "createdAt": "2024-01-01T00:00:00.000Z",
    "authorizer": "sandbox.hawaiian.gg",
    "sandbox": true
  },
  "sub": "sandbox-user-123",
  "sandbox": true
}
```

## 🔧 Key Features

- **No Real API Calls:** All endpoints simulate responses without making actual OAuth requests
- **Consistent Fake Data:** Returns the same fake user data for predictable testing
- **Processing Delays:** Includes realistic delays (300-500ms) to simulate network requests
- **Error Handling:** Maintains the same error response format as production
- **Sandbox Indicators:** All responses include `"sandbox": true` to clearly identify test data
- **JWT Token Support:** Generates and verifies JWT tokens using sandbox secrets

## 🛡️ Security Notes

- **Sandbox Secrets:** Uses hardcoded, insecure secrets (`sandbox-jwt-secret-key-for-testing-only-not-secure-at-all`)
- **Never Use in Production:** These endpoints are for testing only
- **No Real Authentication:** Does not perform actual OAuth flows
- **Fake URLs:** Authorization URLs won't work with real OAuth providers

## 💡 Usage Tips

1. **Drop-in Replacement:** Simply change `/api/auth/` to `/api/sandbox/auth/` in your requests
2. **Consistent Testing:** Use the same fake data across test runs for predictable results
3. **Error Testing:** Pass invalid data to test error handling paths
4. **Token Testing:** Use any string as a token - the verify endpoint will return fake data
5. **Development Workflow:** Perfect for frontend development without backend dependencies

## 🔄 Migration from Production

To switch from production to sandbox:

```javascript
// Production
const response = await fetch('/api/auth/link', { ... });

// Sandbox  
const response = await fetch('/api/sandbox/auth/link', { ... });
```

All request/response formats remain identical, making it easy to switch between production and sandbox modes.

## 🎯 Example Integration

```javascript
// Configure API base URL
const API_BASE = process.env.NODE_ENV === 'development' 
  ? '/api/sandbox/auth' 
  : '/api/auth';

// Use in your code
const linkResponse = await fetch(`${API_BASE}/link`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    data: 'auth_code_or_token',
    type: 'discord'
  })
});

const result = await linkResponse.json();
console.log('Is sandbox?', result.sandbox); // true in development
```
