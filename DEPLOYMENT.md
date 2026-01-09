# Deployment Guide

## Backend Deployment (Render/Railway)

### Prerequisites
- MongoDB Atlas account (recommended) or MongoDB instance
- Gmail account with App Password enabled

### Steps

1. **Push code to GitHub/GitLab**

2. **Create new service on Render/Railway**
   - Connect your repository
   - Select Node.js as the environment

3. **Set Environment Variables:**
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/smarthealthcare
   JWT_SECRET=your_super_secret_jwt_key_min_32_characters
   PORT=5000
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend-url.vercel.app
   BACKEND_URL=https://your-backend-url.onrender.com
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_gmail_app_password
   ```

4. **Build Settings:**
   - Build Command: `npm install`
   - Start Command: `npm start`

5. **Verify Deployment:**
   - Check health endpoint: `https://your-backend-url.onrender.com/health`
   - Should return: `{"status":"OK","message":"Server is running"}`

### Common Issues & Solutions

**Issue: MongoDB connection fails**
- Solution: Check MONGO_URI format and network access in MongoDB Atlas

**Issue: Port binding error**
- Solution: Ensure PORT is set in environment variables (Render uses process.env.PORT automatically)

**Issue: Missing dependencies**
- Solution: Ensure package.json includes all dependencies and engines field specifies Node version

**Issue: File uploads fail**
- Solution: Create uploads directory in build process or use cloud storage (S3, Cloudinary)

## Frontend Deployment (Vercel/Netlify)

### Steps

1. **Push code to GitHub/GitLab**

2. **Import project on Vercel/Netlify**
   - Connect your repository
   - Select frontend folder as root (or configure build settings)

3. **Set Environment Variables:**
   ```
   VITE_API_URL=https://your-backend-url.onrender.com/api
   VITE_FRONTEND_URL=https://your-frontend-url.vercel.app
   ```

4. **Build Settings (Vercel):**
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

5. **Build Settings (Netlify):**
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`

### Common Issues & Solutions

**Issue: CORS errors**
- Solution: Ensure FRONTEND_URL in backend matches your frontend URL exactly

**Issue: API calls fail**
- Solution: Verify VITE_API_URL is correct and backend is accessible

**Issue: Environment variables not working**
- Solution: Vite requires VITE_ prefix. Restart dev server after changes.

## Production Checklist

- [ ] All environment variables set
- [ ] MongoDB connection string configured
- [ ] JWT_SECRET is strong and unique
- [ ] Email credentials configured
- [ ] CORS configured correctly
- [ ] Health check endpoint working
- [ ] File uploads directory exists or cloud storage configured
- [ ] Error logging enabled
- [ ] Rate limiting configured
- [ ] HTTPS enabled (automatic on Vercel/Render)

## Monitoring

- Check server logs regularly
- Monitor MongoDB connection
- Monitor email sending success rate
- Set up error tracking (Sentry, etc.)
- Monitor API response times
