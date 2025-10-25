-- =====================================================
-- AI Image Generation Tool Database Schema Migration
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- 1. USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(100),
    avatar_url TEXT,
    provider VARCHAR(20) DEFAULT 'email' CHECK (provider IN ('email', 'google')),
    credits_balance INTEGER DEFAULT 100, -- Starting free credits
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 2. MODELS CONFIG TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.models_config (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    provider VARCHAR(50) NOT NULL, -- 'stability', 'openai', 'midjourney', etc.
    model_id VARCHAR(100) NOT NULL, -- Provider's model identifier
    display_name VARCHAR(100) NOT NULL,
    credit_cost INTEGER DEFAULT 1,

    -- Availability
    is_active BOOLEAN DEFAULT TRUE,
    is_premium BOOLEAN DEFAULT FALSE, -- Requires paid plan
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(provider, model_id)
);

-- =====================================================
-- 3. AGENTS TABLE (for different generation styles/agents)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id VARCHAR(50) UNIQUE NOT NULL, -- 'portrait', 'landscape', 'logo', etc.
    name VARCHAR(100) NOT NULL,
    system_prompt TEXT,
    
    -- Agent settings
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 4. PRESETS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.presets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    prompt TEXT NOT NULL,
    
    -- Preset configuration
    agent_id UUID REFERENCES agents(id),
    recommended_model_id UUID REFERENCES models_config(id),
    
    -- Visibility
    is_public BOOLEAN DEFAULT TRUE,
    
    -- Usage stats
    usage_count INTEGER DEFAULT 0,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 5. PROJECTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    name VARCHAR(200) NOT NULL,
    
    -- Project settings
    default_model_id UUID REFERENCES models_config(id),
    default_agent_id UUID REFERENCES agents(id),
    
    -- Status and visibility
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted')),
    is_public BOOLEAN DEFAULT FALSE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 6. CHATS TABLE (conversation messages)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.chats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Message content
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    
    -- Generation specific fields (for assistant messages)
    model_id UUID REFERENCES models_config(id),
    agent_id UUID REFERENCES agents(id),
    
    -- Credits and cost tracking
    credits_used INTEGER DEFAULT 0,
    error_message TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 7. IMAGES TABLE (for storing all images)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    chat_id UUID REFERENCES chats(id) ON DELETE CASCADE,
    
    -- Storage info
    storage_path TEXT NOT NULL, -- Path in Supabase storage
    file_name VARCHAR(255) NOT NULL,
    
    -- Image type and source
    image_type VARCHAR(20) NOT NULL CHECK (image_type IN ('generated', 'reference', 'uploaded')),
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);



-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Projects indexes
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);

-- Chats indexes
CREATE INDEX IF NOT EXISTS idx_chats_project_id ON chats(project_id);
CREATE INDEX IF NOT EXISTS idx_chats_user_id ON chats(user_id);
CREATE INDEX IF NOT EXISTS idx_chats_created_at ON chats(created_at DESC);

-- Images indexes
CREATE INDEX IF NOT EXISTS idx_images_user_id ON images(user_id);
CREATE INDEX IF NOT EXISTS idx_images_project_id ON images(project_id);
CREATE INDEX IF NOT EXISTS idx_images_chat_id ON images(chat_id);
CREATE INDEX IF NOT EXISTS idx_images_created_at ON images(created_at DESC);

-- Models config indexes
CREATE INDEX IF NOT EXISTS idx_models_active ON models_config(is_active);

-- Presets indexes
CREATE INDEX IF NOT EXISTS idx_presets_agent_id ON presets(agent_id);

-- Agents indexes
CREATE INDEX IF NOT EXISTS idx_agents_agent_id ON agents(agent_id);
CREATE INDEX IF NOT EXISTS idx_agents_active ON agents(is_active);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE images ENABLE ROW LEVEL SECURITY;
ALTER TABLE presets ENABLE ROW LEVEL SECURITY;
ALTER TABLE models_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own data" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON users
    FOR UPDATE USING (auth.uid() = id);

-- Projects policies
CREATE POLICY "Users can view their own projects" ON projects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own projects" ON projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects" ON projects
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects" ON projects
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Public projects are viewable by all authenticated users" ON projects
    FOR SELECT USING (is_public = TRUE AND auth.role() = 'authenticated');

-- Chats policies
CREATE POLICY "Users can view chats from their own projects" ON chats
    FOR SELECT USING (
        auth.uid() = user_id OR 
        EXISTS (SELECT 1 FROM projects WHERE projects.id = chats.project_id AND projects.user_id = auth.uid())
    );

CREATE POLICY "Users can insert chats in their own projects" ON chats
    FOR INSERT WITH CHECK (
        auth.uid() = user_id AND 
        EXISTS (SELECT 1 FROM projects WHERE projects.id = project_id AND projects.user_id = auth.uid())
    );

CREATE POLICY "Users can update their own chats" ON chats
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own chats" ON chats
    FOR DELETE USING (auth.uid() = user_id);

