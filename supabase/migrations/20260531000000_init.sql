-- Enable extensions
create extension if not exists "uuid-ossp";

-- Create triggers/functions for updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- 1. Profiles table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  first_name text,
  last_name text,
  role text default 'customer' check (role in ('admin', 'staff', 'customer')),
  phone text,
  avatar_url text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- 2. Customers table (For additional customer profile details)
create table public.customers (
  id uuid references public.profiles(id) on delete cascade primary key,
  loyalty_points integer default 0,
  notes text,
  tags text[],
  referred_by text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.customers enable row level security;

-- 3. Service Categories
create table public.service_categories (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null,
  description text,
  display_order integer default 0,
  created_at timestamp with time zone default now()
);

alter table public.service_categories enable row level security;

-- 4. Services
create table public.services (
  id uuid default gen_random_uuid() primary key,
  category_id uuid references public.service_categories(id) on delete set null,
  name text not null,
  slug text unique not null,
  description text not null,
  benefits text[] default '{}',
  duration_minutes integer not null,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.services enable row level security;

-- 5. Product Categories
create table public.categories (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null,
  description text,
  display_order integer default 0,
  created_at timestamp with time zone default now()
);

alter table public.categories enable row level security;

-- 6. Products
create table public.products (
  id uuid default gen_random_uuid() primary key,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text unique not null,
  description text not null,
  ingredients text,
  benefits text[] default '{}',
  directions text,
  price numeric(10,2) not null check (price >= 0),
  sale_price numeric(10,2) check (sale_price is null or sale_price >= 0),
  sku text unique,
  is_active boolean default true,
  collection text default 'Standard', -- e.g., 'ES Naturals'
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.products enable row level security;

-- 7. Product Images
create table public.product_images (
  id uuid default gen_random_uuid() primary key,
  product_id uuid references public.products(id) on delete cascade not null,
  image_url text not null,
  is_primary boolean default false,
  display_order integer default 0,
  created_at timestamp with time zone default now()
);

alter table public.product_images enable row level security;

-- 8. Inventory
create table public.inventory (
  product_id uuid references public.products(id) on delete cascade primary key,
  quantity integer not null default 0 check (quantity >= 0),
  low_stock_threshold integer default 5,
  updated_at timestamp with time zone default now()
);

alter table public.inventory enable row level security;

-- 9. Coupons
create table public.coupons (
  id uuid default gen_random_uuid() primary key,
  code text unique not null,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(10,2) not null check (discount_value > 0),
  min_purchase_amount numeric(10,2) default 0 check (min_purchase_amount >= 0),
  start_date timestamp with time zone,
  end_date timestamp with time zone,
  is_active boolean default true,
  usage_limit integer,
  usage_count integer default 0,
  created_at timestamp with time zone default now()
);

alter table public.coupons enable row level security;

-- 10. Addresses
create table public.addresses (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  address_type text not null check (address_type in ('shipping', 'billing')),
  first_name text not null,
  last_name text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  postal_code text not null,
  country text default 'US',
  phone text,
  is_default boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.addresses enable row level security;

-- 11. Orders
create table public.orders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete set null,
  guest_email text,
  guest_first_name text,
  guest_last_name text,
  status text default 'pending' check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  subtotal numeric(10,2) not null check (subtotal >= 0),
  discount_amount numeric(10,2) default 0 check (discount_amount >= 0),
  tax_amount numeric(10,2) default 0 check (tax_amount >= 0),
  shipping_amount numeric(10,2) default 0 check (shipping_amount >= 0),
  total numeric(10,2) not null check (total >= 0),
  shipping_address_id uuid references public.addresses(id) on delete set null,
  billing_address_id uuid references public.addresses(id) on delete set null,
  stripe_payment_intent_id text,
  coupon_code text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.orders enable row level security;

-- 12. Order Items
create table public.order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete set null,
  quantity integer not null check (quantity > 0),
  price_at_purchase numeric(10,2) not null check (price_at_purchase >= 0)
);

alter table public.order_items enable row level security;

-- 13. Appointments
create table public.appointments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  staff_id uuid references public.profiles(id) on delete set null,
  appointment_date date not null,
  appointment_time time not null,
  status text default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  notes text,
  vagaro_appointment_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.appointments enable row level security;

-- 14. Reviews
create table public.reviews (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete set null,
  product_id uuid references public.products(id) on delete cascade,
  service_id uuid references public.services(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text,
  reviewer_name text,
  is_approved boolean default false,
  source text default 'site' check (source in ('site', 'google', 'facebook')),
  created_at timestamp with time zone default now()
);

alter table public.reviews enable row level security;

-- 15. Wishlist
create table public.wishlist (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete cascade not null,
  created_at timestamp with time zone default now(),
  unique (user_id, product_id)
);

alter table public.wishlist enable row level security;

-- 16. Cart Items
create table public.cart_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete cascade not null,
  quantity integer default 1 check (quantity > 0),
  created_at timestamp with time zone default now(),
  unique (user_id, product_id)
);

alter table public.cart_items enable row level security;

-- 17. Contact Messages
create table public.contact_messages (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text default 'unread' check (status in ('unread', 'read', 'replied')),
  created_at timestamp with time zone default now()
);

alter table public.contact_messages enable row level security;

-- 18. Newsletter Subscribers
create table public.newsletter_subscribers (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);

alter table public.newsletter_subscribers enable row level security;

-- 19. Before After Gallery
create table public.before_after_gallery (
  id uuid default gen_random_uuid() primary key,
  title text,
  description text,
  category text, -- 'Acne', 'Aging', etc.
  before_image_url text not null,
  after_image_url text not null,
  treatment_duration text,
  services_used uuid[] default '{}',
  created_at timestamp with time zone default now()
);

alter table public.before_after_gallery enable row level security;

-- 20. Website Settings
create table public.website_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamp with time zone default now()
);

alter table public.website_settings enable row level security;

-- 21. Analytics Events
create table public.analytics_events (
  id uuid default gen_random_uuid() primary key,
  event_type text not null,
  payload jsonb,
  user_id uuid references public.profiles(id) on delete set null,
  session_id text,
  created_at timestamp with time zone default now()
);

alter table public.analytics_events enable row level security;

-- Update triggers for modified timestamp
create trigger update_profiles_updated_at before update on public.profiles for each row execute procedure public.handle_updated_at();
create trigger update_customers_updated_at before update on public.customers for each row execute procedure public.handle_updated_at();
create trigger update_services_updated_at before update on public.services for each row execute procedure public.handle_updated_at();
create trigger update_products_updated_at before update on public.products for each row execute procedure public.handle_updated_at();
create trigger update_addresses_updated_at before update on public.addresses for each row execute procedure public.handle_updated_at();
create trigger update_orders_updated_at before update on public.orders for each row execute procedure public.handle_updated_at();
create trigger update_appointments_updated_at before update on public.appointments for each row execute procedure public.handle_updated_at();
create trigger update_website_settings_updated_at before update on public.website_settings for each row execute procedure public.handle_updated_at();

-- Trigger for auto creating inventory when product is created
create or replace function public.handle_new_product()
returns trigger as $$
begin
  insert into public.inventory (product_id, quantity)
  values (new.id, 0);
  return new;
end;
$$ language plpgsql;

create trigger on_product_created
  after insert on public.products
  for each row execute procedure public.handle_new_product();

-- Trigger for auto profile creation on auth signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, first_name, last_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'last_name', ''),
    'customer'
  );
  return new;
