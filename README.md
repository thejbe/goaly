# Goaly - AI-Powered Life Companion

An AI-powered life companion that helps people close the gap between inspiration and execution. Like having the world's best dad/coach/friend in your pocket — one who helps you clarify goals, break them down, stick to them, and adjust when life gets messy.

## 🎯 Core Features

- **Life Audit**: Optional onboarding to assess readiness and foundation
- **Smart Goal Breakdown**: AI breaks vague goals into actionable milestones and daily tasks
- **Daily Focus**: Personalized daily todos with motivation and context
- **AI Coach**: Supportive chatbot for encouragement and strategy adjustments
- **Adaptive Planning**: Goals and tasks adjust based on progress and obstacles

## 🏗️ Architecture

- **Frontend**: React Native (Expo) with TypeScript
- **Backend**: Supabase (PostgreSQL + Auth + Edge Functions)
- **AI**: OpenAI GPT-4 with function calling and embeddings
- **Mobile**: iOS and Android support

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI
- Supabase account

### Setup

1. **Clone and install dependencies**:
   ```bash
   git clone <repo-url>
   cd goaly
   npm install
   ```

2. **Set up Supabase**:
   - Follow the guide in `supabase_setup_guide.md`
   - Run the SQL scripts to create tables and initial data

3. **Configure environment**:
   ```bash
   cp env.example .env.local
   # Add your Supabase and OpenAI API keys
   ```

4. **Start the development server**:
   ```bash
   npm start
   ```

## 📱 App Structure

```
app/
├── _layout.tsx          # Root layout with navigation
├── index.tsx            # Auth check and routing
├── onboarding.tsx       # Sign up/in flow
└── (tabs)/              # Main app tabs
    ├── index.tsx        # Today's tasks
    ├── goals.tsx        # Goals overview
    ├── chat.tsx         # AI coach chat
    └── profile.tsx      # User profile

src/
├── services/
│   └── supabase.ts      # Database client and types
├── components/          # Reusable UI components
├── screens/             # Screen components
└── types/               # TypeScript definitions
```

## 🗄️ Database Schema

Key tables:
- `users` - User profiles and preferences
- `life_audits` - Life assessment with internal scoring
- `goals` - High-level objectives with AI context
- `milestones` - Major steps toward goals
- `tasks` - Actionable items within milestones
- `daily_todos` - Generated daily tasks
- `goal_templates` - Reusable goal patterns

## 🤖 AI Features

- **Goal Templates**: Hand-crafted patterns for common goals (fitness, career, dating, finances)
- **Smart Breakdown**: AI converts vague goals into structured plans
- **Context Awareness**: Plans adapt based on user's life foundation scores
- **Embeddings**: Semantic matching for similar user contexts and successful patterns

## 🧪 Development

### Running the App

```bash
# Start Expo development server
npm start

# Run on specific platform
npm run ios
npm run android
npm run web
```

### Database Changes

1. Update `database_schema.sql`
2. Run migrations in Supabase dashboard
3. Update TypeScript types in `src/services/supabase.ts`

## 📋 MVP Roadmap

- [x] Database schema and Supabase setup
- [x] React Native app structure
- [x] Authentication flow
- [x] Basic UI screens (Today, Goals, Profile)
- [ ] Life audit flow with scoring
- [ ] AI planning engine
- [ ] Goal breakdown functionality
- [ ] Daily todo generation
- [ ] AI chat companion

## 🎨 Design Principles

- **Foundation First**: Address life basics before ambitious goals
- **Psychology-Informed**: Built on proven motivation and habit research
- **Adaptive**: Plans adjust when users get stuck or life changes
- **Encouraging**: Positive reinforcement over guilt and pressure

## 📄 License

Private project - All rights reserved