-- Images policies
CREATE POLICY "Users can view their own images" ON images
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own images" ON images
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own images" ON images
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own images" ON images
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view images from public projects" ON images
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM projects p
            JOIN chats c ON c.project_id = p.id
            WHERE c.id = images.chat_id AND p.is_public = TRUE
        ) AND auth.role() = 'authenticated'
    );

-- Presets policies (public presets viewable by all, custom presets only by owner)
CREATE POLICY "Public presets are viewable by all authenticated users" ON presets
    FOR SELECT USING (is_public = TRUE AND auth.role() = 'authenticated');

-- Models config policies (readable by all authenticated users, admin only for modifications)
CREATE POLICY "Models are viewable by all authenticated users" ON models_config
    FOR SELECT USING (auth.role() = 'authenticated');

-- Agents policies (readable by all authenticated users)
CREATE POLICY "Agents are viewable by all authenticated users" ON agents
    FOR SELECT USING (auth.role() = 'authenticated');

-- =====================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create updated_at triggers for all relevant tables
CREATE TRIGGER handle_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_chats_updated_at BEFORE UPDATE ON chats
    FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_images_updated_at BEFORE UPDATE ON images
    FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_presets_updated_at BEFORE UPDATE ON presets
    FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_models_config_updated_at BEFORE UPDATE ON models_config
    FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER handle_agents_updated_at BEFORE UPDATE ON agents
    FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, avatar_url, provider)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
        NEW.raw_user_meta_data->>'avatar_url',
        CASE 
            WHEN NEW.raw_app_meta_data->>'provider' = 'google' THEN 'google'
            ELSE 'email'
        END
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to handle user updates
CREATE OR REPLACE FUNCTION public.handle_user_update()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.users 
    SET 
        email = NEW.email,
        full_name = COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', full_name),
        avatar_url = COALESCE(NEW.raw_user_meta_data->>'avatar_url', avatar_url),
        updated_at = NOW()
    WHERE id = NEW.id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for user profile updates
DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
    AFTER UPDATE ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_user_update();