end;
$$ language plpgsql;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger for auto customer creation when customer profile is added
create or replace function public.handle_new_profile()
returns trigger as $$
begin
  if new.role = 'customer' then
    insert into public.customers (id)
    values (new.id)
    on conflict do nothing;
  end if;
  return new;
end;
$$ language plpgsql;

create trigger on_profile_created
  after insert on public.profiles
  for each row execute procedure public.handle_new_profile();


-- RLS Policies Implementation

-- 1. Profiles
create policy "Allow public read access to active profiles" on public.profiles for select using (true);
create policy "Allow users to update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Allow admin to manage profiles" on public.profiles for all using (
  (select role from public.profiles where id = auth.uid()) = 'admin'
);

-- 2. Customers
create policy "Allow user to view own customer details" on public.customers for select using (auth.uid() = id);
create policy "Allow user to update own customer details" on public.customers for update using (auth.uid() = id);
create policy "Allow admin/staff to view all customer details" on public.customers for select using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);
create policy "Allow admin to manage customer details" on public.customers for all using (
  (select role from public.profiles where id = auth.uid()) = 'admin'
);

-- 3. Service Categories
create policy "Allow public read access to service categories" on public.service_categories for select using (true);
create policy "Allow admin/staff to manage service categories" on public.service_categories for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 4. Services
create policy "Allow public read access to active services" on public.services for select using (is_active = true);
create policy "Allow admin/staff to manage services" on public.services for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 5. Categories (Product Categories)
create policy "Allow public read access to categories" on public.categories for select using (true);
create policy "Allow admin/staff to manage categories" on public.categories for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 6. Products
create policy "Allow public read access to active products" on public.products for select using (is_active = true);
create policy "Allow admin/staff to manage products" on public.products for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 7. Product Images
create policy "Allow public read access to product images" on public.product_images for select using (true);
create policy "Allow admin/staff to manage product images" on public.product_images for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 8. Inventory
create policy "Allow admin/staff to view inventory" on public.inventory for select using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);
create policy "Allow admin/staff to manage inventory" on public.inventory for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 9. Coupons
create policy "Allow public read active coupons" on public.coupons for select using (is_active = true);
create policy "Allow admin/staff to manage coupons" on public.coupons for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 10. Addresses
create policy "Allow users to manage own addresses" on public.addresses for all using (auth.uid() = user_id);
create policy "Allow guest addresses to be read/write by anyone during checkout session" on public.addresses for all using (user_id is null);

