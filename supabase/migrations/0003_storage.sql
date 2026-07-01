-- Buckets públicos para logos de loja e fotos de produtos (leitura pública, escrita autenticada).

insert into storage.buckets (id, name, public)
values ('store-logos', 'store-logos', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('product-photos', 'product-photos', true)
on conflict (id) do nothing;

create policy "leitura publica de logos"
  on storage.objects for select
  using (bucket_id = 'store-logos');

create policy "lojista faz upload do proprio logo"
  on storage.objects for insert
  with check (bucket_id = 'store-logos' and auth.uid() is not null);

create policy "lojista atualiza o proprio logo"
  on storage.objects for update
  using (bucket_id = 'store-logos' and auth.uid() is not null);

create policy "leitura publica de fotos de produtos"
  on storage.objects for select
  using (bucket_id = 'product-photos');

create policy "lojista faz upload de fotos de produtos"
  on storage.objects for insert
  with check (bucket_id = 'product-photos' and auth.uid() is not null);

create policy "lojista atualiza fotos de produtos"
  on storage.objects for update
  using (bucket_id = 'product-photos' and auth.uid() is not null);
