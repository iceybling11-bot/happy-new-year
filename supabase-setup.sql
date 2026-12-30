-- Run once in Supabase: SQL Editor > New query > paste all > Run
create table public.adventure (code text primary key, state jsonb not null default '{}');
alter table public.adventure enable row level security;  -- no direct access

insert into public.adventure (code) values ('jYKHtoIYFF9eekoYwI8gRqujPOt58E7w'), ('jYKHtoIYFF9eekoYwI8gRqujPOt58E7w-test');

create function public.get_adventure(p_code text) returns jsonb
language sql security definer set search_path = '' as
$$ select state from public.adventure where code = p_code $$;

create function public.save_adventure(p_code text, p_patch jsonb) returns jsonb
language sql security definer set search_path = '' as
$$ update public.adventure set state = state || p_patch where code = p_code returning state $$;

grant execute on function public.get_adventure(text), public.save_adventure(text, jsonb) to anon;

insert into storage.buckets (id, name, public, file_size_limit)
values ('memories', 'memories', true, 52428800);  -- 50 MB per file

create policy "upload memories" on storage.objects
for insert to anon with check (bucket_id = 'memories');
