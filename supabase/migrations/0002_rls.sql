-- Row Level Security: lojista só acede à própria loja; público só lê lojas/produtos ativos.

alter table stores enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- ---------- stores ----------
create policy "lojista le a propria loja"
  on stores for select
  using (owner_id = auth.uid());

create policy "lojista atualiza a propria loja"
  on stores for update
  using (owner_id = auth.uid());

create policy "lojista cria a propria loja"
  on stores for insert
  with check (owner_id = auth.uid());

create policy "publico le lojas ativas"
  on stores for select
  using (status = 'active');

-- ---------- products ----------
create policy "lojista gere produtos da propria loja"
  on products for all
  using (store_id in (select id from stores where owner_id = auth.uid()))
  with check (store_id in (select id from stores where owner_id = auth.uid()));

create policy "publico le produtos ativos de lojas ativas"
  on products for select
  using (
    is_active = true
    and store_id in (select id from stores where status = 'active')
  );

-- ---------- orders ----------
create policy "lojista le encomendas da propria loja"
  on orders for select
  using (store_id in (select id from stores where owner_id = auth.uid()));

create policy "lojista atualiza encomendas da propria loja"
  on orders for update
  using (store_id in (select id from stores where owner_id = auth.uid()));

create policy "publico cria encomenda em loja ativa"
  on orders for insert
  with check (store_id in (select id from stores where status = 'active'));

-- ---------- order_items ----------
create policy "lojista le itens das suas encomendas"
  on order_items for select
  using (
    order_id in (
      select o.id from orders o
      join stores s on s.id = o.store_id
      where s.owner_id = auth.uid()
    )
  );

create policy "publico cria itens ao criar encomenda"
  on order_items for insert
  with check (
    order_id in (
      select o.id from orders o
      join stores s on s.id = o.store_id
      where s.status = 'active'
    )
  );
