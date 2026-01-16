# Deployment Guide

## Pre-Deployment Checklist

- [ ] Update all environment variables for production
- [ ] Set secure JWT secrets (use strong random strings)
- [ ] Configure CORS for production domain
- [ ] Set up MongoDB (Atlas recommended)
- [ ] Enable HTTPS
- [ ] Set up error logging/monitoring
- [ ] Configure rate limiting
- [ ] Test all features in staging environment

## Backend Deployment

### Option 1: Railway / Render

1. **Connect Repository**
   - Link your GitHub repository
   - Select the `server` directory as root

2. **Environment Variables**
   ```
   PORT=5000
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=your-production-secret
   JWT_REFRESH_SECRET=your-production-refresh-secret
   JWT_EXPIRE=15m
   JWT_REFRESH_EXPIRE=7d
   CLIENT_URL=https://your-frontend-domain.com
   NODE_ENV=production
   ```

3. **Build Command**
   ```
   npm install
   ```

4. **Start Command**
   ```
   npm start
   ```

### Option 2: Heroku

1. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   ```

2. **Create App**
   ```bash
   cd server
   heroku create your-app-name
   ```

3. **Set Environment Variables**
   ```bash
   heroku config:set MONGODB_URI=your-connection-string
   heroku config:set JWT_SECRET=your-secret
   # ... set all other variables
   ```

4. **Deploy**
   ```bash
   git push heroku main
   ```

### Option 3: AWS / DigitalOcean

1. **Set up EC2/Droplet**
   - Ubuntu 20.04+ recommended
   - Install Node.js 18+
   - Install PM2: `npm install -g pm2`

2. **Clone Repository**
   ```bash
   git clone your-repo
   cd Chatt-App/server
   ```

3. **Install Dependencies**
   ```bash
   npm install --production
   ```

4. **Create `.env` File**
   ```bash
   nano .env
   # Add all environment variables
   ```

5. **Start with PM2**
   ```bash
   pm2 start index.js --name chatt-app
   pm2 save
   pm2 startup
   ```

6. **Set up Nginx Reverse Proxy**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   cd client
   vercel
   ```

3. **Environment Variables**
   - Add `VITE_API_URL` in Vercel dashboard
   - Set to your backend URL

### Option 2: Netlify

1. **Build Command**
   ```bash
   npm run build
   ```

2. **Publish Directory**
   ```
   dist
   ```

3. **Environment Variables**
   - Add `VITE_API_URL` in Netlify dashboard

### Option 3: AWS S3 + CloudFront

1. **Build**
   ```bash
   cd client
   npm run build
   ```

2. **Upload to S3**
   ```bash
   aws s3 sync dist/ s3://your-bucket-name
   ```

3. **Configure CloudFront**
   - Create distribution
   - Point to S3 bucket
   - Enable HTTPS

## MongoDB Setup

### MongoDB Atlas (Recommended)

1. **Create Cluster**
   - Go to mongodb.com/cloud/atlas
   - Create free cluster

2. **Get Connection String**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/chatt-app
   ```

3. **Network Access**
   - Add your server IP or 0.0.0.0/0 (less secure)

4. **Database User**
   - Create database user with read/write permissions

## Environment Variables Reference

### Backend (.env)
```env
# Server
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://...

# JWT
JWT_SECRET=use-strong-random-string-here
JWT_REFRESH_SECRET=use-another-strong-random-string
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# CORS
CLIENT_URL=https://your-frontend-domain.com

# Cloudinary (Optional)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### Frontend (.env)
```env
VITE_API_URL=https://your-backend-domain.com
```

## Post-Deployment

1. **Test Authentication**
   - Register new user
   - Login
   - Check token refresh

2. **Test Real-time Features**
   - Send messages
   - Check typing indicators
   - Verify read receipts

3. **Monitor Logs**
   - Check for errors
   - Monitor performance
   - Set up alerts

4. **SSL/HTTPS**
   - Use Let's Encrypt (free)
   - Or CloudFlare SSL

## Scaling Considerations

### Horizontal Scaling
- Use Redis adapter for Socket.IO
- Load balancer for multiple servers
- Database read replicas

### Performance
- Enable CDN for static assets
- Optimize images
- Database indexing
- Connection pooling

## Security Hardening

1. **Rate Limiting**
   ```javascript
   // Add to server/index.js
   import rateLimit from 'express-rate-limit';
   
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   });
   
   app.use('/api/', limiter);
   ```

2. **Helmet.js**
   ```bash
   npm install helmet
   ```
   ```javascript
   import helmet from 'helmet';
   app.use(helmet());
   ```

3. **Input Sanitization**
   - Already handled by Zod validation
   - Consider adding DOMPurify for XSS

4. **Database Security**
   - Use strong passwords
   - Enable IP whitelisting
   - Regular backups

## Monitoring

### Recommended Tools
- **Sentry**: Error tracking
- **LogRocket**: Session replay
- **New Relic**: Performance monitoring
- **MongoDB Atlas**: Database monitoring

## Backup Strategy

1. **Database Backups**
   - MongoDB Atlas: Automatic daily backups
   - Manual: `mongodump` weekly

2. **Code Backups**
   - Git repository (GitHub/GitLab)
   - Tag releases

3. **Environment Variables**
   - Store securely (1Password, LastPass)
   - Document in secure location

## Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check `CLIENT_URL` matches frontend domain
   - Verify CORS middleware configuration

2. **Socket.IO Connection Issues**
   - Check WebSocket support on hosting
   - Verify Socket.IO version compatibility

3. **Database Connection**
   - Verify MongoDB URI
   - Check network access rules
   - Test connection string

4. **Build Errors**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility
   - Verify all environment variables

## Support

For deployment issues:
1. Check logs (server and client)
2. Verify environment variables
3. Test API endpoints
4. Check database connectivity
5. Review error messages