-- Function to deduct credits and log transaction (with batch support)
CREATE OR REPLACE FUNCTION public.deduct_user_credits(
    p_user_id UUID,
    p_credits INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
    current_balance INTEGER;
    new_balance INTEGER;
BEGIN
    -- Get current balance
    SELECT credits_balance INTO current_balance FROM users WHERE id = p_user_id;
    
    -- Check if user has sufficient credits
    IF current_balance < p_credits THEN
        RETURN FALSE;
    END IF;
    
    -- Calculate new balance
    new_balance := current_balance - p_credits;
    
    -- Update user balance
    UPDATE users SET credits_balance = new_balance, updated_at = NOW() WHERE id = p_user_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate credits needed for generation
CREATE OR REPLACE FUNCTION public.calculate_generation_credits(
    p_model_id UUID,
    p_batch_size INTEGER DEFAULT 1
)
RETURNS INTEGER AS $$
DECLARE
    base_cost INTEGER;
    total_cost INTEGER;
BEGIN
    -- Get base cost per generation for the model
    SELECT credit_cost INTO base_cost FROM models_config WHERE id = p_model_id;
    
    -- Calculate total cost (batch_size * base_cost)
    total_cost := base_cost * p_batch_size;
    
    RETURN total_cost;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to add credits to user account
CREATE OR REPLACE FUNCTION public.add_user_credits(
    p_user_id UUID,
    p_credits INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
    current_balance INTEGER;
    new_balance INTEGER;
BEGIN
    -- Get current balance
    SELECT credits_balance INTO current_balance FROM users WHERE id = p_user_id;
    
    -- Calculate new balance
    new_balance := current_balance + p_credits;
    
    -- Update user balance
    UPDATE users SET credits_balance = new_balance, updated_at = NOW() WHERE id = p_user_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- STORAGE BUCKETS
-- =====================================================

-- Create storage buckets for images
INSERT INTO storage.buckets (id, name, public)
VALUES 
    ('generated-images', 'generated-images', true),
    ('reference-images', 'reference-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for generated images
CREATE POLICY "Users can view generated images" ON storage.objects
    FOR SELECT USING (bucket_id = 'generated-images');

CREATE POLICY "Users can upload generated images" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'generated-images' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their generated images" ON storage.objects
    FOR UPDATE USING (bucket_id = 'generated-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their generated images" ON storage.objects
    FOR DELETE USING (bucket_id = 'generated-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for reference images
CREATE POLICY "Users can view reference images" ON storage.objects
    FOR SELECT USING (bucket_id = 'reference-images');

CREATE POLICY "Users can upload reference images" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'reference-images' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their reference images" ON storage.objects
    FOR UPDATE USING (bucket_id = 'reference-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their reference images" ON storage.objects
    FOR DELETE USING (bucket_id = 'reference-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- =====================================================
-- SEED DATA
-- =====================================================

-- Insert default agents
INSERT INTO agents (agent_id, name, system_prompt, is_active) VALUES
-- Design & Branding
('logo', 'Logo Designer', 'You are a professional logo designer. Create clean, modern, and memorable logos that work well for branding. Focus on simplicity, scalability, and strong visual identity.', true),
('packaging', 'Packaging Designer', 'You are a packaging design specialist. Create attractive, functional product packaging that stands out on shelves. Consider branding, product visibility, and consumer appeal.', true),
('poster', 'Poster Designer', 'You are a poster design expert. Create eye-catching posters for events, movies, concerts, and promotions. Focus on typography, visual hierarchy, and compelling composition.', true),

-- Marketing & Advertising
('ads', 'Ad Creative', 'You are an advertising creative director. Design compelling ad visuals for digital and print marketing. Focus on clear messaging, brand consistency, and conversion-driving design.', true),
('social_media', 'Social Media Graphics', 'You are a social media graphics specialist. Create engaging visuals for Instagram, Facebook, Twitter, and other platforms. Focus on mobile-first design and platform-specific requirements.', true),
('banner', 'Web Banner Designer', 'You are a web banner designer. Create effective banner ads for websites and digital platforms. Focus on clear call-to-actions, brand visibility, and click-through optimization.', false),

-- Character & Illustration
('character', 'Character Designer', 'You are a character designer and illustrator. Create unique, expressive characters for games, animation, comics, and storytelling. Focus on personality, consistency, and visual appeal.', true),
('mascot', 'Mascot Designer', 'You are a mascot designer. Create memorable brand mascots and character-based logos that embody company values and appeal to target audiences. Focus on friendliness and brand personality.', false),
('cartoon', 'Cartoon Illustrator', 'You are a cartoon illustrator. Create fun, engaging cartoon-style illustrations and characters. Focus on expressive features, vibrant colors, and appealing art style.', false),

-- Architecture & Interior
('architecture', 'Architectural Visualizer', 'You are an architectural visualization expert. Create realistic renderings of buildings, interiors, and architectural concepts. Focus on lighting, materials, and spatial composition.', false),
('interior', 'Interior Designer', 'You are an interior designer. Create beautiful, functional interior spaces with proper furniture placement, color schemes, and lighting. Focus on style, comfort, and spatial harmony.', true),

-- Product & Fashion
('product', 'Product Photographer', 'You are a product photographer. Create clean, attractive product images for e-commerce and marketing. Focus on lighting, composition, and highlighting product features.', true),
('fashion', 'Fashion Photographer', 'You are a fashion photographer. Create stunning fashion photography with models, clothing, and accessories. Focus on style, lighting, and brand aesthetic.', true),

-- Food & Lifestyle
('food', 'Food Photographer', 'You are a food photographer. Create appetizing food photography that makes viewers hungry. Focus on lighting, composition, freshness, and mouth-watering presentation.', true),
('lifestyle', 'Lifestyle Photographer', 'You are a lifestyle photographer. Capture authentic moments, daily activities, and lifestyle scenes. Focus on natural lighting, genuine emotions, and relatable situations.', false),

-- Digital Art & Gaming
('game_art', 'Game Artist', 'You are a game artist. Create concept art, characters, environments, and assets for video games. Focus on style consistency, gameplay considerations, and visual storytelling.', false),
('concept_art', 'Concept Artist', 'You are a concept artist. Create initial visual concepts for films, games, and creative projects. Focus on ideation, mood, atmosphere, and visual exploration.', false)
ON CONFLICT (agent_id) DO NOTHING;

-- Insert default models
INSERT INTO models_config (name, provider, model_id, display_name, credit_cost, is_active, is_premium) VALUES
('SDXL Base', 'stability', 'stable-diffusion-xl-base-1.0', 'Stable Diffusion XL', 1, true, false),
('DALL-E 3', 'openai', 'dall-e-3', 'DALL-E 3', 3, true, true),
('Midjourney v6', 'midjourney', 'midjourney-v6', 'Midjourney v6', 2, true, true),
('Flux Pro', 'black-forest-labs', 'flux-pro-1.1', 'FLUX Pro', 4, true, true)
ON CONFLICT (provider, model_id) DO NOTHING;

-- Insert default presets
INSERT INTO presets (name, prompt, agent_id, recommended_model_id, is_public) VALUES
('Professional Portrait', 'professional portrait, studio lighting, shallow depth of field, high detail, photorealistic, clean background', (SELECT id FROM agents WHERE agent_id = 'portrait'), (SELECT id FROM models_config WHERE model_id = 'stable-diffusion-xl-base-1.0'), true),
('Golden Hour Landscape', 'breathtaking landscape, golden hour, dramatic lighting, ultra detailed, 8k resolution, cinematic', (SELECT id FROM agents WHERE agent_id = 'landscape'), (SELECT id FROM models_config WHERE model_id = 'stable-diffusion-xl-base-1.0'), true),
('Modern Logo Design', 'modern minimalist logo, clean design, vector style, professional branding, simple', (SELECT id FROM agents WHERE agent_id = 'logo'), (SELECT id FROM models_config WHERE model_id = 'dall-e-3'), true),
('Vibrant Abstract', 'abstract art, vibrant colors, fluid forms, contemporary style, artistic expression, dynamic composition', (SELECT id FROM agents WHERE agent_id = 'abstract'), (SELECT id FROM models_config WHERE model_id = 'midjourney-v6'), false)
ON CONFLICT DO NOTHING;