begin;
create table public.course_reviews (
  id uuid primary key default gen_random_uuid(),
  request_id uuid unique not null,
  created_at timestamptz not null default now(),
  concern text not null check (length(concern)<=250),
  discovery text not null check (length(discovery)<=250),
  change_story text not null check (length(change_story)<=250),
  check (btrim(concern || discovery || change_story) <> ''),
  consent boolean not null default false,
  consent_version text not null default 'anonymous-story-v1',
  status text not null default 'pending' check (status in ('pending','held','published')),
  reviewed_by uuid,
  reviewed_at timestamptz,
  notified_at timestamptz,
  check (status <> 'published' or consent),
  check (status = 'pending' or (reviewed_by is not null and reviewed_at is not null))
);
alter table public.course_reviews enable row level security;
revoke all on public.course_reviews from public, anon, authenticated;
grant select, insert, update(notified_at) on public.course_reviews to service_role;

-- Only the three answers can cross the anonymous boundary.
create function public.published_course_reviews()
returns table(concern text, discovery text, change_story text)
language sql stable security definer set search_path='' as $$
  select r.concern,r.discovery,r.change_story from public.course_reviews r
  where r.consent and r.status='published' order by r.reviewed_at desc,r.id desc
$$;
revoke all on function public.published_course_reviews() from public;
grant execute on function public.published_course_reviews() to anon, authenticated;

create function public.admin_course_reviews()
returns table(id uuid, created_at timestamptz, concern text, discovery text, change_story text,
              consent boolean, status text, reviewed_at timestamptz, notified_at timestamptz)
language plpgsql stable security definer set search_path='' as $$
begin
  if public.coach_portal_is_head_coach() is not true then
    raise exception 'head coach required' using errcode='42501';
  end if;
  return query select r.id,r.created_at,r.concern,r.discovery,r.change_story,r.consent,r.status,r.reviewed_at,r.notified_at
    from public.course_reviews r order by (r.status='pending') desc,r.created_at desc;
end $$;

create function public.moderate_course_review(p_id uuid,p_status text,p_previous timestamptz)
returns void language plpgsql security definer set search_path='' as $$
begin
  if public.coach_portal_is_head_coach() is not true then
    raise exception 'head coach required' using errcode='42501';
  end if;
  update public.course_reviews r set status=p_status, reviewed_by=auth.uid(), reviewed_at=clock_timestamp()
    where r.id=p_id and r.reviewed_at is not distinct from p_previous and r.status<>p_status
      and (p_status='held' or (p_status='published' and r.consent));
  if not found then raise exception 'review changed or publication not permitted'; end if;
end $$;
revoke all on function public.admin_course_reviews(), public.moderate_course_review(uuid,text,timestamptz) from public, anon;
grant execute on function public.admin_course_reviews(), public.moderate_course_review(uuid,text,timestamptz) to authenticated;
commit;
