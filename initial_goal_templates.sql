-- Initial Goal Templates for Goaly
-- These are hand-crafted templates for common goal patterns

-- Template 1: Fitness for Beginners (Foundation Building)
INSERT INTO public.goal_templates (
    id,
    name,
    description,
    category,
    required_life_areas,
    minimum_scores,
    milestones,
    typical_duration_weeks
) VALUES (
    'fitness_beginner',
    'Get Fit (Beginner)',
    'Build a sustainable fitness habit from scratch, focusing on consistency over intensity',
    'health',
    ARRAY['health', 'mental_health'],
    '{"health_score": 2, "mental_health_score": 2}',
    '{
        "milestones": [
            {
                "title": "Establish Movement Habit",
                "description": "Build the habit of daily movement before focusing on intensity",
                "order_index": 1,
                "rationale": "Consistency beats intensity. We need to make movement automatic before adding complexity.",
                "success_criteria": "Move your body for at least 10 minutes every day for 2 weeks straight",
                "tasks": [
                    {
                        "title": "Choose your movement",
                        "description": "Pick 1-2 activities you actually enjoy (walking, dancing, yoga, etc.)",
                        "order_index": 1,
                        "estimated_duration_minutes": 15,
                        "difficulty_level": 1,
                        "energy_required": "low"
                    },
                    {
                        "title": "Set movement reminder",
                        "description": "Schedule a daily reminder at a time that works for your routine",
                        "order_index": 2,
                        "estimated_duration_minutes": 5,
                        "difficulty_level": 1,
                        "energy_required": "low"
                    },
                    {
                        "title": "Start with 10 minutes daily",
                        "description": "Move for just 10 minutes each day - walk, stretch, dance, anything",
                        "order_index": 3,
                        "estimated_duration_minutes": 10,
                        "difficulty_level": 2,
                        "energy_required": "low"
                    }
                ]
            },
            {
                "title": "Build Strength Foundation",
                "description": "Add basic strength training to support long-term fitness",
                "order_index": 2,
                "rationale": "Now that movement is a habit, we can add structure to build strength and prevent injury.",
                "success_criteria": "Complete 2-3 strength sessions per week for 3 weeks",
                "tasks": [
                    {
                        "title": "Learn bodyweight basics",
                        "description": "Master push-ups (modified if needed), squats, and planks",
                        "order_index": 1,
                        "estimated_duration_minutes": 30,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Create simple routine",
                        "description": "Design a 15-20 minute bodyweight routine you can do at home",
                        "order_index": 2,
                        "estimated_duration_minutes": 20,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Schedule strength days",
                        "description": "Pick 2-3 days per week for your strength routine",
                        "order_index": 3,
                        "estimated_duration_minutes": 20,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    }
                ]
            },
            {
                "title": "Optimize and Sustain",
                "description": "Fine-tune your routine and build long-term sustainability",
                "order_index": 3,
                "rationale": "With habits established, we can optimize for your specific goals and preferences.",
                "success_criteria": "Maintain consistent exercise for 4+ weeks with adjustments as needed",
                "tasks": [
                    {
                        "title": "Track what works",
                        "description": "Notice which activities you enjoy most and when you have the most energy",
                        "order_index": 1,
                        "estimated_duration_minutes": 10,
                        "difficulty_level": 2,
                        "energy_required": "low"
                    },
                    {
                        "title": "Adjust intensity",
                        "description": "Gradually increase duration or intensity based on how you feel",
                        "order_index": 2,
                        "estimated_duration_minutes": 25,
                        "difficulty_level": 3,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Plan for obstacles",
                        "description": "Create backup plans for busy days, travel, or low motivation",
                        "order_index": 3,
                        "estimated_duration_minutes": 15,
                        "difficulty_level": 2,
                        "energy_required": "low"
                    }
                ]
            }
        ]
    }',
    12
);

