// import Replicate from 'replicate';
// import * as dotenv from 'dotenv';
// import * as fs from 'fs';
// import * as path from 'path';

// // Load environment variables
// dotenv.config({ path: '.env.local' });

// /**
//  * Test script to verify Replicate Pixverse v4 API video generation
//  */
// async function testVideoGeneration() {
//   console.log('🎬 Starting video generation test...\n');

//   // Check for API token
//   const apiKey = process.env.REPLICATE_API_TOKEN;
//   if (!apiKey) {
//     console.error('❌ REPLICATE_API_TOKEN environment variable is not set');
//     console.log('Please add REPLICATE_API_TOKEN to your .env.local file');
//     process.exit(1);
//   }

//   console.log('✅ API token found\n');

//   try {
//     // Initialize Replicate client
//     const replicate = new Replicate({
//       auth: apiKey,
//     });

//     console.log('📤 Submitting video generation request...');
//     console.log('Model: pixverse/pixverse-v4');
//     console.log('Prompt: "A beautiful sunset over a calm ocean with gentle waves"');
//     console.log('Resolution: 360p');
//     console.log('Aspect Ratio: 16:9');
//     console.log('Duration: 5 seconds\n');

//     // Generate video using Pixverse v4 with specific version
//     const output = await replicate.run(
//       "pixverse/pixverse-v4:e7c18a5b4ff60e035b7947c4dddcb6f03fe950dd",
//       {
//         input: {
//           prompt: "A beautiful sunset over a calm ocean with gentle waves",
//           aspect_ratio: "16:9",
//           resolution: "360p",
//           duration: 5, // Pixverse supports 5s or 8s videos
//         }
//       }
//     );

//     console.log('✅ Video generation completed!');
//     console.log('📦 Output:', output);
//     console.log('📦 Output type:', typeof output);
//     console.log('📦 Is array:', Array.isArray(output));
//     console.log('');

//     // Handle different output formats
//     let videoUrl: string | null = null;
    
//     // Try to extract URL from various formats
//     if (Array.isArray(output) && output.length > 0) {
//       // If output is an array, get the first element
//       videoUrl = output[0] as string;
//       console.log('✅ Found video URL in array format');
//     } else if (typeof output === 'string') {
//       // If output is a string URL
//       videoUrl = output;
//       console.log('✅ Found video URL as string');
//     } else if (output && typeof output === 'object') {
//       // Try to find URL in object
//       if ('url' in output) {
//         videoUrl = (output as any).url;
//         console.log('✅ Found video URL in object.url');
//       } else if ('file' in output) {
//         videoUrl = (output as any).file;
//         console.log('✅ Found video URL in object.file');
//       }
//     }
    
//     if (!videoUrl) {
//       console.error('❌ Could not extract video URL from output:');
//       console.error('Output structure:', JSON.stringify(output, null, 2));
//       throw new Error('No video URL found in the output from Pixverse v4');
//     }
//     console.log('🔗 Video URL:', videoUrl);
//     console.log('');

//     // Fetch the video
//     console.log('⬇️  Downloading video...');
//     const response = await fetch(videoUrl);

//     if (!response.ok) {
//       throw new Error(`Failed to fetch video: ${response.status} ${response.statusText}`);
//     }

//     const videoBuffer = await response.arrayBuffer();
//     console.log('✅ Video downloaded successfully!');
//     console.log(`📊 Video size: ${(videoBuffer.byteLength / 1024 / 1024).toFixed(2)} MB`);
//     console.log('');

//     // Save video to file
//     const outputDir = path.join(process.cwd(), 'output');
//     if (!fs.existsSync(outputDir)) {
//       fs.mkdirSync(outputDir, { recursive: true });
//     }

//     const filename = `test-video-${Date.now()}.mp4`;
//     const filepath = path.join(outputDir, filename);
//     fs.writeFileSync(filepath, Buffer.from(videoBuffer));

//     console.log('💾 Video saved to:', filepath);
//     console.log('');
//     console.log('🎉 Test completed successfully!');
//     console.log('');
//     console.log('Next steps:');
//     console.log('1. Check the video file in the output directory');
//     console.log('2. Verify the video plays correctly');
//     console.log('3. The Replicate API is working properly! ✅');

//   } catch (error) {
//     console.error('\n❌ Error during video generation:');
//     if (error instanceof Error) {
//       console.error('Error message:', error.message);
//       console.error('Error stack:', error.stack);
//     } else {
//       console.error('Unknown error:', error);
//     }
//     process.exit(1);
//   }
// }

// // Run the test
// testVideoGeneration();


import { writeFile } from "fs/promises";
import Replicate from "replicate";
const replicate = new Replicate({auth: process.env.REPLICATE_API_TOKEN});

async function main() {
    const input = {
    style: "anime",
    prompt: "an anime action scene, a woman looks around slowly, mountain landscape in the background"
};

const output = await replicate.run("pixverse/pixverse-v3.5", { input });

// To access the file URL:
console.log((output as any).url());
//=> "https://replicate.delivery/.../output.mp4"

// To write the file to disk:
await writeFile("output.mp4", output as any);
//=> output.mp4 written to disk
}


main()