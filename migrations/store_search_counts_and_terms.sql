create table public.shop_search_terms (
 term text primary key check(char_length(term) between 1 and 40),
 products integer[] not null default '{}',
 state text not null default 'pending' check(state in ('pending','done','ignored'))
);
create table public.shop_search_counts (
 day date not null, visitor uuid not null, term text not null, source text not null,
 hits int not null, misses int not null, last_at timestamptz not null,
 primary key(day,visitor,term,source)
);
alter table public.shop_search_terms enable row level security;
alter table public.shop_search_counts enable row level security;
revoke all on public.shop_search_terms,public.shop_search_counts from public,anon,authenticated;
grant select,insert,update,delete on public.shop_search_terms,public.shop_search_counts to service_role;
create function public.shop_search_log(v uuid,q text,s text,n integer) returns void language plpgsql security invoker set search_path='' as $$
declare d date := (now() at time zone 'Asia/Taipei')::date;
begin
 if s not in ('visit','typed','hot') or length(q)>40 or (q='' and s<>'visit') then return; end if;
 if s='visit' then
   insert into public.shop_search_counts values(d,v,'','visit',1,0,now()) on conflict do nothing;
   delete from public.shop_search_counts where day<d-89;
   return;
 end if;
 if (select count(*) from public.shop_search_counts where day=d and visitor=v)>150 then return; end if;
 insert into public.shop_search_counts as c values(d,v,q,s,1,(n=0)::int,now())
 on conflict(day,visitor,term,source) do update set hits=c.hits+1, misses=c.misses+excluded.misses,last_at=now()
 where c.last_at<now()-interval '30 seconds';
end $$;
create function public.shop_search_report(lo date,hi date,src text) returns jsonb language sql stable security invoker set search_path='' as $$
with rows as (
 select * from public.shop_search_counts where day between lo and hi and (src='all' or source in ('visit',src))
), sums as (
 select day,term,sum(hits) filter(where source<>'visit') as hits,sum(misses) as misses,
 count(distinct visitor) as visits,count(distinct visitor) filter(where source<>'visit') as users,
 count(distinct visitor) filter(where misses>0) as lost,
 sum(hits) filter(where source='hot') as hot
 from rows group by grouping sets ((),(day),(term))
)
select coalesce(jsonb_agg(to_jsonb(sums)),'[]'::jsonb) from sums where term is distinct from ''
$$;
revoke all on function public.shop_search_log(uuid,text,text,integer),public.shop_search_report(date,date,text) from public,anon,authenticated;
grant execute on function public.shop_search_log(uuid,text,text,integer),public.shop_search_report(date,date,text) to service_role;