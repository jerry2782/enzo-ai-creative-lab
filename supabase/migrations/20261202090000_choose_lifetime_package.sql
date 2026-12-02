CREATE OR REPLACE FUNCTION public.reserve_enzo_guest_order_for_package(p_order_number text, p_full_name text, p_email text, p_phone text, p_package text, p_expected_amount integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_promo public.promo_campaigns%rowtype; v_order_id uuid; v_amount integer; v_promo_id uuid;
 v_reserved boolean:=false; v_user_id uuid;
begin
 if p_package is null or p_package not in ('normal','promo') or p_expected_amount is null then
   raise exception 'invalid_package';
 end if;
 if p_order_number is null or length(trim(p_order_number))=0 or p_full_name is null or length(trim(p_full_name))<2
 or p_email is null or position('@' in p_email)<2 or p_phone is null
 or length(regexp_replace(p_phone,'[^0-9]','','g'))<8 then raise exception 'Invalid checkout information'; end if;
 if exists(select 1 from public.orders where order_number=p_order_number) then raise exception 'Order number already exists'; end if;
 select u.id into v_user_id from auth.users u where lower(u.email)=lower(trim(p_email)) limit 1;
 if v_user_id is not null and exists(select 1 from public.memberships m where m.user_id=v_user_id and m.status='lifetime') then
   raise exception 'Email already has lifetime access';
 end if;
 select * into v_promo from public.promo_campaigns order by created_at desc limit 1 for update;
 if not found then raise exception 'Promo configuration not found'; end if;
 v_amount:=v_promo.normal_price;
 if p_package='promo' then
  if not (v_promo.is_active and v_promo.starts_at is not null and v_promo.starts_at<=now()
   and v_promo.ends_at is not null and v_promo.ends_at>now()
   and v_promo.quota is not null
   and v_promo.sold_count+v_promo.reserved_count<v_promo.quota
   and v_promo.promo_price<=v_promo.normal_price) then
   raise exception 'promo_unavailable';
  end if;
   v_amount:=v_promo.promo_price; v_promo_id:=v_promo.id; v_reserved:=true;
   update public.promo_campaigns set reserved_count=reserved_count+1 where id=v_promo.id;
 end if;
 if v_amount<>p_expected_amount then raise exception 'price_changed'; end if;
 insert into public.orders(user_id,promo_id,order_number,amount,status,promo_reserved,reserved_until,customer_name,customer_email,customer_phone)
 values(v_user_id,v_promo_id,p_order_number,v_amount,'pending',v_reserved,
   case when v_reserved then now()+interval '30 minutes' else null end,
   trim(p_full_name),lower(trim(p_email)),trim(p_phone))
 returning id into v_order_id;
 return jsonb_build_object('order_id',v_order_id,'order_number',p_order_number,'amount',v_amount,'promo_reserved',v_reserved,'status','pending');
end;
$function$
;

REVOKE ALL ON FUNCTION public.reserve_enzo_guest_order_for_package(text,text,text,text,text,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_enzo_guest_order_for_package(text,text,text,text,text,integer) TO service_role;
