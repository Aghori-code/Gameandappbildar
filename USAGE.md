# Usage Guide 📖

## Quick Start (5 Minutes)

### 1. Installation
```bash
# Clone repository
git clone https://github.com/your-username/app-game-platform.git
cd app-game-platform

# Install dependencies
npm run install:all

# Setup environment
cd backend && cp .env.example .env
cd ../frontend && cp .env.example .env

# Start development
cd ..
npm run dev
```

### 2. First Steps
1. **Visit Application**: http://localhost:3000
2. **Demo Login**: Use `demo@example.com` / `demo123`
3. **Upload App**: Click "Upload" button
4. **Test Download**: Try downloading your uploaded app

## User Guide

### For Regular Users

#### Account Creation
1. Click "Sign Up" on homepage
2. Fill registration form:
   - **Name**: आपका full name
   - **Email**: Valid email address
   - **Password**: Minimum 6 characters
3. Click "Account बनाएं"
4. Login करने के बाद dashboard पर redirect होंगे

#### Browsing Apps
1. **Homepage**: Featured apps और games देखें
2. **Search**: Top search bar का use करें
3. **Filters**: Type (App/Game) और category filter करें
4. **App Details**: किसी भी app पर click करके details देखें

#### Downloading Apps
1. **Login Required**: Download के लिए login करना जरूरी है
2. **Click Download**: App detail page पर download button
3. **File Download**: Automatic download start होगी
4. **Installation**: Downloaded file को install करें

#### Managing Favorites
1. **Add to Favorites**: Heart icon click करें
2. **View Favorites**: User dashboard में जाकर देखें
3. **Remove**: Heart icon फिर से click करके remove करें

### For Developers/Creators

#### App Upload Process
1. **Login**: अपने account में login करें
2. **Navigate to Upload**: Dashboard या navbar से "Upload" पर click
3. **Fill Basic Info**:
   - **Title**: App का नाम
   - **Type**: App, Game, Tool, या Utility
   - **Category**: Appropriate category select करें
   - **Version**: Version number (default: 1.0.0)
   - **Description**: Detailed description
   - **Tags**: Comma-separated tags
4. **Upload Files**: 
   - **Main File**: App/game file (ZIP, EXE, APK, etc.)
   - **Thumbnail**: Optional app icon/image
5. **Publish**: App को immediately publish या draft रखें

#### Dashboard Management
1. **View Stats**: Total apps, downloads, ratings
2. **Manage Apps**: 
   - **Edit**: App details update करें
   - **Publish/Unpublish**: Visibility control करें
   - **Delete**: Permanently delete करें
3. **Analytics**: Download trends और performance

#### Publishing Best Practices
1. **Compelling Title**: Clear और attractive title
2. **Good Description**: Detailed features और benefits
3. **Proper Tags**: Relevant tags for discoverability
4. **Attractive Thumbnail**: Eye-catching visual
5. **Quality File**: Well-tested, bug-free software

## Feature Guide

### Search & Discovery
- **Text Search**: Title, description, और tags में search
- **Type Filter**: Apps, Games, Tools filter करें
- **Category Filter**: By category filter करें
- **Sort Options**: Latest, popular, highest rated

### File Management
- **Multiple Formats**: ZIP, EXE, APK, DMG, MSI support
- **File Size**: Up to 100MB per file
- **Thumbnail**: PNG, JPG, GIF (up to 5MB)
- **Version Control**: Track different versions

### User Features
- **Rating System**: Apps को rate करें
- **Download Tracking**: Download history maintain करें
- **User Profiles**: Creator profiles देखें
- **Responsive Design**: Mobile और desktop friendly

## Admin Features

### Content Management
1. **Approve Apps**: Review और approve submissions
2. **Moderate Content**: Inappropriate content handle करें
3. **User Management**: User accounts manage करें
4. **Analytics**: Platform-wide statistics

