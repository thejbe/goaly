-- Goaly Database Schema
-- Goal Achievement Companion App

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Profile info
    display_name TEXT,
    timezone TEXT DEFAULT 'UTC',
    phone_number TEXT, -- for WhatsApp integration
    
    -- Preferences
    preferred_check_in_time TIME DEFAULT '09:00:00',
    preferred_reflection_time TIME DEFAULT '21:00:00',
    onboarding_completed BOOLEAN DEFAULT FALSE,
    life_audit_completed BOOLEAN DEFAULT FALSE,
    
    -- AI personalization
    coaching_style TEXT DEFAULT 'supportive', -- supportive, direct, analytical
    communication_preference TEXT DEFAULT 'encouraging' -- encouraging, matter-of-fact, humorous
);

-- Life audit responses and internal scoring
CREATE TABLE public.life_audits (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Audit responses (JSON for flexibility)
    responses JSONB NOT NULL,
    
    -- Internal scoring (not shown to user initially)
    health_score INTEGER CHECK (health_score >= 1 AND health_score <= 5),
    relationships_score INTEGER CHECK (relationships_score >= 1 AND relationships_score <= 5),
    career_score INTEGER CHECK (career_score >= 1 AND career_score <= 5),
    finances_score INTEGER CHECK (finances_score >= 1 AND finances_score <= 5),
    personal_growth_score INTEGER CHECK (personal_growth_score >= 1 AND personal_growth_score <= 5),
    mental_health_score INTEGER CHECK (mental_health_score >= 1 AND mental_health_score <= 5),
    
    -- Overall readiness indicators
    foundation_stability DECIMAL(3,2), -- 0.00 to 5.00
    change_capacity DECIMAL(3,2), -- ability to take on new goals
    
    -- Context for AI (will be embedded)
    context_summary TEXT,
    
    UNIQUE(user_id) -- One audit per user for now
);

-- Goals (high-level objectives)
CREATE TABLE public.goals (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Goal details
    title TEXT NOT NULL,
    description TEXT,
    category TEXT, -- health, career, relationships, personal, financial
    
    -- Status and timeline
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'cancelled')),
    target_date DATE,
    priority INTEGER DEFAULT 3 CHECK (priority >= 1 AND priority <= 5),
    
    -- AI-generated context
    why_important TEXT, -- AI explanation of why this goal matters for this user
    prerequisite_explanation TEXT, -- Why certain milestones come first
    
    -- Template matching
    template_id TEXT, -- reference to goal template used
    
    -- Progress tracking
    completion_percentage DECIMAL(5,2) DEFAULT 0.00,
    last_activity_date DATE,
    
    -- Embeddings for similarity matching
    goal_embedding VECTOR(1536), -- OpenAI ada-002 dimensions
    context_embedding VECTOR(1536) -- User context when goal was created
);

-- Milestones (major steps toward goals)
CREATE TABLE public.milestones (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    goal_id UUID REFERENCES public.goals(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Milestone details
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER NOT NULL, -- sequence within goal
    
    -- Status and timeline
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'skipped')),
    target_date DATE,
    completed_date DATE,
    
    -- AI reasoning
    rationale TEXT, -- Why this milestone is necessary
    success_criteria TEXT, -- How to know it's complete
    
    -- Progress
    completion_percentage DECIMAL(5,2) DEFAULT 0.00,
    
    UNIQUE(goal_id, order_index)
);

-- Tasks (actionable steps within milestones)
CREATE TABLE public.tasks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    milestone_id UUID REFERENCES public.milestones(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Task details
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER NOT NULL,
    
    -- Task properties
    estimated_duration_minutes INTEGER,
    difficulty_level INTEGER CHECK (difficulty_level >= 1 AND difficulty_level <= 5),
    energy_required TEXT CHECK (energy_required IN ('low', 'medium', 'high')),
    
    -- Status and timeline
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'skipped')),
    due_date DATE,
    completed_date DATE,
    
    -- Context for scheduling
    time_of_day_preference TEXT, -- morning, afternoon, evening, anytime
    prerequisites TEXT[], -- other task IDs that must be completed first
    
    UNIQUE(milestone_id, order_index)
);

-- Daily todos (generated from tasks + habits)
CREATE TABLE public.daily_todos (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL, -- can be null for habits/routines
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Todo details
    title TEXT NOT NULL,
    description TEXT,
    scheduled_date DATE NOT NULL,
    
    -- Status
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'skipped', 'rescheduled')),
    completed_at TIMESTAMP WITH TIME ZONE,
    
    -- Scheduling
    suggested_time_slot TEXT, -- morning, afternoon, evening
    estimated_duration_minutes INTEGER,
    
    -- AI context
    motivation_note TEXT, -- personalized encouragement
    connection_to_goal TEXT, -- how this connects to bigger picture
    
    UNIQUE(user_id, task_id, scheduled_date) -- prevent duplicate todos for same task/date
);

-- Check-ins (morning focus + evening reflection)
CREATE TABLE public.check_ins (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Check-in details
    date DATE NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('morning', 'evening')),
    
    -- Responses
    responses JSONB NOT NULL,
    
    -- Derived insights
    mood_score INTEGER CHECK (mood_score >= 1 AND mood_score <= 5),
    energy_level INTEGER CHECK (energy_level >= 1 AND energy_level <= 5),
    progress_satisfaction INTEGER CHECK (progress_satisfaction >= 1 AND progress_satisfaction <= 5),
    
    -- AI analysis
    insights TEXT,
    suggested_adjustments TEXT,
    
    UNIQUE(user_id, date, type)
);

