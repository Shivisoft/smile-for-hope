# SmileForHope Setup Guide

This guide will help you set up SmileForHope on your local machine.

## Prerequisites

Before you begin, make sure you have the following installed:

1. **Node.js** (version 18 or higher)
   - Download from [nodejs.org](https://nodejs.org/)
   - Verify installation: `node --version`

2. **MongoDB**
   - Option 1: Install locally from [mongodb.com](https://www.mongodb.com/try/download/community)
   - Option 2: Use MongoDB Atlas (cloud) - [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Verify installation: `mongod --version` (if installed locally)

3. **Google Cloud Account**
   - You'll need this for OAuth authentication
   - Sign up at [cloud.google.com](https://cloud.google.com/)

## Step-by-Step Setup

### 1. Install Dependencies

From the project root directory, run:

```bash
npm run install:all
```

This will install dependencies for:
- Root package (concurrently for running both servers)
- Server (backend)
- Client (frontend)

### 2. Set Up MongoDB

#### Option A: Local MongoDB

1. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   # or
   mongod
   ```

2. MongoDB will run on `mongodb://localhost:27017` by default

#### Option B: MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string
4. Use it in your `.env` file (see step 3)

### 3. Configure Environment Variables

#### Server Configuration

Create `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smileforhope
# For MongoDB Atlas, use: mongodb+srv://username:password@cluster.mongodb.net/smileforhope

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
# Generate a random string for production:
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

GOOGLE_CLIENT_ID=your-google-oauth-client-id
# You'll get this in step 4
```

#### Client Configuration

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
# Same as GOOGLE_CLIENT_ID from server/.env
```

### 4. Set Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)

2. Create a new project:
   - Click "Select a project" → "New Project"
   - Name it "SmileForHope" (or any name)
   - Click "Create"

3. Enable Google+ API:
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click "Enable"

4. Create OAuth 2.0 Credentials:
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - If prompted, configure OAuth consent screen:
     - User Type: External
     - App name: SmileForHope
     - User support email: your email
     - Developer contact: your email
     - Click "Save and Continue"
     - Scopes: Add `email` and `profile`
     - Click "Save and Continue"
     - Test users: Add your email (for testing)
     - Click "Save and Continue"

5. Create OAuth Client:
   - Application type: Web application
   - Name: SmileForHope Web Client
   - Authorized JavaScript origins:
     - `http://localhost:3000`
   - Authorized redirect URIs:
     - `http://localhost:3000`
   - Click "Create"

6. Copy the Client ID:
   - Copy the Client ID shown
   - Paste it into both `server/.env` and `client/.env` files

### 5. Download Face Detection Models (Optional)

For accurate smile detection, download the face-api.js models:

```bash
cd server
node scripts/download-models.js
```

**Note:** If the download script fails or you prefer manual download:
1. Visit [face-api.js weights](https://github.com/justadudewhohacks/face-api.js/tree/master/weights)
2. Download these files to `server/models/`:
   - `tiny_face_detector_model-weights_manifest.json`
   - `tiny_face_detector_model-shard1`
   - `face_landmark_68_model-weights_manifest.json`
   - `face_landmark_68_model-shard1`
   - `face_expression_model-weights_manifest.json`
   - `face_expression_model-shard1`

The app will work without these models (using fallback detection), but accuracy will be lower.

### 6. Start the Application

From the project root, run:

```bash
npm run dev
```

This starts both servers:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

### 7. Test the Application

1. Open http://localhost:3000 in your browser
2. Click "Sign in with Google"
3. Select your Google account
4. You should be redirected to the dashboard
5. Try submitting a smile!

## Troubleshooting

### MongoDB Connection Issues

- **Error: "MongoServerError: Authentication failed"**
  - Check your MongoDB URI in `.env`
  - For Atlas, ensure your IP is whitelisted
  - Verify username/password are correct

- **Error: "MongooseServerSelectionError"**
  - Ensure MongoDB is running (local) or cluster is accessible (Atlas)
  - Check network connectivity

### Google OAuth Issues

- **Error: "Invalid token"**
  - Verify `GOOGLE_CLIENT_ID` matches in both `.env` files
  - Check that authorized origins include `http://localhost:3000`
  - Ensure OAuth consent screen is configured

- **Error: "redirect_uri_mismatch"**
  - Add `http://localhost:3000` to authorized redirect URIs in Google Cloud Console

### Face Detection Issues

- **Models not loading**
  - Ensure models are in `server/models/` directory
  - Check file names match exactly
  - App will use fallback mode if models aren't found

### Port Already in Use

- **Error: "Port 3000/5000 already in use"**
  - Change ports in:
    - `server/.env` (PORT)
    - `client/vite.config.ts` (server.port)
    - `client/.env` (VITE_API_URL)

## Production Deployment

For production deployment:

1. Set secure `JWT_SECRET` (use crypto.randomBytes)
2. Update MongoDB URI to production database
3. Update Google OAuth authorized origins/redirects
4. Set `NODE_ENV=production`
5. Build frontend: `cd client && npm run build`
6. Build backend: `cd server && npm run build`
7. Use a process manager like PM2: `pm2 start dist/index.js`

## Need Help?

- Check the [README.md](./README.md) for more information
- Review error messages in the console
- Ensure all environment variables are set correctly
- Verify all dependencies are installed

Happy smiling! 😊