### Technical Management
1. **Database Maintenance**: Regular backups
2. **File Cleanup**: Remove unused files
3. **Performance Monitoring**: Server performance track करें
4. **Security Updates**: Regular security patches

## Troubleshooting

### Common User Issues

#### Login Problems
**Issue**: Can't login
**Solutions**:
1. Check email और password
2. Try password reset
3. Use demo account: `demo@example.com` / `demo123`
4. Clear browser cache

#### Upload Failures
**Issue**: File upload fails
**Solutions**:
1. Check file size (max 100MB)
2. Verify file format supported
3. Check internet connection
4. Try different browser

#### Download Issues
**Issue**: Download not working
**Solutions**:
1. Login करे हुए होना चाहिए
2. App published होना चाहिए
3. Disable popup blocker
4. Try different browser

#### App Not Visible
**Issue**: Uploaded app not showing
**Solutions**:
1. Check publish status
2. Wait for processing
3. Refresh page
4. Check dashboard status

### Developer Issues

#### Build Errors
**Issue**: Frontend build fails
**Solutions**:
```bash
# Clear cache
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version  # Should be 18+
```

#### Database Errors
**Issue**: Database connection fails
**Solutions**:
```bash
# Reset database
rm backend/database/platform.db
npm run dev  # Will recreate
```

#### File Upload Errors
**Issue**: File upload directory issues
**Solutions**:
```bash
# Create directories
mkdir -p backend/uploads/{files,thumbnails}
chmod 755 backend/uploads
```

## Best Practices

### For Users
1. **Strong Password**: Use unique, strong passwords
2. **Regular Updates**: Keep apps updated
3. **Safe Downloads**: Only download from trusted sources
4. **Backup Data**: Regular data backups

### For Developers
1. **Testing**: Thoroughly test apps before upload
2. **Clear Documentation**: Provide good descriptions
3. **Regular Updates**: Update apps regularly
4. **User Feedback**: Respond to user reviews
5. **Security**: Include security considerations

### For Administrators
1. **Regular Backups**: Daily database backups
2. **Security Monitoring**: Monitor for threats
3. **Performance Optimization**: Regular performance reviews
4. **User Support**: Provide prompt support
5. **Documentation**: Keep documentation updated

## API Usage

### Authentication
```javascript
// Login
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

// Register
POST /api/auth/register
{
  "name": "User Name",
  "email": "user@example.com", 
  "password": "password123"
}
```

### Apps
```javascript
// Get all apps
GET /api/apps?search=game&type=game&page=1&limit=20

// Get single app
GET /api/apps/123

// Create app
POST /api/apps
Content-Type: multipart/form-data

// Download app
GET /api/apps/123/download
Authorization: Bearer <token>
```

### User Management
```javascript
// Get user apps
GET /api/user/apps
Authorization: Bearer <token>

// Update profile
PUT /api/user/profile
Authorization: Bearer <token>
{
  "name": "New Name",
  "email": "new@email.com"
}
```

## Integration Examples

### Using with Postman
1. **Base URL**: `http://localhost:5000/api`
2. **Authentication**: Use Bearer token
3. **Content-Type**: `application/json` for JSON, `multipart/form-data` for files

### Using with curl
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"demo123"}'

# Upload app
curl -X POST http://localhost:5000/api/apps \
  -H "Authorization: Bearer <token>" \
  -F "title=My App" \
  -F "description=App description" \
  -F "type=app" \
  -F "category=productivity" \
  -F "files=@app.zip"
```

## Support & Help

### Getting Help
1. **Documentation**: Check README और guides
2. **GitHub Issues**: Report bugs या request features
3. **Community**: Join Discord या forums
4. **Email Support**: support@appgameplatform.com

### Contributing
1. **Bug Reports**: Detailed reproduction steps
2. **Feature Requests**: Clear description
3. **Code Contributions**: Follow coding standards
4. **Documentation**: Help improve guides

---

यह guide regularly update होती रहेगी। Latest version के लिए repository check करते रहें।