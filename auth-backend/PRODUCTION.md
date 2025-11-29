# Production Configuration Guide

## Environment Variables for Production

When deploying your backend, make sure to set these environment variables:

### Required Variables

```env
NODE_ENV=production
PORT=5000

# MongoDB (use MongoDB Atlas for production)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/auth_db

# JWT Secret (use a strong random string)
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
JWT_EXPIRE=7d

# Server URL (your backend domain)
SERVER_URL=https://your-backend-domain.com

# Frontend URL
FRONTEND_URL=https://anchordigital.netlify.app
```

### OAuth Configuration

#### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Add authorized redirect URI: `https://your-backend-domain.com/api/auth/google/callback`
3. Update `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`


## Frontend Configuration

In your frontend (Netlify), set the environment variable:

```env
VITE_API_URL=https://your-backend-domain.com
```

This will be used by the AuthContext to connect to your backend.

## CORS Configuration

The backend is configured to allow requests from:
- `http://localhost:5173` (development)
- `https://anchordigital.netlify.app` (production)
- Any URL set in `FRONTEND_URL` environment variable

## Deployment Checklist

- [ ] Set all environment variables in your hosting platform
- [ ] Update OAuth callback URL in Google Cloud Console
- [ ] Set `VITE_API_URL` in Netlify environment variables
- [ ] Ensure MongoDB is accessible from your backend server
- [ ] Test OAuth flows with production URLs
- [ ] Verify CORS is working correctly

