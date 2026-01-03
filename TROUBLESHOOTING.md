# Friendora Troubleshooting Guide 🔧

## Common Issues & Solutions

### 1. Stories Not Showing After Upload ❓

**Problem:** "I uploaded a story but it's not visible anywhere"

**Solutions:**
1. **Refresh the page** - Sometimes cache prevents showing new stories
   - Press `Ctrl+R` or `Cmd+R` to hard refresh
   
2. **Check upload completion**
   - If form closed automatically → upload successful
   - If modal stayed open → check file size (max 10MB)
   - If error message → check internet connection

3. **Verify image format**
   - Supported: JPG, PNG, GIF, WebP
   - Not supported: HEIC, BMP, TIFF
   - Convert if needed

4. **Wait for compression**
   - First time upload may take 2-3 seconds
   - Don't refresh during upload (loading spinner visible)

5. **Clear browser cache**
   - Chrome: Ctrl+Shift+Delete → Clear browsing data
   - Firefox: Ctrl+Shift+Delete → Clear recent history
   - Safari: Cmd+Y → Clear history

**Still not working?**
- Open browser console: F12
- Look for red error messages
- Check network tab (should see POST to /upload/story-image)
- Contact support with console errors

---

### 2. Profile Picture Won't Save ("Something Went Wrong") ❌

**Problem:** "Error saving profile picture"

**Solutions:**

1. **Check file size**
   - Maximum: 10 MB
   - Right-click image → Properties → Size
   - If too large, compress locally or choose different image

2. **Verify file format**
   - Supported: JPG, PNG, GIF, WebP
   - If HEIC (iPhone): Convert to JPG first
   - Use online converter if needed

3. **Clear browser data**
   ```
   Chrome: Settings → Privacy → Clear browsing data
   Firefox: History → Clear Recent History
   Safari: Develop → Empty Web Storage
   ```

4. **Try different image**
   - Current image might be corrupt
   - Take a new photo or use different file

5. **Check internet connection**
   - Cloudinary requires good connection
   - Try on WiFi if on mobile data
   - Restart router if slow

6. **Try in incognito/private mode**
   - Chrome: Ctrl+Shift+N
   - Firefox: Ctrl+Shift+P
   - Safari: Cmd+Shift+N
   - Bypasses cache/extensions

7. **Wait longer**
   - Compression takes 2-3 seconds
   - Don't submit form twice
   - Watch for "Saving..." indicator

**Still failing?**
- Open console: F12
- Check Network tab for failed requests
- Error should show upload issue
- Try later (might be Cloudinary downtime)

---

### 3. Can't See Who Liked My Post 👍

**Problem:** "Like count number isn't clickable"

**Solutions:**

1. **Make sure post has likes**
   - Ask friend to like your post
   - Like your own post from different account
   - Refresh page to see new likes

2. **Click on the NUMBER only**
   - ❌ DON'T click the heart icon (❤️)
   - ✅ DO click the count number (e.g., "25")
   - Try again if you clicked wrong spot

3. **Post must have at least 1 like**
   - No likes = no modal to show
   - Ask someone to like first
   - Then click the count

4. **Refresh page**
   - Browser cache might show old like count
   - F5 or Ctrl+R to refresh
   - Re-open post after reload

5. **Try different post**
   - Your issue might be with specific post
   - Create new post, get likes, click count
   - See if modal opens for new post

**Still not working?**
- F12 → Console tab
- Should see no errors
- Try in different browser
- Check browser supports modals (all modern browsers do)

---

### 4. Story Viewer Not Opening ❌

**Problem:** "Can't view stories by clicking profile picture"

**Solutions:**

1. **Profile must have story ring**
   - Look for **gradient ring** around profile picture
   - Plain profile = no stories yet
   - Ensure they created a story (not expired)

2. **Click on the profile picture**
   - ❌ DON'T click username text
   - ✅ DO click the **circular avatar image**
   - Position cursor over avatar
   - Should see "View story" tooltip
   - Then click

3. **Stories might have expired**
   - Stories auto-delete after 24 hours
   - If ring is gone = stories expired
   - Ask user to create new story

4. **Refresh feed**
   - New stories might not show immediately
   - F5 or Ctrl+R to refresh
   - Look for gradient rings again

5. **Check internet**
   - Viewer needs images to load
   - Slow connection = slow loading
   - Wait for full image load

6. **Try on Stories page**
   - Go to Feed → Stories section
   - Try clicking story circles there
   - If it works, Feed click might have issue

**Still not working?**
- Check F12 console for errors
- Try in different browser
- Ensure JavaScript enabled
- Check if story owner deleted it

---

### 5. Profile Picture Upload Timeout ⏱️

**Problem:** "Upload is taking forever / stuck"

**Solutions:**

1. **Check internet speed**
   - Run speedtest.net
   - Need at least 2 Mbps upload speed
   - WiFi faster than mobile data
   - Try switching networks

2. **Cancel and retry**
   - Refresh page (F5)
   - Close modal, reopen
   - Try uploading again
   - Sometimes network hiccup needs retry

3. **Try smaller file**
   - Compress image locally
   - Use https://tinypng.com/ for compression
   - Then upload compressed version
   - Should upload much faster

