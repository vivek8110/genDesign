# Video Generation Test Script

This script tests the Replicate Pixverse v4 API to verify video generation is working correctly.

## Prerequisites

1. **Install dependencies** (if not already installed):
   ```bash
   npm install dotenv typescript tsx @types/node
   ```

2. **Get Replicate API Token**:
   - Sign up at https://replicate.com
   - Go to your account settings
   - Copy your API token

3. **Add API Token to environment**:
   
   Add to your `.env.local` file:
   ```
   REPLICATE_API_TOKEN=your_token_here
   ```

## How to Run

### Option 1: Using tsx (recommended)

```bash
npx tsx scripts/test-video-generation.ts
```

### Option 2: Compile and Run

```bash
# Compile TypeScript
npx tsc scripts/test-video-generation.ts --outDir dist --esModuleInterop --resolveJsonModule --module commonjs --target ES2020

# Run the compiled file
node dist/test-video-generation.js
```

### Option 3: Add to package.json

Add this script to your `package.json`:

```json
{
  "scripts": {
    "test:video": "tsx scripts/test-video-generation.ts"
  }
}
```

Then run:
```bash
npm run test:video
```

## What the Script Does

1. ✅ Checks for API token in environment
2. 📤 Submits video generation request to Pixverse v4
3. ⏳ Waits for video generation to complete
4. ⬇️ Downloads the generated video
5. 💾 Saves video to `output/test-video-[timestamp].mp4`

## Test Parameters

The script uses these default parameters:
- **Prompt**: "A beautiful sunset over a calm ocean with gentle waves"
- **Resolution**: 360p
- **Aspect Ratio**: 16:9
- **Duration**: 5 seconds

You can modify these in the script if needed.

## Expected Output

```
🎬 Starting video generation test...

✅ API token found

📤 Submitting video generation request...
Model: pixverse/pixverse-v4
Prompt: "A beautiful sunset over a calm ocean with gentle waves"
Resolution: 360p
Aspect Ratio: 16:9
Duration: 5 seconds

✅ Video generation completed!
📦 Output: ['https://replicate.delivery/...']

🔗 Video URL: https://replicate.delivery/...

⬇️  Downloading video...
✅ Video downloaded successfully!
📊 Video size: 2.45 MB

💾 Video saved to: C:\Users\...\output\test-video-1234567890.mp4

🎉 Test completed successfully!

Next steps:
1. Check the video file in the output directory
2. Verify the video plays correctly
3. The Replicate API is working properly! ✅
```

## Troubleshooting

### Error: REPLICATE_API_TOKEN not found
- Make sure you've added the token to `.env.local`
- Restart your terminal/IDE to reload environment variables

### Error: Video generation failed
- Check your Replicate account has credits
- Verify the API token is valid
- Check network connection

### Video file is corrupted
- The video download might have failed
- Try running the script again
- Check your internet connection

## Success Criteria

✅ Test passes if:
1. API token is found
2. Video generation request succeeds
3. Video file is downloaded
4. Video file is saved to output directory
5. No errors occur during execution

## Next Steps

After successful test:
1. The video generation feature is working
2. You can integrate it into your application
3. The output video should play in any video player