-- Template 2: Dating Success (Foundation-First Approach)
INSERT INTO public.goal_templates (
    id,
    name,
    description,
    category,
    required_life_areas,
    minimum_scores,
    milestones,
    typical_duration_weeks
) VALUES (
    'dating_success',
    'Improve Dating Life',
    'Build confidence and dating skills by first establishing a strong personal foundation',
    'relationships',
    ARRAY['health', 'mental_health', 'personal_growth'],
    '{"health_score": 2, "mental_health_score": 3, "personal_growth_score": 2}',
    '{
        "milestones": [
            {
                "title": "Build Self-Confidence Foundation",
                "description": "Develop genuine self-confidence through personal improvement",
                "order_index": 1,
                "rationale": "Confidence is attractive and comes from feeling good about yourself. We start here because it affects everything else.",
                "success_criteria": "Feel noticeably more confident in social situations",
                "tasks": [
                    {
                        "title": "Improve personal grooming",
                        "description": "Establish a grooming routine that makes you feel your best",
                        "order_index": 1,
                        "estimated_duration_minutes": 30,
                        "difficulty_level": 1,
                        "energy_required": "low"
                    },
                    {
                        "title": "Upgrade wardrobe basics",
                        "description": "Get 2-3 outfits that fit well and make you feel confident",
                        "order_index": 2,
                        "estimated_duration_minutes": 120,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Develop interesting hobbies",
                        "description": "Pursue 1-2 activities you genuinely enjoy and can talk about passionately",
                        "order_index": 3,
                        "estimated_duration_minutes": 60,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    }
                ]
            },
            {
                "title": "Expand Social Circle",
                "description": "Build social skills and meet new people in low-pressure environments",
                "order_index": 2,
                "rationale": "Dating is easier when you have strong social skills and a broad network. Practice in friendly environments first.",
                "success_criteria": "Regularly attend social activities and feel comfortable meeting new people",
                "tasks": [
                    {
                        "title": "Join social activities",
                        "description": "Find 2-3 regular activities where you can meet like-minded people",
                        "order_index": 1,
                        "estimated_duration_minutes": 90,
                        "difficulty_level": 3,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Practice conversation skills",
                        "description": "Focus on being genuinely interested in others and asking good questions",
                        "order_index": 2,
                        "estimated_duration_minutes": 60,
                        "difficulty_level": 3,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Build friendships first",
                        "description": "Focus on making genuine connections without romantic pressure",
                        "order_index": 3,
                        "estimated_duration_minutes": 120,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    }
                ]
            },
            {
                "title": "Start Dating Actively",
                "description": "Apply your improved confidence and social skills to dating",
                "order_index": 3,
                "rationale": "With confidence and social skills established, you are ready to date from a position of strength.",
                "success_criteria": "Go on regular dates and enjoy the process regardless of outcomes",
                "tasks": [
                    {
                        "title": "Create authentic dating profile",
                        "description": "Write a profile that genuinely represents who you are and what you offer",
                        "order_index": 1,
                        "estimated_duration_minutes": 60,
                        "difficulty_level": 3,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Plan engaging first dates",
                        "description": "Choose activities that allow for conversation and show your personality",
                        "order_index": 2,
                        "estimated_duration_minutes": 30,
                        "difficulty_level": 2,
                        "energy_required": "low"
                    },
                    {
                        "title": "Practice healthy dating mindset",
                        "description": "Focus on finding compatibility rather than impressing or being validated",
                        "order_index": 3,
                        "estimated_duration_minutes": 20,
                        "difficulty_level": 4,
                        "energy_required": "low"
                    }
                ]
            }
        ]
    }',
    16
);

-- Template 3: Career Transition
INSERT INTO public.goal_templates (
    id,
    name,
    description,
    category,
    required_life_areas,
    minimum_scores,
    milestones,
    typical_duration_weeks
) VALUES (
    'career_transition',
    'Change Careers',
    'Successfully transition to a new career field with proper preparation and risk management',
    'career',
    ARRAY['career', 'finances', 'mental_health'],
    '{"career_score": 2, "finances_score": 3, "mental_health_score": 3}',
    '{
        "milestones": [
            {
                "title": "Clarify Direction and Prepare",
                "description": "Get clear on your target career and assess what you need to succeed",
                "order_index": 1,
                "rationale": "Career changes are risky and expensive. We need clarity and preparation before making moves.",
                "success_criteria": "Have a clear target role and understand the requirements to get there",
                "tasks": [
                    {
                        "title": "Research target careers",
                        "description": "Identify 2-3 specific roles that align with your interests and strengths",
                        "order_index": 1,
                        "estimated_duration_minutes": 180,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Conduct informational interviews",
                        "description": "Talk to 3-5 people currently in your target field",
                        "order_index": 2,
                        "estimated_duration_minutes": 240,
                        "difficulty_level": 3,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Assess skill gaps",
                        "description": "Identify what skills, experience, or credentials you need to develop",
                        "order_index": 3,
                        "estimated_duration_minutes": 90,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    }
                ]
            },
            {
                "title": "Build Skills and Experience",
                "description": "Develop the capabilities needed for your target career",
                "order_index": 2,
                "rationale": "You need to be competitive before you start applying. Building skills while employed reduces risk.",
                "success_criteria": "Have demonstrable skills and some relevant experience in your target field",
                "tasks": [
                    {
                        "title": "Create learning plan",
                        "description": "Choose courses, certifications, or self-study to fill skill gaps",
                        "order_index": 1,
                        "estimated_duration_minutes": 60,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Start side projects",
                        "description": "Build portfolio pieces or volunteer in your target field",
                        "order_index": 2,
                        "estimated_duration_minutes": 300,
                        "difficulty_level": 4,
                        "energy_required": "high"
                    },
                    {
                        "title": "Network in target industry",
                        "description": "Attend events, join communities, and build relationships",
                        "order_index": 3,
                        "estimated_duration_minutes": 120,
                        "difficulty_level": 3,
                        "energy_required": "medium"
                    }
                ]
            },
            {
                "title": "Execute the Transition",
                "description": "Make the actual career move with confidence and preparation",
                "order_index": 3,
                "rationale": "With skills and network established, you are ready to make the transition from a position of strength.",
                "success_criteria": "Successfully land a role in your target field",
                "tasks": [
                    {
                        "title": "Update resume and portfolio",
                        "description": "Highlight transferable skills and new relevant experience",
                        "order_index": 1,
                        "estimated_duration_minutes": 120,
                        "difficulty_level": 3,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Apply strategically",
                        "description": "Target companies and roles where your background is valued",
                        "order_index": 2,
                        "estimated_duration_minutes": 180,
                        "difficulty_level": 4,
                        "energy_required": "high"
                    },
                    {
                        "title": "Prepare for interviews",
                        "description": "Practice explaining your career change story compellingly",
                        "order_index": 3,
                        "estimated_duration_minutes": 90,
                        "difficulty_level": 3,
                        "energy_required": "medium"
                    }
                ]
            }
        ]
    }',
    24
);

