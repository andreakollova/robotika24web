import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const service = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const supabase = createClient(url || 'https://placeholder.supabase.co', anon || 'placeholder');
export const supabaseAdmin = createClient(url || 'https://placeholder.supabase.co', service || 'placeholder');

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
