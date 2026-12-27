-- Eat App sunucusu. Tablolar dışarıya tamamen kapalıdır; uygulama yalnızca aşağıdaki işlevleri çağırır.
-- Her üyenin gizli bir anahtarı vardır, sunucuda yalnızca özeti (sha256) durur.
create table if not exists homes(
  id uuid primary key default gen_random_uuid(), code text unique not null, name text not null,
  channel text not null default replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),
  rev bigint not null default 0, created_at timestamptz not null default now());
create table if not exists members(
  id uuid primary key default gen_random_uuid(), home_id uuid not null references homes on delete cascade,
  token_hash bytea unique, name text not null, photo uuid, chef boolean not null default false,
  gone boolean not null default false, created_at timestamptz not null default now());
create index if not exists members_home on members(home_id);
create table if not exists items(
  home_id uuid not null references homes on delete cascade, kind text not null, key text not null,
  data jsonb, rev bigint not null, by_member uuid, primary key(home_id,kind,key));
create index if not exists items_rev on items(home_id,rev);
create table if not exists photos(
  id uuid primary key default gen_random_uuid(), home_id uuid not null references homes on delete cascade,
  data text not null, created_at timestamptz not null default now());
create index if not exists photos_home on photos(home_id);
create table if not exists push_subs(
  target text primary key, member_id uuid not null references members on delete cascade,
  kind text not null check(kind in('apns','web')), sandbox boolean not null default false);
create table if not exists attempts(who text not null, slot timestamptz not null, n int not null default 1, primary key(who,slot));
create table if not exists server_keys(name text primary key, value text not null);

alter table homes enable row level security; alter table members enable row level security;
alter table items enable row level security; alter table photos enable row level security;
alter table push_subs enable row level security; alter table attempts enable row level security;
alter table server_keys enable row level security;
revoke all on homes,members,items,photos,push_subs,attempts,server_keys from anon,authenticated;

create or replace function _limit(p_what text,p_max int) returns void language plpgsql security definer set search_path=public as $$
declare w text; k int;
begin
  w:=p_what||':'||coalesce(split_part(current_setting('request.headers',true)::json->>'x-forwarded-for',',',1),'?');
  insert into attempts values(w,date_trunc('hour',now()),1) on conflict(who,slot) do update set n=attempts.n+1 returning n into k;
  if k=1 then delete from attempts where slot<now()-interval '1 day'; end if;
  if k>p_max then raise exception 'cok_deneme'; end if;
end$$;

create or replace function _me(p_token text) returns members language plpgsql stable security definer set search_path=public as $$
declare m members;
begin
  select * into m from members where token_hash=sha256(convert_to(p_token,'utf8')) and not gone;
  if m.id is null then raise exception 'oturum_yok'; end if;
  return m;
end$$;

create or replace function _session(m members,p_token text) returns jsonb language sql stable security definer set search_path=public as $$
  select jsonb_build_object('token',p_token,'me',m.id,'code',h.code,'name',h.name,'channel',h.channel) from homes h where h.id=m.home_id $$;

create or replace function home_create(p_home text,p_name text) returns jsonb language plpgsql security definer set search_path=public as $$
declare h homes; m members; c text; t text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''); a text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  perform _limit('kur',20);
  loop
    select string_agg(substr(a,1+(get_byte(b,i)%32),1),'') into c from (select uuid_send(gen_random_uuid()) b) q, generate_series(0,5) i;
    begin insert into homes(code,name) values(c,left(coalesce(nullif(trim(p_home),''),'Bizim Sofra'),40)) returning * into h; exit;
    exception when unique_violation then null; end;
  end loop;
  insert into members(home_id,token_hash,name,chef) values(h.id,sha256(convert_to(t,'utf8')),left(coalesce(nullif(trim(p_name),''),'Ben'),30),true) returning * into m;
  return _session(m,t);
end$$;

create or replace function home_join(p_code text,p_name text) returns jsonb language plpgsql security definer set search_path=public as $$
declare h homes; m members; t text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
begin
  perform _limit('katil',30);
  select * into h from homes where code=upper(regexp_replace(p_code,'[^A-Za-z0-9]','','g')) for update;
  if h.id is null then return jsonb_build_object('error','kod_yok'); end if;
  if (select count(*) from members where home_id=h.id and not gone)>=20 then return jsonb_build_object('error','dolu'); end if;
  insert into members(home_id,token_hash,name) values(h.id,sha256(convert_to(t,'utf8')),left(coalesce(nullif(trim(p_name),''),'Misafir'),30)) returning * into m;
  return _session(m,t);
end$$;

create or replace function home_pull(p_token text,p_since bigint) returns jsonb language plpgsql stable security definer set search_path=public as $$
declare m members:=_me(p_token);
begin
  return (select jsonb_build_object('rev',h.rev,'name',h.name,'code',h.code,
    'members',(select jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'photo',x.photo,'chef',x.chef,'gone',x.gone) order by x.created_at) from members x where x.home_id=h.id),
    'items',coalesce((select jsonb_agg(jsonb_build_object('kind',i.kind,'key',i.key,'data',i.data,'by',i.by_member) order by i.rev) from items i where i.home_id=h.id and i.rev>p_since),'[]'::jsonb))
    from homes h where h.id=m.home_id);
