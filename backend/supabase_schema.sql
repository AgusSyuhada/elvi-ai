-- Enable the pgvector extension to work with embedding vectors
create extension if not exists vector;

-- Create a table to store educational documents
create table if not exists educational_documents (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  metadata jsonb,
  embedding vector(768) -- Gemini text-embedding-004 has 768 dimensions
);

-- 3. Match Documents Function (Vector Similarity Search)
-- Drop existing function if return type has changed
drop function if exists match_documents(vector, double precision, integer);
drop function if exists match_documents(vector, float, int);

-- Create a function to search for documents
create or replace function match_documents (
  query_embedding vector(768),
  match_threshold float,
  match_count int
)
returns table (
  id text,
  content text,
  metadata jsonb,
  similarity float
)
language sql stable
as $$
  select
    educational_documents.id::text,
    educational_documents.content,
    educational_documents.metadata,
    1 - (educational_documents.embedding <=> query_embedding) as similarity
  from educational_documents
  where 1 - (educational_documents.embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
$$;

-- =====================================================
-- SUPABASE STORAGE BUCKET (buat manual di Dashboard)
-- =====================================================
-- Buka Supabase Dashboard → Storage → Create New Bucket
-- Nama bucket: "documents"
-- Public bucket: false (private)
-- File size limit: 10MB
-- Allowed MIME types: application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, text/plain, text/csv, text/markdown

-- =====================================================
-- USER MANAGEMENT & CHAT HISTORY SCHEMA
-- =====================================================

-- 1. Profiles Table (Linked to Supabase Auth)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  role text not null default 'guest',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on Row Level Security
alter table public.profiles enable row level security;

-- Policies for profiles
drop policy if exists "Public profiles are viewable by everyone." on public.profiles;
create policy "Public profiles are viewable by everyone."
  on public.profiles for select
  using ( true );

drop policy if exists "Users can insert their own profile." on public.profiles;
create policy "Users can insert their own profile."
  on public.profiles for insert
  with check ( auth.uid() = id );

drop policy if exists "Users can update own profile." on public.profiles;
create policy "Users can update own profile."
  on public.profiles for update
  using ( auth.uid() = id );

-- 2. Trigger for Automatic Profile Creation & Role Assignment
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  user_role text;
begin
  -- Determine role based on email domain
  if new.email like '%@admin.smp.belajar.id' or new.email = 'syuhadaagus14@gmail.com' then
    user_role := 'admin';
  elsif new.email like '%@guru.smp.belajar.id' then
    user_role := 'guru';
  elsif new.email like '%@smp.belajar.id' then
    user_role := 'siswa';
  else
    user_role := 'guest'; -- Fallback for non-school emails
  end if;

  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    user_role
  );
  return new;
end;
$$;

-- Trigger the function every time a user is created
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. Chat Sessions Table
create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null default 'Obrolan Baru',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.chat_sessions enable row level security;

drop policy if exists "Users can manage their own chat sessions" on public.chat_sessions;
create policy "Users can manage their own chat sessions"
  on public.chat_sessions for all
  using ( auth.uid() = user_id );

-- 4. Chat Messages Table
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.chat_sessions(id) on delete cascade not null,
  role text not null check (role in ('user', 'ai')),
  content text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.chat_messages enable row level security;

drop policy if exists "Users can view messages of their own sessions" on public.chat_messages;
create policy "Users can view messages of their own sessions"
  on public.chat_messages for select
  using ( exists (
    select 1 from public.chat_sessions
    where chat_sessions.id = chat_messages.session_id
    and chat_sessions.user_id = auth.uid()
  ));

drop policy if exists "Users can insert messages into their own sessions" on public.chat_messages;
create policy "Users can insert messages into their own sessions"
  on public.chat_messages for insert
  with check ( exists (
    select 1 from public.chat_sessions
    where chat_sessions.id = chat_messages.session_id
    and chat_sessions.user_id = auth.uid()
  ));

-- =====================================================
-- SESSION ATTACHMENTS (RAG FOR USER UPLOADS)
-- =====================================================

-- Table for storing vectors of user uploaded files per session
create table if not exists public.session_attachments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.chat_sessions(id) on delete cascade not null,
  content text not null,
  metadata jsonb default '{}'::jsonb,
  embedding vector(768),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for session_attachments
alter table public.session_attachments enable row level security;

drop policy if exists "Users can manage attachments of their own sessions" on public.session_attachments;
create policy "Users can manage attachments of their own sessions"
  on public.session_attachments for all
  using ( exists (
    select 1 from public.chat_sessions
    where chat_sessions.id = session_attachments.session_id
    and chat_sessions.user_id = auth.uid()
  ));

-- Function to search session attachments
drop function if exists match_session_attachments(vector, uuid, float, int);
create or replace function match_session_attachments (
  query_embedding vector(768),
  target_session_id uuid,
  match_threshold float,
  match_count int
)
returns table (
  id text,
  content text,
  metadata jsonb,
  similarity float
)
language sql stable
as $$
  select
    session_attachments.id::text,
    session_attachments.content,
    session_attachments.metadata,
    1 - (session_attachments.embedding <=> query_embedding) as similarity
  from session_attachments
  where session_id = target_session_id
    and 1 - (session_attachments.embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
$$;