-- 11. Orders
create policy "Allow users to view own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Allow users to create own orders" on public.orders for insert with check (auth.uid() = user_id or user_id is null);
create policy "Allow admin/staff to manage orders" on public.orders for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 12. Order Items
create policy "Allow users to view own order items" on public.order_items for select using (
  exists (select 1 from public.orders where orders.id = order_items.order_id and (orders.user_id = auth.uid() or orders.user_id is null))
);
create policy "Allow users to create own order items" on public.order_items for insert with check (true);
create policy "Allow admin/staff to view all order items" on public.order_items for select using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 13. Appointments
create policy "Allow users to manage own appointments" on public.appointments for all using (auth.uid() = user_id);
create policy "Allow admin/staff to manage all appointments" on public.appointments for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 14. Reviews
create policy "Allow public read approved reviews" on public.reviews for select using (is_approved = true);
create policy "Allow users to create reviews" on public.reviews for insert with check (auth.uid() = user_id);
create policy "Allow admin/staff to manage all reviews" on public.reviews for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 15. Wishlist
create policy "Allow users to manage own wishlist" on public.wishlist for all using (auth.uid() = user_id);

-- 16. Cart Items
create policy "Allow users to manage own cart items" on public.cart_items for all using (auth.uid() = user_id);

-- 17. Contact Messages
create policy "Allow public to insert contact messages" on public.contact_messages for insert with check (true);
create policy "Allow admin/staff to view/manage contact messages" on public.contact_messages for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 18. Newsletter Subscribers
create policy "Allow public to subscribe to newsletter" on public.newsletter_subscribers for insert with check (true);
create policy "Allow admin/staff to manage newsletter list" on public.newsletter_subscribers for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 19. Before After Gallery
create policy "Allow public to view before after gallery" on public.before_after_gallery for select using (true);
create policy "Allow admin/staff to manage before after gallery" on public.before_after_gallery for all using (
  (select role from public.profiles where id = auth.uid()) in ('admin', 'staff')
);

-- 20. Website Settings
create policy "Allow public read website settings" on public.website_settings for select using (true);
create policy "Allow admin to manage website settings" on public.website_settings for all using (
  (select role from public.profiles where id = auth.uid()) = 'admin'
);

-- 21. Analytics Events
create policy "Allow public to insert analytics events" on public.analytics_events for insert with check (true);
create policy "Allow admin to view analytics events" on public.analytics_events for select using (
  (select role from public.profiles where id = auth.uid()) = 'admin'
);


-- Setup Storage Buckets schema inserts
-- Executed inside standard migrations to configure storage buckets
insert into storage.buckets (id, name, public)
values 
  ('products', 'products', true),
  ('avatars', 'avatars', true),
  ('gallery', 'gallery', true),
  ('before-after', 'before-after', true),
  ('reviews', 'reviews', true),
  ('brand-assets', 'brand-assets', true),
  ('services', 'services', true)
on conflict (id) do nothing;

-- Storage RLS Policies
create policy "Public Access to Storage Objects" on storage.objects for select using (
  bucket_id in ('products', 'gallery', 'before-after', 'reviews', 'brand-assets', 'services', 'avatars')
);

create policy "Admin Write Storage Access" on storage.objects for insert with check (
  bucket_id in ('products', 'gallery', 'before-after', 'reviews', 'brand-assets', 'services', 'avatars')
  and (select role from public.profiles where id = auth.uid()) = 'admin'
);

create policy "Admin Update Storage Access" on storage.objects for update using (
  bucket_id in ('products', 'gallery', 'before-after', 'reviews', 'brand-assets', 'services', 'avatars')
  and (select role from public.profiles where id = auth.uid()) = 'admin'
);

create policy "Admin Delete Storage Access" on storage.objects for delete using (
  bucket_id in ('products', 'gallery', 'before-after', 'reviews', 'brand-assets', 'services', 'avatars')
  and (select role from public.profiles where id = auth.uid()) = 'admin'
);
