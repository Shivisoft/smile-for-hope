# SmileForHope 🌟 - Frontend Only

A web-based platform that allows users to earn money by simply smiling! This is a **frontend-only** version that uses localStorage for data persistence - perfect for demos and testing.

## Features

- 🔐 **Mock Authentication** - Simple demo login (no Google OAuth required)
- 😊 **Smile Detection** - Mock smile verification for uploaded selfies
- 💰 **Reward Credits** - Earn credits for every verified smile
- 💵 **Withdrawal System** - Convert credits to money (demo)
- ⏰ **Submission Limits** - 2 smiles per day with 6-hour gap between submissions
- 📊 **Personal Dashboard** - Track smile history, earnings, and streaks
- 🔥 **Streak System** - Stay consistent and build your longest smile streak!
- 💾 **LocalStorage Persistence** - All data saved in browser localStorage

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for fast development
- Tailwind CSS for beautiful UI
- React Router for navigation
- localStorage for data persistence
- Recharts for data visualization

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Install dependencies:
```bash
npm run install:all
```

Or manually:
```bash
cd client
npm install
```

2. Start the development server:

```bash
npm run dev
```

Or:
```bash
cd client
npm run dev
```

3. Open your browser:
- The app will be available at `http://localhost:3000`

## Usage

### Login
- Click "Sign in with Google (Demo)" button
- No actual Google account needed - it creates a mock user
- Each login creates a new demo user

### Submit a Smile
- Go to "Submit Smile" page
- Upload a photo or use your camera
- The app will verify your smile (mock detection)
- Earn 10 credits per verified smile

### View Dashboard
- See your credits, earnings, streaks, and statistics
- View activity charts and recent submissions

### Withdraw Credits
- Minimum withdrawal: 100 credits
- Request withdrawals (status will be "pending" in demo)

## Data Persistence

All data is stored in browser localStorage:
- User accounts
- Submissions
- Withdrawals
- Current session

**Note:** Data is stored locally in your browser. Clearing browser data will reset everything.

## Project Structure

```
smile-for-hope/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services (mock)
│   │   └── contexts/      # React contexts
│   └── ...
└── package.json           # Root package.json
```

## Configuration

### Credit System
- Credits per smile: 10
- Minimum withdrawal: 100 credits
- Conversion rate: 1 credit = $0.01

### Submission Limits
- Maximum submissions per day: 2
- Minimum hours between submissions: 6

## Building for Production

```bash
npm run build
```

This will create an optimized production build in `client/dist/`.

Preview the production build:
```bash
npm run preview
```

## Deployment

### Quick Deploy

The project includes configuration files for popular platforms:
- **Vercel**: Uses `vercel.json` (auto-detected)
- **Netlify**: Uses `netlify.toml` (auto-detected)

### Manual Deployment Settings

**Build Settings:**
- **Build Command:** `cd client && npm ci && npm run build`
- **Output Directory:** `client/dist`
- **Install Command:** `cd client && npm ci`
- **Node Version:** 18+ (specified in package.json)

### Platform-Specific Instructions

**For Vercel:**
1. Connect your GitHub repository to Vercel
2. Vercel will auto-detect `vercel.json`
3. If manual setup needed:
   - Framework Preset: Vite
   - Root Directory: `.` (root)
   - Build Command: `cd client && npm ci && npm run build`
   - Output Directory: `client/dist`
   - Install Command: `cd client && npm ci`

**For Netlify:**
1. Connect your GitHub repository to Netlify
2. Netlify will auto-detect `netlify.toml`
3. If manual setup needed:
   - Base directory: `client`
   - Build command: `npm ci && npm run build`
   - Publish directory: `dist`

**For Other Platforms:**
```bash
# Install dependencies
cd client
npm ci

# Build
npm run build

# Output will be in client/dist
```

**Troubleshooting:**
- If you get "command not found" (exit code 127):
  - Ensure Node.js 18+ is installed
  - Make sure you're running commands from the `client` directory
  - Use `npm ci` instead of `npm install` for production builds
  - Check that all dependencies are in `package.json`

**Note:** `NODE_ENV=production` is automatically set by most platforms during build.

## Features in Demo Mode

- **Mock Authentication**: No real Google OAuth - just click to login
- **Mock Smile Detection**: Always detects a smile (for demo purposes)
- **LocalStorage Storage**: All data persists in browser localStorage
- **No Backend Required**: Everything runs in the browser

## Limitations

Since this is a frontend-only demo:
- Data is stored locally (clears when browser data is cleared)
- No real Google authentication
- Mock smile detection (always succeeds)
- Withdrawals are simulated (no real payments)

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

**Note:** This is a frontend-only demo version. For production use, you would need a backend server with a real database and proper authentication.
