# Installation Guide 📥

## Prerequisites

### System Requirements
- **Node.js**: Version 18.0 या higher
- **npm**: Version 8.0 या higher (comes with Node.js)
- **Operating System**: Windows, macOS, या Linux
- **RAM**: Minimum 2GB available memory
- **Storage**: At least 1GB free space for dependencies

### Checking Prerequisites
```bash
# Check Node.js version
node --version

# Check npm version  
npm --version
```

यदि आपके पास Node.js installed नहीं है, तो [Node.js official website](https://nodejs.org/) से download करें।

## Step-by-Step Installation

### Step 1: Download Project
```bash
# Clone repository
git clone https://github.com/your-username/app-game-platform.git

# Navigate to project directory
cd app-game-platform
```

### Step 2: Install Dependencies
```bash
# Install all dependencies (root, frontend, backend)
npm run install:all
```

यह command automatically करेगा:
- Root directory dependencies install करना
- Frontend dependencies install करना (`cd frontend && npm install`)
- Backend dependencies install करना (`cd backend && npm install`)

### Step 3: Environment Setup

#### Backend Configuration
```bash
# Navigate to backend directory
cd backend

# Copy example environment file
cp .env.example .env
```

अब `.env` file को edit करें:
```env
NODE_ENV=development
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-make-it-long-and-random
FRONTEND_URL=http://localhost:3000
DATABASE_PATH=./database/platform.db
BCRYPT_ROUNDS=12
```

#### Frontend Configuration
```bash
# Navigate to frontend directory  
cd ../frontend

# Copy example environment file
cp .env.example .env
```

Frontend `.env` file:
```env
VITE_API_URL=http://localhost:5000
VITE_APP_NAME=App & Game Platform
VITE_APP_VERSION=1.0.0
```

### Step 4: Create Required Directories
```bash
# From project root
mkdir -p backend/uploads/{files,thumbnails}
mkdir -p backend/database
```

### Step 5: Start Development Servers
```bash
# From project root
npm run dev
```

यह command automatically start करेगा:
- Backend server on http://localhost:5000
- Frontend server on http://localhost:3000

### Step 6: Verify Installation
1. **Backend Health Check**: Visit http://localhost:5000/api/health
2. **Frontend Application**: Visit http://localhost:3000
3. **Demo Login**: Use credentials `demo@example.com` / `demo123`

## Installation Issues & Solutions

### Common Issues

#### Issue: "npm command not found"
**Solution**: Node.js install करें from [nodejs.org](https://nodejs.org/)

#### Issue: "Port 3000/5000 already in use"
**Solution**: 
```bash
# Kill processes using ports
npx kill-port 3000 5000

# Or use different ports
# Backend: Edit backend/.env -> PORT=3001
# Frontend: Edit frontend/.env -> VITE_API_URL=http://localhost:3001
```

#### Issue: "Permission denied" on Linux/macOS
**Solution**:
```bash
# Make scripts executable
chmod +x node_modules/.bin/*

# Or use sudo for global installs (not recommended)
sudo npm install -g
```

#### Issue: "Database locked" errors
**Solution**:
```bash
# Stop all running servers
# Delete database file
rm backend/database/platform.db

# Restart servers (database will be recreated)
npm run dev
```

### Platform-Specific Instructions

#### Windows
```cmd
# Use Command Prompt या PowerShell
# If npm scripts fail, run manually:
cd backend && npm start
cd frontend && npm run dev
```

#### macOS
```bash
# If permission issues occur:
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) node_modules

# Use Homebrew for Node.js if needed:
brew install node
```

#### Linux (Ubuntu/Debian)
```bash
# Install build essentials
sudo apt update
sudo apt install build-essential

# Install Node.js (if not using nvm)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

## Development Setup

### Recommended VS Code Extensions
- ES7+ React/Redux/React-Native snippets
- Prettier - Code formatter
- ESLint
- SQLite
- GitLens
- Auto Rename Tag
- Bracket Pair Colorizer

### Recommended VS Code Settings
```json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "emmet.includeLanguages": {
    "javascript": "javascriptreact"
  }
}
```

## Production Setup

### Environment Variables for Production
Backend `.env`:
```env
NODE_ENV=production
PORT=5000
JWT_SECRET=very-long-secure-random-key-for-production
FRONTEND_URL=https://yourdomain.com
DATABASE_PATH=./database/platform.db
BCRYPT_ROUNDS=12
```

Frontend `.env`:
```env
VITE_API_URL=https://your-backend-domain.com
VITE_APP_NAME=App & Game Platform
VITE_APP_VERSION=1.0.0
```

### Build for Production
```bash
# Build frontend
cd frontend
npm run build

# Build runs automatically during deployment
# No separate backend build needed for Node.js
```

## Database Migration

### Creating Database Backup
```bash
# Copy SQLite database file
cp backend/database/platform.db backend/database/platform_backup_$(date +%Y%m%d_%H%M%S).db
```

### Resetting Database
```bash
# Stop all servers
# Delete database file
rm backend/database/platform.db

# Restart servers - database will be recreated
npm run dev
```

### Adding Sample Data
```bash
# Use demo login for testing
# Email: demo@example.com
# Password: demo123
```

## Performance Optimization

### For Development
```bash
# Clear npm cache if needed
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### For Production
```bash
# Enable gzip compression
# Set appropriate cache headers
# Use CDN for static assets
# Enable database indexing
```

## Troubleshooting Checklist

- [ ] Node.js version 18+ installed
- [ ] All dependencies installed successfully
- [ ] Environment files configured
- [ ] Required directories created
- [ ] Ports 3000 और 5000 available
- [ ] Firewall allows connections
- [ ] Database file accessible
- [ ] File upload directories writable

## Next Steps

1. **Test Installation**: Try demo login और file upload
2. **Customize**: Modify UI और branding
3. **Deploy**: Use provided deployment guides
4. **Extend**: Add new features और integrations

यदि आपको installation में कोई problem आती है, तो GitHub issues section में detailed error message के साथ issue create करें।