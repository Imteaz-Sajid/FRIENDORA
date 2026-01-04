# Instagram-Style Story Feature - Implementation Guide

## 🎯 Overview
The Story feature allows users to share temporary photos that automatically disappear after 24 hours, just like Instagram Stories.

## ✨ Key Features

### 1. **Create Stories**
- Upload images with optional captions (up to 200 characters)
- Stories automatically expire after 24 hours
- Real-time posting with instant feedback

### 2. **View Stories**
- See stories from users you follow
- Your own stories appear first
- Visual indicators for viewed/unviewed stories:
  - 🌈 **Gradient ring** = Unviewed story
  - ⚪ **Gray ring** = Already viewed
- Auto-advance through stories (5 seconds per story)
- Manual navigation with prev/next buttons
- Progress bars showing story duration

### 3. **Track Viewers**
- See who viewed your stories (owner-only feature)
- Real-time viewer count
- Viewer list with profile navigation

### 4. **Auto-Expiration**
- MongoDB TTL (Time To Live) index automatically deletes stories after 24 hours
- No manual cleanup needed
- Server-side enforcement

---

## 📁 File Structure

### Backend Files

1. **`server/models/Story.js`** - Story data model
   - Schema: owner, imageUrl, caption, viewers, createdAt
   - TTL index: expires after 86400 seconds (24 hours)
   - Automatic deletion via MongoDB

2. **`server/controllers/storyController.js`** - Business logic
   - `createStory` - Create new story
   - `getStories` - Get all stories from followed users (aggregated by user)
   - `getUserStories` - Get specific user's stories
   - `viewStory` - Mark story as viewed
   - `deleteStory` - Delete own story
   - `getStoryViewers` - Get list of viewers (owner only)

3. **`server/routes/storyRoutes.js`** - API endpoints
   - `POST /api/stories` - Create story
   - `GET /api/stories` - Get all stories
   - `GET /api/stories/user/:userId` - Get user's stories
   - `PUT /api/stories/:storyId/view` - Mark as viewed
   - `DELETE /api/stories/:storyId` - Delete story
   - `GET /api/stories/:storyId/viewers` - Get viewers

### Frontend Files

1. **`client/src/pages/Stories.js`** - Main stories page
   - Displays all available stories
   - Create story button
   - Story viewer integration

2. **`client/src/components/StoryCircle.js`** - Story preview circle
   - User avatar with gradient ring
   - Username display
   - Visual state (viewed/unviewed)

3. **`client/src/components/StoryViewer.js`** - Full-screen story viewer
   - Image display with captions
   - Progress bars for each story
   - Auto-advance (5 seconds)
   - Viewer count for own stories
   - Navigation controls

4. **`client/src/components/CreateStoryModal.js`** - Story creation modal
   - Image URL input with preview
   - Caption input (200 char limit)
   - Form validation
   - Loading states

5. **`client/src/api/stories.js`** - API helper functions
   - Axios-based API calls
   - Error handling
   - Token authentication

6. **CSS Files**
   - `StoryCircle.css` - Circle styling with gradient
   - `StoryViewer.css` - Full-screen viewer styles
   - `CreateStoryModal.css` - Modal styling
   - `Stories.css` - Main page layout

---

## 🔌 API Endpoints

### Authentication Required
All endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

### 1. Create Story
```http
POST /api/stories
Content-Type: application/json

{
  "imageUrl": "https://example.com/image.jpg",
  "caption": "Optional caption text"
}

Response:
{
  "success": true,
  "message": "Story created successfully",
  "story": {
    "_id": "...",
    "owner": { ... },
    "imageUrl": "...",
    "caption": "...",
    "viewers": [],
    "createdAt": "2026-01-03T..."
  }
}
```

### 2. Get All Stories (From Followed Users)
```http
GET /api/stories

Response:
{
  "success": true,
  "stories": [
    {
      "user": { "_id": "...", "username": "..." },
      "stories": [
        { "_id": "...", "imageUrl": "...", "caption": "...", "viewers": [], "createdAt": "..." }
      ],
      "lastStoryAt": "2026-01-03T...",
      "hasViewed": false
    }
  ]
}
```

### 3. Get User's Stories
```http
GET /api/stories/user/:userId

Response:
{
  "success": true,
  "stories": [ ... ]
}
```

### 4. Mark Story as Viewed
```http
PUT /api/stories/:storyId/view

Response:
{
  "success": true,
  "message": "Story viewed"
}
```

### 5. Delete Story
```http
DELETE /api/stories/:storyId

Response:
{
  "success": true,
  "message": "Story deleted successfully"
}
```

### 6. Get Story Viewers (Owner Only)
```http
GET /api/stories/:storyId/viewers

Response:
{
  "success": true,
  "viewers": [
    { "_id": "...", "username": "...", "firstName": "...", "lastName": "..." }
  ],
  "viewCount": 5
}
```

---

## 🎨 User Interface

### Navigation
- New "Stories" button in navbar (📸 icon)
- Accessible from `/stories` route

### Story Display
- Horizontal scrollable list of story circles
- Each circle shows user's avatar with gradient ring
- Unviewed = Colorful gradient, Viewed = Gray
- Click circle to view stories

### Story Viewer
- Full-screen immersive experience
- Progress bars at top (one per story)
- User info header (avatar, username, time)
- Auto-advance every 5 seconds
- Manual navigation: ← → buttons
- Tap sides to navigate
- Close button (×) to exit
- Viewer count for own stories (👁️ icon)

