
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://kpxxteygezxbcckexsdu.supabase.co';
const supabaseKey = 'sb_publishable_5wB8sLXBHuyEMvmkCh6CTQ_4yhAqs4_';

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * --- SUPABASE SQL SETUP SCRIPT ---
 * 아래 코드를 Supabase SQL Editor에 복사하여 실행하세요:
 * 
 * CREATE TABLE IF NOT EXISTS todos (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   created_at TIMESTAMPTZ DEFAULT now(),
 *   title TEXT NOT NULL,
 *   date DATE NOT NULL,
 *   is_completed BOOLEAN DEFAULT false,
 *   priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
 *   category TEXT CHECK (category IN ('personal', 'company')) DEFAULT 'personal',
 *   emoji TEXT,
 *   location TEXT,
 *   image_url TEXT,
 *   notes TEXT,
 *   color TEXT
 * );
 * 
 * ALTER TABLE todos DISABLE ROW LEVEL SECURITY;
 */