4. **Use desktop instead of mobile**
   - Desktop typically has better upload speed
   - Mobile 4G might be slow
   - Desktop WiFi recommended

5. **Try different image**
   - Current file might be corrupted
   - Try a different photo
   - Test with small image first

6. **Check browser file size limit**
   - Most browsers support up to 2GB
   - Your image likely much smaller
   - Issue is probably internet, not browser

**Still timeout?**
- Try again later (might be server maintenance)
- Contact tech support
- Provide file size and internet speed

---

### 6. Images Look Blurry After Upload 🔍

**Problem:** "My story or profile picture looks low quality"

**Solutions:**

1. **This is normal!**
   - Cloudinary compresses images automatically
   - Quality set to "auto:good" (good balance)
   - Smaller file = faster loading
   - Still looks good on all devices

2. **If very blurry:**
   - Original image might be very large (8K+)
   - Compression is working correctly
   - Upload a smaller original image
   - Quality will be better

3. **Check display zoom**
   - Browser zoom might be affecting view
   - Try Ctrl+0 to reset zoom (Chrome/Firefox)
   - Cmd+0 (Mac)
   - Image should look normal

4. **Not actual issue**
   - Compression is expected
   - Other users will see fine quality
   - This is how Instagram works too

---

### 7. Likes Modal Shows "Loading..." Forever ⏳

**Problem:** "Likes modal open but stuck on loading"

**Solutions:**

1. **Wait a few more seconds**
   - Initial load might take 3-5 seconds
   - Database query takes time
   - Be patient before refreshing

2. **Close and reopen**
   - Click X to close modal
   - Click like count again
   - Fresh request might load successfully

3. **Refresh page**
   - F5 or Ctrl+R
   - Re-navigate to post
   - Try clicking like count again

4. **Check internet**
   - Make sure you're connected
   - Slow connection = slow load
   - Switch to better WiFi

5. **Try different post**
   - Your issue might be with specific post's data
   - Create new post with likes
   - Test with new post

**Still loading?**
- F12 → Network tab
- Look for failed requests (red)
- Might be API endpoint error
- Try again in 5 minutes (server might be restarting)

---

### 8. Stories Older Than 24 Hours Still Showing 📅

**Problem:** "Saw someone's story from yesterday - shouldn't be deleted?"

**Solutions:**

1. **24 hours is from creation**
   - Story expires exactly 24 hours after posting
   - Not midnight every day
   - If posted 3pm yesterday → expires 3pm today

2. **Refresh page**
   - Browser cache might show old data
   - F5 to refresh
   - Old stories should disappear

3. **Clear cache**
   - Browser saved old story data
   - Ctrl+Shift+Delete to clear
   - Reload page
   - Try again

4. **Different time zones**
   - Server uses UTC
   - Your local time might be different
   - Story expires based on UTC, not your zone

**Not a bug!**
- MongoDB TTL index deletes after 24 hours
- This is working as designed
- Auto-cleanup happens automatically

---

### 9. Can't Edit Profile Bio ❌

**Problem:** "Bio not saving or character limit issue"

**Solutions:**

1. **Bio limit is 150 characters**
   - Remove extra characters
   - Keep it concise
   - Most users do 50-100 characters

2. **Special characters might not work**
   - Stick to letters, numbers, emoji
   - Avoid HTML tags
   - Standard punctuation is fine

3. **Click Save Changes**
   - Don't just close modal
   - Must click "Save Changes" button
   - Wait for success message

4. **Clear browser cache**
   - Old bio might be cached
   - Ctrl+Shift+Delete
   - Reload page
   - Try editing again

---

### 10. Image Won't Upload at All 🚫

**Problem:** "No error message, upload just doesn't work"

**Solutions:**

1. **JavaScript might be disabled**
   - Enable JavaScript in browser settings
   - Chrome: Settings → Privacy → JavaScript
   - Then reload page

2. **Pop-up blocker blocking form**
   - Check if pop-up blocker active
   - Add site to whitelist
   - Reload page

3. **Old browser version**
   - Update browser to latest version
   - Chrome auto-updates usually
   - Firefox: Help → About Firefox
   - Safari: Update through App Store

4. **Try different browser**
   - Chrome, Firefox, Safari, Edge all work
   - Your specific browser might have issue
   - Test in different browser

5. **VPN might be blocking**
   - Try without VPN
   - Some VPNs block Cloudinary
   - Disable VPN and retry

---

## Quick Checklist 📋

Before asking for help, verify:

- [ ] File is JPG, PNG, GIF, or WebP
- [ ] File size is less than 10 MB
- [ ] Internet connection working (speedtest)
- [ ] Browser is up to date
- [ ] JavaScript enabled
- [ ] Try incognito/private mode
- [ ] Try different browser
- [ ] Clear browser cache
- [ ] Refresh page (F5)
- [ ] Wait 10 seconds for compression
- [ ] Check browser console (F12) for errors
- [ ] Server is running (check http://localhost:5000)

---

## Getting Help 🆘

**When reporting issues, provide:**
1. What were you trying to do?
2. What exactly happened? (error message?)
3. Browser name & version
4. Screenshots if possible
5. Steps to reproduce
6. Check console errors (F12) and share

---

**Last Updated:** Current Session
**Version:** 1.0