### Create Story
- Modal popup with form
- Image URL input with live preview
- Caption textarea (200 char limit)
- Character counter
- Info about 24-hour expiration
- Cancel/Submit buttons

---

## 🔒 Security & Authorization

### Ownership Checks
- **Delete Story**: Only owner can delete
- **View Viewers**: Only owner can see who viewed
- Returns 403 Forbidden for unauthorized attempts

### Data Validation
- Image URL required (400 if missing)
- Caption limited to 200 characters
- MongoDB ObjectId validation

### Authentication
- All routes protected with JWT middleware
- User must be logged in
- Token verified on every request

---

## ⚙️ Technical Implementation

### Auto-Expiration (MongoDB TTL)
```javascript
// In Story model
createdAt: {
  type: Date,
  default: Date.now,
  expires: 86400 // Auto-delete after 24 hours
}

// TTL index
storySchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });
```

### Story Aggregation
Stories are grouped by user for efficient display:
```javascript
// Multiple stories per user are aggregated
// Sorted by most recent story
// Includes view status for current user
```

### Optimistic UI
- Stories marked as viewed immediately
- API call happens in background
- Smooth user experience

### Progress Animation
- JavaScript interval-based progress bars
- 5-second duration per story
- Auto-advance on completion
- Clears on unmount to prevent memory leaks

---

## 🚀 Usage Guide

### For Users

#### Creating a Story
1. Click "Stories" in navbar or "+ Add Story" button
2. Enter image URL (use services like Imgur, Cloudinary)
3. Add optional caption (up to 200 characters)
4. Click "Share Story"
5. Story appears immediately in your stories list

#### Viewing Stories
1. Go to "Stories" page
2. See circles for users who have active stories
3. Click any circle to start viewing
4. Stories auto-advance every 5 seconds
5. Use ← → to navigate manually
6. Click × or outside to close

#### Tracking Viewers
1. View your own story
2. Click the eye icon (👁️) at bottom
3. See list of users who viewed
4. Modal shows all viewers with profiles

---

## 🛠️ Testing

### Manual Testing Steps

1. **Create Story**
   - Go to /stories
   - Click "+ Add Story"
   - Enter: `https://picsum.photos/400/600`
   - Caption: "Test story!"
   - Submit and verify it appears

2. **View Story**
   - Click your story circle
   - Verify image loads
   - Check progress bar animates
   - Verify auto-advance after 5 seconds

3. **Track Viewers**
   - As another user, view the story
   - As story owner, check viewer count
   - Verify viewer appears in list

4. **24-Hour Expiration**
   - Stories should disappear after 24 hours
   - MongoDB automatically handles cleanup

### API Testing with curl

```bash
# Create story
curl -X POST http://localhost:5000/api/stories \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"imageUrl":"https://picsum.photos/400/600","caption":"Test"}'

# Get all stories
curl http://localhost:5000/api/stories \
  -H "Authorization: Bearer YOUR_TOKEN"

# Mark as viewed
curl -X PUT http://localhost:5000/api/stories/STORY_ID/view \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get viewers
curl http://localhost:5000/api/stories/STORY_ID/viewers \
  -H "Authorization: Bearer YOUR_TOKEN"

# Delete story
curl -X DELETE http://localhost:5000/api/stories/STORY_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🐛 Troubleshooting

### Stories Not Appearing
- Check if backend server is running (port 5000)
- Verify MongoDB connection
- Check JWT token is valid
- Ensure you're following users who have stories

### Stories Not Expiring
- Verify MongoDB TTL index exists
- Check MongoDB version supports TTL (2.2+)
- MongoDB checks expired docs every ~60 seconds

### Images Not Loading
- Ensure image URLs are public and accessible
- Check CORS headers if using external services
- Use direct image URLs (not HTML pages)

### Viewer Tracking Not Working
- Verify `viewStory` API is being called
- Check browser console for errors
- Ensure user is authenticated

---

## 🎯 Future Enhancements

### Potential Features
- [ ] Video support (short clips)
- [ ] Story replies/reactions
- [ ] Story highlights (saved stories)
- [ ] Multiple images per story
- [ ] Drawing/text overlay tools
- [ ] Direct image upload (vs URL)
- [ ] Story privacy settings
- [ ] Music/audio support
- [ ] Story templates/filters
- [ ] Analytics dashboard

---

## 📊 Database Schema

```javascript
Story {
  _id: ObjectId,
  owner: ObjectId (ref: User),
  imageUrl: String (required),
  caption: String (max 200 chars),
  viewers: [ObjectId] (ref: User),
  createdAt: Date (indexed, TTL 24h)
}

Indexes:
- { owner: 1, createdAt: -1 } - Query user stories efficiently
- { createdAt: 1, expireAfterSeconds: 86400 } - Auto-delete
```

---

## ✅ Feature Checklist

- ✅ Backend model with TTL auto-expiration
- ✅ RESTful API endpoints
- ✅ JWT authentication on all routes
- ✅ Story creation with validation
- ✅ Story viewing with auto-advance
- ✅ Viewer tracking
- ✅ Progress bars and animations
- ✅ Responsive design
- ✅ Error handling
- ✅ Optimistic UI updates
- ✅ Owner-only delete/viewer access
- ✅ Integration with existing navbar
- ✅ Follow system integration
- ✅ 24-hour automatic deletion

---

## 📞 Support

For issues or questions:
1. Check console logs (browser + server)
2. Verify MongoDB connection
3. Check JWT token validity
4. Review API responses in Network tab
5. Check this documentation

---

**Version**: 1.0.0  
**Date**: January 3, 2026  
**Author**: Suraiya  
**Status**: ✅ Production Ready