-- Nudges and encouragement messages
CREATE TABLE public.nudges (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Nudge details
    type TEXT NOT NULL, -- reminder, encouragement, adjustment, celebration
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    
    -- Targeting
    goal_id UUID REFERENCES public.goals(id) ON DELETE SET NULL,
    task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    
    -- Delivery
    scheduled_for TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    delivery_method TEXT DEFAULT 'app', -- app, whatsapp, email
    
    -- Response tracking
    opened_at TIMESTAMP WITH TIME ZONE,
    responded_at TIMESTAMP WITH TIME ZONE,
    response_type TEXT -- dismissed, engaged, rescheduled
);

-- Chat messages (for WhatsApp integration and in-app chat)
CREATE TABLE public.messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Message details
    content TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    message_type TEXT DEFAULT 'chat', -- chat, check_in, goal_creation, etc.
    
    -- Context
    goal_id UUID REFERENCES public.goals(id) ON DELETE SET NULL,
    session_id TEXT, -- group related messages
    
    -- Metadata
    platform TEXT DEFAULT 'app', -- app, whatsapp
    ai_model_used TEXT,
    tokens_used INTEGER,
    
    -- Embeddings for context retrieval
    message_embedding VECTOR(1536)
);

-- Goal templates (for common patterns)
CREATE TABLE public.goal_templates (
    id TEXT PRIMARY KEY, -- human-readable ID like 'fitness_beginner'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Template details
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    
    -- Prerequisites
    required_life_areas TEXT[], -- areas that need to be stable
    minimum_scores JSONB, -- minimum audit scores needed
    
    -- Template structure
    milestones JSONB NOT NULL, -- structured milestone/task template
    typical_duration_weeks INTEGER,
    
    -- Usage tracking
    usage_count INTEGER DEFAULT 0,
    success_rate DECIMAL(5,2), -- percentage of users who complete
    
    -- Embeddings
    template_embedding VECTOR(1536)
);

-- User progress analytics (for learning what works)
CREATE TABLE public.progress_events (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Event details
    event_type TEXT NOT NULL, -- goal_created, milestone_completed, task_skipped, etc.
    entity_type TEXT NOT NULL, -- goal, milestone, task, check_in
    entity_id UUID NOT NULL,
    
    -- Context
    metadata JSONB,
    
    -- For learning
    user_context_at_time JSONB -- snapshot of user state when event occurred
);

-- RLS (Row Level Security) policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.life_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nudges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_events ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies (users can only access their own data)
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can manage own life audits" ON public.life_audits FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own goals" ON public.goals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own milestones" ON public.milestones FOR ALL USING (auth.uid() IN (SELECT user_id FROM goals WHERE id = goal_id));
CREATE POLICY "Users can manage own tasks" ON public.tasks FOR ALL USING (auth.uid() IN (SELECT g.user_id FROM goals g JOIN milestones m ON g.id = m.goal_id WHERE m.id = milestone_id));
CREATE POLICY "Users can manage own daily todos" ON public.daily_todos FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own check-ins" ON public.check_ins FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can view own nudges" ON public.nudges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own messages" ON public.messages FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can view own progress events" ON public.progress_events FOR SELECT USING (auth.uid() = user_id);

-- Goal templates are public (read-only for users)
ALTER TABLE public.goal_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Goal templates are public" ON public.goal_templates FOR SELECT TO authenticated USING (true);

-- Functions for common operations
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_life_audits_updated_at BEFORE UPDATE ON public.life_audits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_goals_updated_at BEFORE UPDATE ON public.goals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_milestones_updated_at BEFORE UPDATE ON public.milestones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_goal_templates_updated_at BEFORE UPDATE ON public.goal_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Indexes for performance
CREATE INDEX idx_goals_user_status ON public.goals(user_id, status);
CREATE INDEX idx_milestones_goal_order ON public.milestones(goal_id, order_index);
CREATE INDEX idx_tasks_milestone_order ON public.tasks(milestone_id, order_index);
CREATE INDEX idx_daily_todos_user_date ON public.daily_todos(user_id, scheduled_date);
CREATE INDEX idx_check_ins_user_date ON public.check_ins(user_id, date);
CREATE INDEX idx_nudges_user_scheduled ON public.nudges(user_id, scheduled_for) WHERE delivered_at IS NULL;
CREATE INDEX idx_messages_user_session ON public.messages(user_id, session_id, created_at);

-- Indexes for analytics
CREATE INDEX idx_progress_events_user_date ON public.progress_events(user_id, created_at);
CREATE INDEX idx_progress_events_type ON public.progress_events(event_type, created_at);

-- Vector similarity search indexes (for embeddings)
CREATE INDEX idx_goals_embedding ON public.goals USING ivfflat (goal_embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_goals_context_embedding ON public.goals USING ivfflat (context_embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_templates_embedding ON public.goal_templates USING ivfflat (template_embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_messages_embedding ON public.messages USING ivfflat (message_embedding vector_cosine_ops) WITH (lists = 100);

