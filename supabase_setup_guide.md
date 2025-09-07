# Supabase Setup Guide for Goaly

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Choose your organization
4. Set project details:
   - **Name**: `goaly-mvp`
   - **Database Password**: Generate a strong password and save it
   - **Region**: Choose closest to your users
5. Click "Create new project"

## 2. Set Up Database Schema

1. Go to the **SQL Editor** in your Supabase dashboard
2. Click "New Query"
3. Copy and paste the contents of `database_schema.sql`
4. Click "Run" to execute the schema
5. Verify tables were created in the **Table Editor**

## 3. Add Initial Goal Templates

1. In the **SQL Editor**, create another new query
2. Copy and paste the contents of `initial_goal_templates.sql`
3. Click "Run" to insert the templates
4. Verify templates in the **Table Editor** → `goal_templates` table

## 4. Enable Vector Extension

The schema includes vector support, but you may need to enable it:

1. Go to **Database** → **Extensions**
2. Search for "vector" 
3. Enable the `vector` extension if not already enabled

## 5. Get Your Project Credentials

Go to **Settings** → **API** and copy:

- **Project URL**: `https://fmwjtjzcrhcuajavptgn.supabase.co`
- **Anon/Public Key**: `eyJ...` (for client-side use)
- **Service Role Key**: `eyJ...` (for server-side/admin use)

## 6. Set Up Environment Variables

Create a `.env.local` file in your project root:

```env
SUPABASE_URL=https://fmwjtjzcrhcuajavptgn.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

## 7. Test the Setup

You can test your setup by running a simple query in the SQL Editor:

```sql
SELECT COUNT(*) FROM goal_templates;
```

Should return `4` (our initial templates).

## 8. Configure Authentication (Optional for MVP)

If you want to test auth:

1. Go to **Authentication** → **Settings**
2. Configure your site URL: `http://localhost:3000` (for development)
3. Enable email auth or social providers as needed

## Next Steps

- Set up the React Native project
- Install Supabase client libraries
- Create the first screens and connect to the database

## Troubleshooting

**Vector extension issues**: If you get errors about vector types, make sure the `vector` extension is enabled in **Database** → **Extensions**.

**RLS errors**: Row Level Security is enabled. Make sure users are authenticated when testing, or temporarily disable RLS for development.

**Permission errors**: Use the service role key for admin operations, anon key for client operations.
