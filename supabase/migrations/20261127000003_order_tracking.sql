-- =============================================================================
-- Suivi de commande client : historique des statuts, transitions contrôlées
-- et RPC public sécurisé par référence + téléphone.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Journal des changements de statut
-- -----------------------------------------------------------------------------
create table if not exists public.order_status_events (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  from_status public.order_status,
  to_status   public.order_status not null,
  changed_by  uuid,
  created_at  timestamptz not null default now()
);

create index if not exists idx_order_status_events_order
  on public.order_status_events(order_id, created_at);

-- Backfill minimal pour les commandes existantes.
insert into public.order_status_events (order_id, from_status, to_status, created_at)
select o.id, null, o.status, o.created_at
  from public.orders o
 where not exists (
   select 1 from public.order_status_events e where e.order_id = o.id
 );

create or replace function public.log_order_status_event()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.order_status_events (order_id, from_status, to_status, changed_by)
    values (new.id, null, new.status, auth.uid());
  elsif new.status is distinct from old.status then
    insert into public.order_status_events (order_id, from_status, to_status, changed_by)
    values (new.id, old.status, new.status, auth.uid());
  end if;
  return new;
end;
$$;

drop trigger if exists trg_order_status_history on public.orders;
create trigger trg_order_status_history
after insert or update of status on public.orders
for each row execute function public.log_order_status_event();

-- -----------------------------------------------------------------------------
-- 2. Transitions autorisées
--    Une commande livrée ou annulée est terminale. Même statut = no-op.
-- -----------------------------------------------------------------------------
create or replace function public.validate_order_status_transition()
returns trigger language plpgsql as $$
begin
  if new.status = old.status then
    return new;
  end if;

  if old.status in ('delivered', 'cancelled') then
    raise exception 'La commande est déjà % : aucune transition possible.',
      old.status::text;
  end if;

  if not (
       (old.status = 'pending'    and new.status in ('confirmed', 'cancelled'))
    or (old.status = 'confirmed'  and new.status in ('preparing', 'shipped', 'cancelled'))
    or (old.status = 'preparing'  and new.status in ('shipped', 'cancelled'))
    or (old.status = 'shipped'    and new.status = 'delivered')
  ) then
    raise exception 'Transition de statut invalide (% -> %).',
      old.status::text, new.status::text;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_order_status_transition on public.orders;
create trigger trg_order_status_transition
before update of status on public.orders
for each row execute function public.validate_order_status_transition();

-- -----------------------------------------------------------------------------
-- 3. RLS : journal lisible par le staff uniquement
-- -----------------------------------------------------------------------------
alter table public.order_status_events enable row level security;

drop policy if exists order_status_events_select on public.order_status_events;
create policy order_status_events_select on public.order_status_events
  for select using (public.is_staff());

-- -----------------------------------------------------------------------------
-- 4. RPC de suivi public : référence + téléphone, sans compte client
-- -----------------------------------------------------------------------------
create or replace function public.get_order_tracking(
  p_reference text,
  p_phone     text
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_order  public.orders;
  v_ref    text;
  v_digits text;
begin
  v_ref := upper(trim(coalesce(p_reference, '')));
  v_digits := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 9);

  if v_ref = '' or length(v_digits) < 9 then
    raise exception 'Référence ou numéro de téléphone invalide.';
  end if;

  select * into v_order
    from public.orders
   where upper(reference) = v_ref
     and right(regexp_replace(customer_phone, '\D', '', 'g'), 9) = v_digits
   limit 1;

  if not found then
    raise exception 'Commande introuvable. Vérifiez la référence et le téléphone.';
  end if;

  return jsonb_build_object(
    'reference', v_order.reference,
    'status', v_order.status,
    'customerName', v_order.customer_name,
    'customerCity', v_order.customer_city,
    'subtotal', v_order.subtotal,
    'discount', v_order.discount,
    'shipping', v_order.shipping,
    'total', v_order.total,
    'createdAt', v_order.created_at,
    'updatedAt', v_order.updated_at,
    'items', coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'productName', oi.product_name,
                 'quantity', oi.quantity,
                 'unitPrice', oi.unit_price,
                 'lineTotal', oi.line_total
               ) order by oi.created_at
             )
        from public.order_items oi
       where oi.order_id = v_order.id
    ), '[]'::jsonb),
    'timeline', coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'status', e.to_status,
                 'changedAt', e.created_at
               ) order by e.created_at
             )
        from public.order_status_events e
       where e.order_id = v_order.id
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.get_order_tracking(text, text) from public;
grant execute on function public.get_order_tracking(text, text)
  to anon, authenticated;
