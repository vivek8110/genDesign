# Quick Start - Test Video Generation

## 🚀 Fast Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Add Your API Token

Create or edit `.env.local` and add:
```env
REPLICATE_API_TOKEN=r8_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Get your token from: https://replicate.com/account

### 3. Run the Test
```bash
npm run test:video
```

### 4. Check Results

The video will be saved to `output/test-video-[timestamp].mp4`

## ✅ Expected Output

```
🎬 Starting video generation test...

✅ API token found

📤 Submitting video generation request...
✅ Video generation completed!
⬇️  Downloading video...
✅ Video downloaded successfully!
💾 Video saved to: output/test-video-1234567890.mp4
🎉 Test completed successfully!
```

## ❌ Common Issues

**Missing API Token:**
- Add `REPLICATE_API_TOKEN=your_token` to `.env.local`
- Restart terminal

**Generation Failed:**
- Check you have credits on Replicate
- Verify internet connection
- Check the token is valid

## 📚 More Info

See [README-test-video.md](./README-test-video.md) for detailed documentation.