-- Template 4: Financial Stability (Foundation Building)
INSERT INTO public.goal_templates (
    id,
    name,
    description,
    category,
    required_life_areas,
    minimum_scores,
    milestones,
    typical_duration_weeks
) VALUES (
    'financial_stability',
    'Build Financial Stability',
    'Create a solid financial foundation with emergency savings and debt management',
    'financial',
    ARRAY['finances', 'career'],
    '{"finances_score": 1, "career_score": 2}',
    '{
        "milestones": [
            {
                "title": "Get Clear on Your Money",
                "description": "Understand exactly where your money comes from and where it goes",
                "order_index": 1,
                "rationale": "You cannot manage what you do not measure. Financial awareness is the foundation of financial health.",
                "success_criteria": "Track all income and expenses for one full month",
                "tasks": [
                    {
                        "title": "List all income sources",
                        "description": "Document every way money comes into your life",
                        "order_index": 1,
                        "estimated_duration_minutes": 30,
                        "difficulty_level": 1,
                        "energy_required": "low"
                    },
                    {
                        "title": "Track expenses for 30 days",
                        "description": "Record every expense, no matter how small",
                        "order_index": 2,
                        "estimated_duration_minutes": 10,
                        "difficulty_level": 2,
                        "energy_required": "low"
                    },
                    {
                        "title": "Categorize spending patterns",
                        "description": "Group expenses into needs, wants, and savings",
                        "order_index": 3,
                        "estimated_duration_minutes": 45,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    }
                ]
            },
            {
                "title": "Stop the Bleeding",
                "description": "Eliminate unnecessary expenses and optimize essential ones",
                "order_index": 2,
                "rationale": "Before you can save, you need to ensure you are not spending more than necessary. Small cuts compound over time.",
                "success_criteria": "Reduce monthly expenses by at least 10% without sacrificing quality of life",
                "tasks": [
                    {
                        "title": "Cancel unused subscriptions",
                        "description": "Review and cancel services you do not actively use",
                        "order_index": 1,
                        "estimated_duration_minutes": 60,
                        "difficulty_level": 1,
                        "energy_required": "low"
                    },
                    {
                        "title": "Negotiate better rates",
                        "description": "Call providers for phone, internet, insurance to get better deals",
                        "order_index": 2,
                        "estimated_duration_minutes": 90,
                        "difficulty_level": 3,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Optimize grocery spending",
                        "description": "Plan meals, use lists, and reduce food waste",
                        "order_index": 3,
                        "estimated_duration_minutes": 30,
                        "difficulty_level": 2,
                        "energy_required": "low"
                    }
                ]
            },
            {
                "title": "Build Your Safety Net",
                "description": "Create an emergency fund to protect against financial shocks",
                "order_index": 3,
                "rationale": "An emergency fund prevents debt accumulation and provides peace of mind. Start small and build consistently.",
                "success_criteria": "Save $1000 emergency fund, then work toward 3-6 months of expenses",
                "tasks": [
                    {
                        "title": "Open high-yield savings account",
                        "description": "Find an account that earns interest but keeps money accessible",
                        "order_index": 1,
                        "estimated_duration_minutes": 45,
                        "difficulty_level": 2,
                        "energy_required": "medium"
                    },
                    {
                        "title": "Automate small savings",
                        "description": "Set up automatic transfer of $25-50 per week to emergency fund",
                        "order_index": 2,
                        "estimated_duration_minutes": 15,
                        "difficulty_level": 1,
                        "energy_required": "low"
                    },
                    {
                        "title": "Find extra money to save",
                        "description": "Redirect money from reduced expenses or side income to savings",
                        "order_index": 3,
                        "estimated_duration_minutes": 30,
                        "difficulty_level": 3,
                        "energy_required": "medium"
                    }
                ]
            }
        ]
    }',
    20
);

-- Update usage counts to 0 for all templates
UPDATE public.goal_templates SET usage_count = 0;

