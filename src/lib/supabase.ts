import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  category_id: string | null;
  author: string;
  is_featured: boolean;
  is_published: boolean;
  views: number;
  source_url: string | null;
  source_name: string | null;
  video_url: string | null;
  original_author: string | null;
  original_date: string | null;
  published_at: string;
  created_at: string;
  updated_at: string;
  categories?: Category;
};
