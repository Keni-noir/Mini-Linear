
create table profiles (
  id uuid references auth.users(id) primary key,
  name text not null,
  email text not null,
  created_at timestamptz default now()
);


create type issue_status as enum ('open', 'in_progress', 'closed');
create type issue_priority as enum ('low', 'medium', 'high');


create table issues (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status issue_status not null default 'open',
  priority issue_priority not null default 'medium',
  assignee_id uuid references profiles(id),
  created_by uuid references profiles(id) not null,
  due_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);


create index idx_issues_status on issues(status);
create index idx_issues_priority on issues(priority);
create index idx_issues_due_date on issues(due_date);
create index idx_issues_assignee on issues(assignee_id);


alter table profiles enable row level security;
alter table issues enable row level security;

create policy "Users can view all profiles"
  on profiles for select using (true);

create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);

create policy "Authenticated users can view all issues"
  on issues for select using (auth.role() = 'authenticated');

create policy "Authenticated users can create issues"
  on issues for insert with check (auth.uid() = created_by);

create policy "Creator or assignee can update issues"
  on issues for update using (auth.uid() = created_by or auth.uid() = assignee_id);

create policy "Creator can delete issues"
  on issues for delete using (auth.uid() = created_by);

grant select, insert, update, delete on profiles to authenticated;
grant select, insert, update, delete on issues to authenticated;
grant select on profiles to anon;

