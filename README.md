# App & Game Platform 🚀

एक modern web platform जहाँ users अपने creative apps और games को upload, share, और download कर सकते हैं।

## Features ✨

### For Users
- **Account Management**: Secure registration और login system
- **File Upload**: Drag & drop interface के साथ easy file upload
- **App Discovery**: Search और filter functionality
- **Download System**: One-click download के साथ download tracking
- **User Dashboard**: Personal dashboard for managing uploads
- **Favorites**: Save favorite apps और games
- **Rating System**: Rate और review apps

### For Developers
- **Publishing Control**: Publish या unpublish apps as needed
- **Analytics**: Download statistics और user engagement metrics
- **File Management**: Multiple file support with thumbnail uploads
- **Version Control**: Track app versions और updates
- **User Profiles**: Showcase creator profiles

### Technical Features
- **Modern UI**: Dark mode responsive design
- **Security**: JWT authentication और file validation
- **Performance**: Optimized builds और efficient caching
- **Scalability**: SQLite database with easy migration path
- **Deployment Ready**: GitHub Actions और Render deployment

## Tech Stack 🛠️

### Frontend
- **React 18** - Modern UI library
- **Vite** - Fast build tool और dev server
- **React Router** - Client-side routing
- **Zustand** - State management
- **React Query** - Data fetching और caching
- **React Dropzone** - File upload interface
- **Lucide React** - Beautiful icons
- **React Hot Toast** - User notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite** - Database
- **Multer** - File upload handling
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Express Rate Limit** - API protection
- **Helmet** - Security headers

## Quick Start 🚀

### Prerequisites
- Node.js 18+ installed
- npm या yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/app-game-platform.git
   cd app-game-platform
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Setup environment**
   ```bash
   # Backend
   cd backend
   cp .env.example .env
   # Edit .env file with your settings
   
   # Frontend
   cd ../frontend
   cp .env.example .env
   # Edit .env file with your settings
   ```

4. **Start development servers**
   ```bash
   # From root directory
   npm run dev
   ```

   यह command automatically दोनों frontend और backend servers start करेगा:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

## API Documentation 📚

### Authentication Endpoints
```
POST /api/auth/register - User registration
POST /api/auth/login    - User login  
POST /api/auth/demo     - Demo login (testing)
```

### App Management
```
GET    /api/apps              - Get all published apps
POST   /api/apps              - Create new app
GET    /api/apps/:id          - Get specific app
PUT    /api/apps/:id          - Update app (owner only)
DELETE /api/apps/:id          - Delete app (owner only)
GET    /api/apps/:id/download - Download app file
```

### User Dashboard
```
GET /api/user/apps        - Get user's apps
GET /api/user/profile     - Get user profile
PUT /api/user/profile     - Update profile
GET /api/user/favorites   - Get favorite apps
POST /api/user/favorites  - Add to favorites
DELETE /api/user/favorites/:app_id - Remove from favorites
```

## File Structure 📁

```
app-game-platform/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── store/           # Zustand state management
│   │   ├── App.jsx          # Main app component
│   │   ├── main.jsx         # App entry point
│   │   └── index.css        # Global styles
│   ├── package.json
│   ├── vite.config.js
│   └── .env
├── backend/                  # Node.js backend API
│   ├── routes/              # API route handlers
│   ├── middleware/          # Custom middleware
│   ├── config/              # Database configuration
│   ├── uploads/             # File storage directory
│   ├── database/            # SQLite database
│   ├── server.js            # Main server file
│   ├── package.json
│   └── .env
├── package.json             # Root package.json
└── README.md                # Project documentation
```

## Environment Variables 🔧

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
JWT_SECRET=your-jwt-secret-key
FRONTEND_URL=http://localhost:3000
DATABASE_PATH=./database/platform.db
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
VITE_APP_NAME=App & Game Platform
VITE_APP_VERSION=1.0.0
```

## Deployment 🌐

### GitHub Setup
1. Push code to GitHub repository
2. Enable GitHub Actions for CI/CD
3. Configure branch protection rules

### Render Deployment

#### Backend Deployment
1. Connect GitHub repository to Render
2. Create new Web Service
3. Configure build settings:
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Set environment variables:
   ```
   NODE_ENV=production
   JWT_SECRET=your-production-secret
   FRONTEND_URL=https://your-frontend-url.com
   ```

#### Frontend Deployment
1. Create new Static Site on Render
2. Connect to your GitHub repository
3. Configure build settings:
   - Build Command: `npm run build`
   - Publish Directory: `dist`
4. Set environment variable:
   ```
   VITE_API_URL=https://your-backend-url.onrender.com
   ```

## Database Schema 🗄️

### Users Table
- id, name, email, password_hash, timestamps

### Apps Table  
- id, user_id, title, description, type, category, version, tags, file_path, file_size, thumbnail_path, downloads, rating, is_published, timestamps

### Downloads Table
- id, app_id, user_id, ip_address, downloaded_at

### Favorites Table
- id, user_id, app_id, created_at

### File Uploads Table
- id, app_id, original_name, filename, mimetype, size, uploaded_at

## Development Guidelines 💻

### Code Style
- Use ESLint और Prettier for code formatting
- Follow React best practices
- Use TypeScript for type safety (future enhancement)

### Testing
- Jest for unit testing
- React Testing Library for component testing
- Supertest for API testing

### Security
- All file uploads are validated
- JWT tokens for authentication
- Rate limiting on API endpoints
- SQL injection protection with prepared statements

## Contributing 🤝

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License 📄

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support 📞

- 📧 Email: support@appgameplatform.com
- 💬 Discord: [Join our community](https://discord.gg/appgameplatform)
- 📚 Documentation: [Wiki](https://github.com/your-username/app-game-platform/wiki)

## Roadmap 🗺️

- [ ] User profiles और following system
- [ ] App ratings और reviews
- [ ] Advanced search और filtering
- [ ] Cloud storage integration (AWS S3)
- [ ] Mobile app support
- [ ] Payment system for premium features
- [ ] App analytics dashboard
- [ ] Social features (comments, sharing)

## Acknowledgments 🙏

- React team for amazing framework
- Vite for lightning-fast development
- Lucide for beautiful icons
- All contributors और beta testers

---

Made with ❤️ by [MiniMax Agent]