# Cloudinary Setup Guide

## 🚀 Quick Setup

### Step 1: Create Cloudinary Account

1. Go to [cloudinary.com](https://cloudinary.com/)
2. Click **Sign Up for Free**
3. Create an account (free tier includes 25GB storage and 25GB bandwidth/month)

### Step 2: Get Your Credentials

After signing up, you'll see your **Dashboard** with:

- **Cloud Name**: Your account identifier
- **API Key**: Public key for API access
- **API Secret**: Private key (keep this secret!)

### Step 3: Configure Your Server

Open `server/.env` and replace the placeholder values:

```env
CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
CLOUDINARY_API_KEY=your_actual_api_key
CLOUDINARY_API_SECRET=your_actual_api_secret
```

**Example:**
```env
CLOUDINARY_CLOUD_NAME=friendora-app
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=AbCdEfGhIjKlMnOpQrStUvWxYz
```

### Step 4: Restart Your Server

```bash
cd server
npm start
```

## ✅ How It Works

### Image Compression Settings

Your app is configured with optimal compression:

- **Max Dimensions**: 1080x1920 pixels (perfect for stories)
- **Quality**: Auto-optimized by Cloudinary
- **Format**: Auto (WebP when browser supports it)
- **Progressive Loading**: Enabled for faster initial display
- **File Size Limit**: 10MB maximum

### Upload Flow

1. User selects image from device
2. Frontend validates file (type, size)
3. Image uploaded to Cloudinary via backend endpoint
4. Cloudinary automatically compresses and optimizes
5. Returns optimized image URL
6. Story saved with Cloudinary URL

### Benefits

✅ **Automatic Compression**: Images are compressed without quality loss
✅ **Fast Loading**: CDN delivery from 200+ locations worldwide
✅ **Server Protection**: No image processing on your server
✅ **Format Optimization**: WebP for modern browsers, fallback for older ones
✅ **Bandwidth Savings**: Progressive loading and optimal compression

## 🎨 Using the Feature

### For Users

1. Click **+ Add Your Story** on Stories page
2. Choose **📁 Upload from Device**
3. Select image (JPG, PNG, GIF, or WebP)
4. Add optional caption
5. Click **Share Story**

Or use **🔗 Use Image URL** to share from existing URLs.

## 📊 Cloudinary Free Tier Limits

- **Storage**: 25 GB
- **Bandwidth**: 25 GB/month
- **Transformations**: 25 credits/month
- **Images**: Unlimited

Perfect for development and small-to-medium apps!

## 🔒 Security Best Practices

1. **Never commit .env file** (already in .gitignore)
2. **Keep API Secret private** (don't share or expose)
3. **Use environment variables** on production servers
4. **Rotate credentials** if compromised

## 🐛 Troubleshooting

### Error: "Invalid credentials"
- Check that Cloud Name, API Key, and API Secret are correct
- Ensure no extra spaces in .env file
- Restart server after changing .env

### Error: "Upload failed"
- Check your internet connection
- Verify Cloudinary account is active
- Check file size (must be under 10MB)
- Ensure file is a valid image

### Images not loading
- Check Cloudinary dashboard for uploaded files
- Verify the URL in your MongoDB database
- Check browser console for errors

## 📚 Additional Resources

- [Cloudinary Documentation](https://cloudinary.com/documentation)
- [Image Optimization Guide](https://cloudinary.com/documentation/image_optimization)
- [Node.js SDK](https://cloudinary.com/documentation/node_integration)

---

**Need Help?** Check the Cloudinary dashboard or contact support at support@cloudinary.com