end$$;

create or replace function home_push(p_token text,p_items jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare m members:=_me(p_token); r bigint; it jsonb; k text; y text; old items; red jsonb:='[]';
begin
  if jsonb_array_length(p_items)>200 or length(p_items::text)>600000 then raise exception 'cok_buyuk'; end if;
  update homes set rev=rev+1 where id=m.home_id returning rev into r;  -- satır kilidi sıralamayı garanti eder
  for it in select * from jsonb_array_elements(p_items) loop
    k:=it->>'kind'; y:=left(it->>'key',200);
    select * into old from items where home_id=m.home_id and kind=k and key=y;
    if k not in('vote','menu','shop','recipe','rating','msg','dislike','pantry','set')
      or (k in('menu','set') and not m.chef)
      or (k in('vote','rating') and split_part(y,'|',3)<>m.id::text)
      or (k='dislike' and split_part(y,'|',1)<>m.id::text)
      or (k in('msg','recipe') and old.key is not null and old.by_member<>m.id and not m.chef)
    then red:=red||jsonb_build_array(jsonb_build_object('kind',k,'key',y,'data',old.data,'by',old.by_member)); continue; end if;
    insert into items values(m.home_id,k,y,nullif(it->'data','null'::jsonb),r,m.id)
      on conflict(home_id,kind,key) do update set data=excluded.data,rev=excluded.rev,by_member=coalesce(items.by_member,excluded.by_member);
  end loop;
  return jsonb_build_object('rev',r,'rejected',red);
end$$;

create or replace function me_update(p_token text,p_name text default null,p_photo uuid default null,p_chef uuid default null,p_home text default null,p_remove uuid default null) returns void
language plpgsql security definer set search_path=public as $$
declare m members:=_me(p_token);
begin
  update members set name=coalesce(left(nullif(trim(p_name),''),30),name),
    photo=case when exists(select 1 from photos where id=p_photo and home_id=m.home_id) then p_photo else photo end where id=m.id;
  if m.chef and p_home is not null then update homes set name=left(coalesce(nullif(trim(p_home),''),name),40) where id=m.home_id; end if;
  if m.chef and p_chef is not null and exists(select 1 from members where id=p_chef and home_id=m.home_id and not gone) then
    update members set chef=(id=p_chef) where home_id=m.home_id; end if;
  if m.chef and p_remove is not null and p_remove<>m.id then
    update members set gone=true,token_hash=null where id=p_remove and home_id=m.home_id;
    delete from push_subs where member_id=p_remove; end if;
end$$;

create or replace function home_leave(p_token text) returns void language plpgsql security definer set search_path=public as $$
declare m members:=_me(p_token);
begin
  update members set gone=true,chef=false,token_hash=null where id=m.id;
  delete from push_subs where member_id=m.id;
  if m.chef then update members set chef=true where id=(select id from members where home_id=m.home_id and not gone order by created_at limit 1); end if;
  -- Son kişi de çıkınca sofranın bütün verisi silinir.
  if not exists(select 1 from members where home_id=m.home_id and not gone) then delete from homes where id=m.home_id; end if;
end$$;

create or replace function photo_put(p_token text,p_data text) returns uuid language plpgsql security definer set search_path=public as $$
declare m members:=_me(p_token); i uuid;
begin
  if length(p_data)>900000 or p_data!~'^[A-Za-z0-9+/=]+$' then raise exception 'cok_buyuk'; end if;
  if (select count(*) from photos where home_id=m.home_id and created_at>now()-interval '1 day')>=150 then raise exception 'cok_deneme'; end if;
  insert into photos(home_id,data) values(m.home_id,p_data) returning id into i; return i;
end$$;

create or replace function photo_get(p_token text,p_id uuid) returns text language plpgsql stable security definer set search_path=public as $$
declare m members:=_me(p_token);
begin return (select data from photos where id=p_id and home_id=m.home_id); end$$;

create or replace function push_on(p_token text,p_kind text,p_target text,p_sandbox boolean default false) returns void language plpgsql security definer set search_path=public as $$
declare m members:=_me(p_token);
begin
  insert into push_subs values(left(p_target,2000),m.id,p_kind,p_sandbox) on conflict(target) do update set member_id=m.id,kind=excluded.kind,sandbox=excluded.sandbox;
end$$;
create or replace function push_off(p_token text,p_target text) returns void language plpgsql security definer set search_path=public as $$
declare m members:=_me(p_token); begin delete from push_subs where target=p_target and member_id=m.id; end$$;
create or replace function push_public_key() returns text language sql stable security definer set search_path=public as $$ select value from server_keys where name='vapid_public' $$;

revoke execute on all functions in schema public from public,anon,authenticated;
grant execute on function home_create(text,text),home_join(text,text),home_pull(text,bigint),home_push(text,jsonb),
  me_update(text,text,uuid,uuid,text,uuid),home_leave(text),photo_put(text,text),photo_get(text,uuid),
  push_on(text,text,text,boolean),push_off(text,text),push_public_key() to anon,authenticated;
grant all on homes,members,items,photos,push_subs,attempts,server_keys to service_role;
notify pgrst,'reload schema';
