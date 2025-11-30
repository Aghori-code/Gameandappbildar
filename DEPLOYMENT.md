# Deployment Guide 🚀

## Overview

यह guide आपको App & Game Platform को live production environment में deploy करने में help करेगा। हम Render platform का use करेंगे क्योंकि यह simple, reliable, और cost-effective है।

## Render Platform Setup

### 1. Create Render Account
1. [Render.com](https://render.com) पर जाएं
2. Sign up with GitHub, Google, या email
3. Connect your GitHub account

### 2. Repository Setup
1. अपना code GitHub पर push करें
2. Repository को public या private रख सकते हैं
3. Ensure proper folder structure:
   ```
   app-game-platform/
   ├── frontend/
   ├── backend/
   ├── docs/
   └── README.md
   ```

## Backend Deployment

### Step 1: Create Web Service
1. Render Dashboard पर जाएं
2. "New +" button click करें
3. "Web Service" select करें
4. GitHub repository connect करें
5. अपना repository select करें

### Step 2: Configure Build Settings
**Service Settings:**
- **Name**: `app-game-platform-backend`
- **Region**: Closest to your users
- **Branch**: `main` (या आपका default branch)
- **Root Directory**: `backend`

**Build & Deploy Settings:**
- **Build Command**: `npm install`
- **Start Command**: `npm start`

### Step 3: Environment Variables
Environment section में add करें:

```env
NODE_ENV=production
PORT=10000
JWT_SECRET=your-very-long-secure-random-jwt-secret-key-for-production
FRONTEND_URL=https://your-frontend-app.onrender.com
DATABASE_PATH=./database/platform.db
BCRYPT_ROUNDS=12
```

**Important Notes:**
- JWT_SECRET को very long और random रखें
- FRONTEND_URL में अपना deployed frontend URL use करें
- PORT को automatically assign होने दें (Render handle करेगा)

### Step 4: Database Setup
```bash
# SQLite database automatically create होगा
# कोई separate database setup की जरूरत नहीं
```

### Step 5: File Storage
```bash
# File uploads automatically handle होंगे
# Render file system में store होंगी
# Persistent across deployments
```

## Frontend Deployment

### Step 1: Create Static Site
1. Render Dashboard पर जाएं
2. "New +" button click करें  
3. "Static Site" select करें
4. GitHub repository connect करें
5. अपना repository select करें

### Step 2: Configure Build Settings
**Service Settings:**
- **Name**: `app-game-platform-frontend`
- **Branch**: `main`
- **Root Directory**: `frontend`

**Build & Deploy Settings:**
- **Build Command**: `npm run build`
- **Publish Directory**: `dist`

### Step 3: Environment Variables
Environment section में add करें:

```env
VITE_API_URL=https://your-backend-app.onrender.com
VITE_APP_NAME=App & Game Platform
VITE_APP_VERSION=1.0.0
```

**Important:** Backend URL को correct रखें (जो Render ne assign किया होगा)

## Post-Deployment Configuration

### Step 1: Update URLs
1. Backend deployed होने के बाद, आपको URL मिलेगा (जैसे: `https://app-game-platform-backend.onrender.com`)
2. Frontend environment variables में इस URL को use करें
3. Frontend redeploy करें with updated backend URL

### Step 2: Test Deployment
1. **Backend Health Check**: Visit `https://your-backend.onrender.com/api/health`
2. **Frontend**: Visit `https://your-frontend.onrender.com`
3. **Demo Login**: Test with demo credentials
4. **File Upload**: Test file upload functionality

## Custom Domain Setup (Optional)

### Step 1: Purchase Domain
- Domain registrar से domain purchase करें (Namecheap, GoDaddy, etc.)

### Step 2: Configure DNS
Render dashboard में:
1. Settings > Custom Domains
2. Add your domain
3. Configure DNS records:
   ```
   Type: CNAME
   Name: www
   Value: your-frontend.onrender.com

   Type: CNAME  
   Name: @
   Value: your-frontend.onrender.com
   ```

### Step 3: SSL Certificate
Render automatically SSL certificate provide करता है।
- Check: `https://yourdomain.com`

## Environment Variables for Production

### Complete Backend Configuration
```env
NODE_ENV=production
PORT=10000
JWT_SECRET=super-long-secure-random-key-minimum-64-characters
FRONTEND_URL=https://yourdomain.com
DATABASE_PATH=./database/platform.db
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Complete Frontend Configuration  
```env
VITE_API_URL=https://your-backend-domain.com
VITE_APP_NAME=App & Game Platform
VITE_APP_VERSION=1.0.0
```

## Monitoring & Maintenance

### Render Dashboard Monitoring
- **Metrics**: CPU, Memory, Bandwidth usage
- **Logs**: Real-time error logs
- **Uptime**: Automatic monitoring

### Backup Strategy
```bash
# Database backup (manual process)
# Download SQLite database file regularly
# Store in secure location

# File uploads backup
# Consider cloud storage for production
```

### Updates & Maintenance
1. **Code Updates**: Push to GitHub → Automatic deployment
2. **Environment Changes**: Update in Render dashboard
3. **Database Migrations**: Manual process required

## Performance Optimization

### Frontend Optimization
- Enable gzip compression
- Configure proper cache headers
- Use CDN for static assets
- Optimize images और assets

### Backend Optimization
- Enable compression middleware
- Implement proper rate limiting
- Optimize database queries
- Use connection pooling

## Troubleshooting

### Common Deployment Issues

#### Issue: Build Fails
**Backend Build Error:**
```bash
# Check package.json scripts
# Ensure all dependencies are listed
# Verify Node.js version compatibility
```

**Frontend Build Error:**
```bash
# Check Vite configuration
# Verify all dependencies
# Check environment variables
```

#### Issue: API Connection Failed
```bash
# Verify backend URL in frontend .env
# Check CORS configuration in backend
# Ensure both services are deployed
```

#### Issue: File Upload Not Working
```bash
# Check file upload directory permissions
# Verify file size limits
# Check multer configuration
```

#### Issue: Database Errors
```bash
# SQLite database file permissions
# Check database path in environment
# Verify foreign key constraints
```

### Health Check Commands
```bash
# Backend health
curl https://your-backend.onrender.com/api/health

# Database connection
# Check application logs in Render dashboard
```

## Security Considerations

### Production Security
1. **JWT Secret**: Use very long, random secret
2. **Environment Variables**: Never commit secrets to Git
3. **HTTPS**: Always use HTTPS in production
4. **Rate Limiting**: Implement proper rate limits
5. **File Validation**: Validate all file uploads
6. **CORS**: Configure proper CORS settings

### Security Headers
Backend automatically includes security headers via Helmet middleware.

## Scaling Considerations

### Render Scaling
- **Free Tier**: Limited resources
- **Paid Plans**: Better performance और scaling
- **Database**: SQLite suitable for medium traffic
- **File Storage**: Consider cloud storage for high traffic

### Alternative Deployment Options
- **Vercel**: Frontend + serverless functions
- **Netlify**: Frontend + serverless functions  
- **Heroku**: Full-stack deployment
- **DigitalOcean**: VPS deployment
- **AWS**: Enterprise-level deployment

## Cost Estimation

### Render Pricing (as of 2024)
- **Free Tier**: $0/month (limited resources)
- **Starter**: $7/month (better performance)
- **Standard**: $25/month (production-ready)

### Additional Costs
- **Domain**: $10-15/year
- **SSL**: Free (Let's Encrypt)
- **CDN**: Optional, $0-20/month

## Post-Deployment Checklist

- [ ] Backend health check working
- [ ] Frontend loading properly
- [ ] User registration/login working
- [ ] File upload functionality tested
- [ ] Database operations working
- [ ] Error handling tested
- [ ] Performance acceptable
- [ ] Security measures implemented
- [ ] Monitoring setup complete
- [ ] Backup strategy planned

## Support & Resources

### Render Documentation
- [Render Docs](https://render.com/docs)
- [Render Community](https://community.render.com/)

### Deployment Help
- GitHub Issues: Report bugs
- Discord: Join developer community
- Email: support@appgameplatform.com

---

Deployment के दौरान कोई भी issue आने पर, detailed logs और error messages के साथ support से contact करें।