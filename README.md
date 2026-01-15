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

### Vercel / Netlify / Other Platforms

The build command is configured to work without requiring `tsc` separately. Vite handles TypeScript compilation automatically.

**Build Settings:**
- **Build Command:** `cd client && npm install && npm run build`
- **Output Directory:** `client/dist`
- **Install Command:** `npm install` (or `npm ci` for production)

**For Vercel:**
1. Connect your GitHub repository
2. Root Directory: Leave as default (or set to `client` if deploying only frontend)
3. Build Command: `npm run build` (from root) or `cd client && npm run build`
4. Output Directory: `client/dist`
5. Install Command: `npm install`

**For Netlify:**
1. Connect your GitHub repository
2. Base directory: `client`
3. Build command: `npm run build`
4. Publish directory: `dist`

**Note:** Make sure `NODE_ENV=production` is set during build (most platforms do this automatically).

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
