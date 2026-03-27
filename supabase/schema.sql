-- Ratio App Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (synced from auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  display_name text,
  avatar_url text,
  created_at timestamptz default now() not null
);

-- Takes table
create table public.takes (
  id uuid default uuid_generate_v4() primary key,
  author_id uuid references public.profiles(id) on delete cascade not null,
  content text not null check (char_length(content) between 1 and 500),
  stake_amount integer default 100 not null check (stake_amount > 0),
  created_at timestamptz default now() not null,
  expires_at timestamptz default (now() + interval '24 hours') not null,
  ratio_count integer default 0 not null,
  based_count integer default 0 not null
);

-- Votes table
create table public.votes (
  id uuid default uuid_generate_v4() primary key,
  take_id uuid references public.takes(id) on delete cascade not null,
  voter_id uuid references public.profiles(id) on delete cascade not null,
  vote_type text not null check (vote_type in ('ratio', 'based')),
  created_at timestamptz default now() not null,
  unique(take_id, voter_id)
);

-- Indexes
create index idx_takes_created_at on public.takes(created_at desc);
create index idx_takes_expires_at on public.takes(expires_at);
create index idx_takes_ratio_count on public.takes(ratio_count desc);
create index idx_votes_take_id on public.votes(take_id);
create index idx_votes_voter_id on public.votes(voter_id);

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.takes enable row level security;
alter table public.votes enable row level security;

-- Profiles: anyone can read, users can update their own
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Takes: anyone can read, authenticated users can create
create policy "Takes are viewable by everyone"
  on public.takes for select using (true);

create policy "Authenticated users can create takes"
  on public.takes for insert with check (auth.uid() = author_id);

create policy "Users can delete their own takes"
  on public.takes for delete using (auth.uid() = author_id);

-- Votes: anyone can read, authenticated users can vote
create policy "Votes are viewable by everyone"
  on public.votes for select using (true);

create policy "Authenticated users can vote"
  on public.votes for insert with check (auth.uid() = voter_id);

create policy "Users can change their vote"
  on public.votes for update using (auth.uid() = voter_id);

create policy "Users can remove their vote"
  on public.votes for delete using (auth.uid() = voter_id);

-- Function: handle new user signup (create profile)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger: auto-create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Function: update vote counts on takes (triggered by vote insert/delete/update)
create or replace function public.update_vote_counts()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    if new.vote_type = 'ratio' then
      update public.takes set ratio_count = ratio_count + 1 where id = new.take_id;
    else
      update public.takes set based_count = based_count + 1 where id = new.take_id;
    end if;
    return new;
  elsif TG_OP = 'DELETE' then
    if old.vote_type = 'ratio' then
      update public.takes set ratio_count = ratio_count - 1 where id = old.take_id;
    else
      update public.takes set based_count = based_count - 1 where id = old.take_id;
    end if;
    return old;
  elsif TG_OP = 'UPDATE' then
    if old.vote_type = 'ratio' then
      update public.takes set ratio_count = ratio_count - 1 where id = old.take_id;
    else
      update public.takes set based_count = based_count - 1 where id = old.take_id;
    end if;
    if new.vote_type = 'ratio' then
      update public.takes set ratio_count = ratio_count + 1 where id = new.take_id;
    else
      update public.takes set based_count = based_count + 1 where id = new.take_id;
    end if;
    return new;
  end if;
end;
$$ language plpgsql security definer;

create trigger on_vote_change
  after insert or update or delete on public.votes
  for each row execute function public.update_vote_counts();

-- Realtime: enable for takes and votes
alter publication supabase_realtime add table public.takes;
alter publication supabase_realtime add table public.votes;
