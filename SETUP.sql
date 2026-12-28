-- Run this in Supabase Dashboard > SQL Editor

CREATE TABLE IF NOT EXISTS categories (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS articles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  excerpt text,
  content text,
  image_url text,
  category_id uuid REFERENCES categories(id),
  author text DEFAULT 'Redakcia robotika24',
  is_featured boolean DEFAULT false,
  is_published boolean DEFAULT false,
  views integer DEFAULT 0,
  source_url text,
  source_name text,
  video_url text,
  original_author text,
  original_date date,
  ig_post_id text,
  published_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS daily_views (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  date date NOT NULL UNIQUE,
  count integer DEFAULT 0
);

CREATE TABLE IF NOT EXISTS subscribers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email_hash text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS glossary (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  term_en text NOT NULL,
  term_sk text,
  slug text NOT NULL UNIQUE,
  explanation text NOT NULL,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE glossary ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "anon_read_categories" ON categories FOR SELECT USING (true);
CREATE POLICY "anon_read_articles" ON articles FOR SELECT USING (is_published = true);
CREATE POLICY "anon_read_glossary" ON glossary FOR SELECT USING (is_published = true);

-- Service role full access
CREATE POLICY "service_all_articles" ON articles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_all_daily_views" ON daily_views FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_all_subscribers" ON subscribers FOR ALL USING (true) WITH CHECK (true);

-- Seed categories
INSERT INTO categories (name, slug) VALUES
  ('Humanoidy', 'humanoidy'),
  ('Vyskum', 'vyskum'),
  ('Technologie', 'technologie'),
  ('Priemysel', 'priemysel');
