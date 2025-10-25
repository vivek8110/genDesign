# Setting Up Generated Videos Storage in Supabase

This guide will help you create the `generated-videos` storage bucket in your Supabase project.

## Method 1: Using Supabase Dashboard (Recommended)

### Steps:

1. **Go to Supabase Dashboard**
   - Visit https://app.supabase.com
   - Select your project

2. **Navigate to Storage**
   - Click on "Storage" in the left sidebar

3. **Create New Bucket**
   - Click "Create bucket" button
   - Set the following:
     - **Name**: `generated-videos`
     - **Public bucket**: ✓ (checked)
   - Click "Create bucket"

4. **Set Up Storage Policies**
   - Click on the `generated-videos` bucket
   - Go to the "Policies" tab
   - Click "New Policy"
   
   **Policy 1: Public Read Access**
   - Policy name: `Users can view generated videos`
   - Allowed operation: SELECT
   - USING expression: `bucket_id = 'generated-videos'`
   
   **Policy 2: Authenticated Users Can Upload**
   - Policy name: `Users can upload generated videos`
   - Allowed operation: INSERT
   - WITH CHECK expression: 
     ```sql
     bucket_id = 'generated-videos' AND auth.role() = 'authenticated'
     ```
   
   **Policy 3: Users Can Update Own Videos**
   - Policy name: `Users can update their generated videos`
   - Allowed operation: UPDATE
   - USING expression:
     ```sql
     bucket_id = 'generated-videos' AND 
     auth.role() = 'authenticated' AND
     auth.uid()::text = (storage.foldername(name))[1]
     ```
   
   **Policy 4: Users Can Delete Own Videos**
   - Policy name: `Users can delete their generated videos`
   - Allowed operation: DELETE
   - USING expression:
     ```sql
     bucket_id = 'generated-videos' AND 
     auth.role() = 'authenticated' AND
     auth.uid()::text = (storage.foldername(name))[1]
     ```

## Method 2: Using SQL Editor

### Steps:

1. **Open SQL Editor**
   - Go to your Supabase project
   - Click on "SQL Editor" in the left sidebar

2. **Run the SQL Script**
   - Open the `scripts/create-video-storage.sql` file
   - Copy the entire contents
   - Paste into the SQL Editor
   - Click "Run" button

## Method 3: Using Supabase CLI

```bash
# Install Supabase CLI if you haven't
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Run the SQL script
supabase db execute -f scripts/create-video-storage.sql
```

## Verify Setup

After creating the bucket, verify it's set up correctly:

1. Go to Storage in Supabase Dashboard
2. You should see the `generated-videos` bucket
3. Click on it and go to the "Policies" tab
4. You should see 4 policies:
   - Users can view generated videos
   - Users can upload generated videos
   - Users can update their generated videos
   - Users can delete their generated videos

## File Structure

The storage bucket uses this file structure:
```
generated-videos/
  └── {userId}/
      └── {chatId}/
          └── {messageId}/
              └── {filename}.mp4
```

This structure ensures:
- ✅ Users can only manage their own videos
- ✅ Videos are organized by user and chat
- ✅ Easy to query and manage files

## Troubleshooting

### "Bucket already exists" error
- The bucket is already created, you can skip bucket creation
- Just ensure the policies are set up

### Permission denied errors
- Check that policies are correctly applied
- Ensure the user is authenticated
- Verify the file path structure matches the policy check

### Can't upload videos
- Check that the user is authenticated
- Verify the INSERT policy is active
- Ensure you're using the correct bucket name

## Testing

After setup, you can test by running:

```bash
npm run test:video
```

If the bucket is set up correctly, videos should upload successfully to Supabase storage.
