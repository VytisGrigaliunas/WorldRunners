-- WorldRunners group runs. Paste all of this into Supabase: SQL Editor, New query, Run.
-- One row = one person going to one run. No names, emails or profiles are stored.
create table if not exists public.going(
  member uuid not null,                       -- random code made on the phone, never sent to other people
  trail text not null check (trail ~ '^[a-z0-9-]{1,24}$'),
  starts_at timestamptz not null,
  pace text not null check (pace in ('any','easy','steady','fast')),
  primary key (trail, starts_at, pace, member)
);
create index if not exists going_member on public.going(member);
-- Nobody can read or change the table directly, only through the three functions below.
alter table public.going enable row level security;
revoke all on public.going from public, anon, authenticated;

create or replace function public.upcoming_runs(p_member uuid)
returns table(trail text, starts_at timestamptz, pace text, going int, mine boolean)
language sql stable security definer set search_path = '' as $$
  select g.trail, g.starts_at, g.pace, count(*)::int, bool_or(g.member = p_member)
  from public.going g where g.starts_at > now() - interval '30 minutes'
  group by 1, 2, 3 order by 2 limit 500 $$;

create or replace function public.join_run(p_member uuid, p_trail text, p_starts_at timestamptz, p_pace text)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if p_starts_at < now() - interval '30 minutes' then raise exception 'That run has already started.'; end if;
  if p_starts_at > now() + interval '61 days' then raise exception 'Choose a day within the next two months.'; end if;
  delete from public.going g where g.starts_at < now() - interval '1 day';   -- old plans are erased
  if (select count(*) from public.going g where g.member = p_member and g.starts_at > now()) >= 10 then
    raise exception 'You already have 10 runs planned. Leave one first.'; end if;
  insert into public.going(member, trail, starts_at, pace)
  values (p_member, p_trail, date_trunc('minute', p_starts_at), p_pace) on conflict do nothing;
end $$;

create or replace function public.leave_run(p_member uuid, p_trail text, p_starts_at timestamptz, p_pace text)
returns void language sql volatile security definer set search_path = '' as $$
  delete from public.going g where g.member = p_member and g.trail = p_trail and g.starts_at = p_starts_at and g.pace = p_pace $$;

revoke execute on function public.upcoming_runs(uuid), public.join_run(uuid,text,timestamptz,text), public.leave_run(uuid,text,timestamptz,text) from public;
grant execute on function public.upcoming_runs(uuid), public.join_run(uuid,text,timestamptz,text), public.leave_run(uuid,text,timestamptz,text) to anon, authenticated;
