-- BakeryTeIyzhak (Tel Yitzhak Bakery demo): schema bakery_telyzhak in "LumOU DB". Run once in the Supabase SQL editor. Safe to re-run.
-- Public: read active products + settings. Only LumOriUriya@gmail.com can write (RLS).
-- After running: Project Settings → API → "Exposed schemas" must include bakery_telyzhak.
-- Until the products table has rows, the site shows its built-in menu (data.js). This script seeds it with that same menu once.

create schema if not exists bakery_telyzhak;

create table if not exists bakery_telyzhak.products (
  id          bigint generated always as identity primary key,
  slug        text not null default '',              -- product id on bakery.telyzhak.co.il (the "order" link); empty = ordering-site home
  category    text not null default 'bread' check (category in ('bread','deli','cheese','cakes','cookies','wine','pantry')),
  price       numeric(10,2) check (price is null or price >= 0),
  unit        text not null default '',
  name        text not null,                          -- Hebrew (source language)
  name_en text not null default '', name_ru text not null default '', name_ar text not null default '',
  images      text[] not null default '{}',           -- empty = the site's own photo img/menu/<slug>.jpg
  sort        integer not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table bakery_telyzhak.products enable row level security;
drop policy if exists "public read active" on bakery_telyzhak.products;
create policy "public read active" on bakery_telyzhak.products for select to anon, authenticated
  using (active or lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');
drop policy if exists "lumou admin write" on bakery_telyzhak.products;
create policy "lumou admin write" on bakery_telyzhak.products for all to authenticated
  using (lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');

create table if not exists bakery_telyzhak.settings (
  id          smallint primary key default 1 check (id = 1),
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);
alter table bakery_telyzhak.settings enable row level security;
drop policy if exists "public read" on bakery_telyzhak.settings;
create policy "public read" on bakery_telyzhak.settings for select to anon, authenticated using (true);
drop policy if exists "lumou admin write" on bakery_telyzhak.settings;
create policy "lumou admin write" on bakery_telyzhak.settings for all to authenticated
  using (lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');

grant usage on schema bakery_telyzhak to anon, authenticated;
grant select on bakery_telyzhak.products, bakery_telyzhak.settings to anon;
grant select, insert, update, delete on bakery_telyzhak.products to authenticated;
grant select, insert, update on bakery_telyzhak.settings to authenticated;
grant usage on all sequences in schema bakery_telyzhak to authenticated;

-- photo bucket: public read, admin-only write
insert into storage.buckets (id, name, public) values ('bakery-telyzhak', 'bakery-telyzhak', true) on conflict (id) do nothing;
drop policy if exists "bakery telyzhak admin select" on storage.objects;
drop policy if exists "bakery telyzhak admin insert" on storage.objects;
drop policy if exists "bakery telyzhak admin update" on storage.objects;
drop policy if exists "bakery telyzhak admin delete" on storage.objects;
create policy "bakery telyzhak admin select" on storage.objects for select to authenticated
  using (bucket_id = 'bakery-telyzhak' and lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');
create policy "bakery telyzhak admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'bakery-telyzhak' and lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');
create policy "bakery telyzhak admin update" on storage.objects for update to authenticated
  using (bucket_id = 'bakery-telyzhak' and lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');
create policy "bakery telyzhak admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'bakery-telyzhak' and lower(auth.jwt() ->> 'email') = 'lumoriuriya@gmail.com');

-- seed: the current menu from data.js, only while the table is empty
insert into bakery_telyzhak.products (slug, category, price, name, name_en, name_ru, name_ar, sort)
select * from (values
  ('646565377a861980910cff80', 'bread', 20, 'חלה', 'Challah', 'Хала', 'خبز الحلة', 10),
  ('64655f497a861980910cff27', 'bread', 27, 'לחם דגנים', 'Multigrain loaf', 'Многозерновой хлеб', 'خبز الحبوب', 20),
  ('64655f937a861980910cff2e', 'bread', 27, 'לחם זיתים', 'Olive loaf', 'Хлеб с оливками', 'خبز الزيتون', 30),
  ('6a843904811a9c030cfa7560', 'bread', 29, 'לחם אגוזים וצימוקים', 'Walnut & raisin loaf', 'Хлеб с орехами и изюмом', 'خبز الجوز والزبيب', 40),
  ('69b94018985e3aa0046aa180', 'bread', 18, 'בגט צרפתי', 'French baguette', 'Французский багет', 'باغيت فرنسي', 50),
  ('64674b017a861980910d3251', 'bread', 35, 'פוקצ''ה אנטיפסטי', 'Antipasti focaccia', 'Фокачча с антипасти', 'فوكاتشا أنتيباستي', 60),
  ('64673add7a861980910d3041', 'bread', 39, 'בורקס לוינסקי', 'Levinsky bourekas', 'Бурекас «Левински»', 'بوريكاس ليفينسكي', 70),
  ('69bc6d9d46b082ff0362c9b5', 'bread', 45, 'מארז 3 בורקס פילו גבינה', '3 cheese filo bourekas', '3 бурекаса из фило с сыром', '3 بوريكاس فيلو بالجبن', 80),
  ('69bc6c1246b082ff0362c99c', 'bread', 89, 'מארז מיני קיש', 'Mini quiche box', 'Набор мини-киш', 'علبة ميني كيش', 90),
  ('6465633e7a861980910cff62', 'bread', 89, 'קיש פטריות', 'Mushroom quiche', 'Киш с грибами', 'كيش الفطر', 100),
  ('646561517a861980910cff53', 'bread', 65, 'קובנה', 'Kubaneh', 'Кубане', 'كوبانه', 110),
  ('665840afbba41b173822500e', 'bread', 54, 'מארז בורקיטס קפוא', 'Frozen bourekitas box', 'Замороженные буррекитас', 'علبة بوريكيتاس مجمدة', 120),
  ('6467371b7a861980910d2fe2', 'deli', 17, 'חמאת עשבי תיבול', 'Herb butter', 'Масло с травами', 'زبدة بالأعشاب', 130),
  ('69bbdeece8e0beaeab88efb2', 'deli', 26, 'גבינת שמנת טבעית', 'Natural cream cheese', 'Натуральный сливочный сыр', 'جبنة كريمية طبيعية', 140),
  ('64663d477a861980910d15cc', 'deli', 56, 'סלמון מעושן', 'Smoked salmon', 'Копчёный лосось', 'سلمون مدخن', 150),
  ('6b100335015bcea26d809a72', 'deli', 224, 'גרבלקס סלמון מעושן + שמנת', 'Salmon gravlax & cream', 'Гравлакс из лосося со сметаной', 'غرافلاكس سلمون مع قشدة', 160),
  ('64655b527a861980910cfe96', 'deli', 159, 'סלט יווני גדול', 'Large Greek salad', 'Большой греческий салат', 'سلطة يونانية كبيرة', 170),
  ('69bc252346b082ff03629aef', 'deli', 159, 'סלט לה שוק גדול', 'Large market salad', 'Большой салат «Ле шук»', 'سلطة السوق الكبيرة', 180),
  ('665476848b9d3cc0f2c7a53e', 'deli', 28, 'חציל קוסמוי', 'Kosmoi aubergine', 'Баклажан «Космой»', 'باذنجان كوسموي', 190),
  ('646734337a861980910d2f8b', 'deli', 28, 'לאבנה סומק', 'Labneh with sumac', 'Лабане с сумахом', 'لبنة بالسماق', 200),
  ('64663e767a861980910d163e', 'cheese', 25, 'מוצרלה פרסקה', 'Fresh mozzarella', 'Свежая моцарелла', 'موتزاريلا طازجة', 210),
  ('64674dbe7a861980910d33e2', 'cheese', 34, 'גאודה עיזים צעירה', 'Young goat gouda', 'Молодая козья гауда', 'غاودا ماعز طرية', 220),
  ('646751d47a861980910d3472', 'cheese', 40, 'גבינת אולד אמסטרדם', 'Old Amsterdam cheese', 'Сыр Old Amsterdam', 'جبنة أولد أمستردام', 230),
  ('6a05818a84c7e59065c1f0c9', 'cheese', 48, 'רביולי גבינות', 'Cheese ravioli', 'Равиоли с сыром', 'رافيولي بالأجبان', 240),
  ('6a05843884c7e59065c1f241', 'cheese', 59, 'ארנצ''יני פטריות', 'Mushroom arancini', 'Аранчини с грибами', 'أرانشيني بالفطر', 250),
  ('6a0583f684c7e59065c1f23a', 'cheese', 35, 'ניוקי', 'Gnocchi', 'Ньокки', 'نيوكي', 260),
  ('64673a5a7a861980910d303a', 'cheese', 220, 'מגש גבינות גדול', 'Large cheese platter', 'Большое сырное ассорти', 'صينية أجبان كبيرة', 270),
  ('6465e9757a861980910d0c0d', 'cakes', 56, 'קראנץ שוקולד', 'Chocolate crunch', 'Шоколадный кранч', 'كرانش الشوكولاتة', 280),
  ('6465ea7f7a861980910d0c1b', 'cakes', 56, 'קראנץ קינמון', 'Cinnamon crunch', 'Коричный кранч', 'كرانش القرفة', 290),
  ('646610ef7a861980910d1025', 'cakes', 65, 'פאי מרנג לימון', 'Lemon meringue pie', 'Лимонный пирог с меренгой', 'فطيرة الليمون بالميرينغ', 300),
  ('64662e717a861980910d1319', 'cakes', 65, 'פס עוגת גבינה אפויה', 'Baked cheesecake bar', 'Запечённый чизкейк', 'تشيز كيك مخبوز', 310),
  ('646637ed7a861980910d147e', 'cakes', 70, 'פס בראוניז', 'Brownie bar', 'Брауни', 'براونيز', 320),
  ('64beda3e2477f42da956ff5c', 'cakes', 65, 'עוגת ביסקוויטים פס', 'Biscuit cake', 'Торт из печенья', 'كعكة البسكويت', 330),
  ('646567477a861980910cffc3', 'cakes', 52, 'בלינצ''ס מסקרפונה ודובדבני אמרנה', 'Mascarpone & amarena blintzes', 'Блинчики с маскарпоне и амареной', 'بلينتشيس ماسكاربوني وكرز أمارينا', 340),
  ('66587024bba41b17382278ac', 'cookies', 42, 'עוגיות אלפחורס', 'Alfajores', 'Альфахорес', 'ألفاخوريس', 350),
  ('665870cbbba41b17382278ba', 'cookies', 42, 'עוגיות מתפוצצות שוקולד', 'Chocolate crinkles', 'Шоколадное печенье с трещинками', 'بسكويت الشوكولاتة المتشقق', 360),
  ('69b5c797985e3aa004680ce5', 'cookies', 42, 'עוגיות חמאה צרפתית', 'French butter cookies', 'Французское масляное печенье', 'بسكويت الزبدة الفرنسي', 370),
  ('69b5d6cd985e3aa0046822e3', 'cookies', 42, 'עוגיות ביסקוטי שקדים', 'Almond biscotti', 'Миндальное бискотти', 'بسكوتي اللوز', 380),
  ('6a057a0084c7e59065c1e9f6', 'cookies', 39, 'קרקר גרעינים ספייסי', 'Spicy seed cracker', 'Острые крекеры с семечками', 'كراكرز البذور الحار', 390),
  ('64b97366a0fc9dc223238f4d', 'cookies', 34, 'גרנולה', 'Granola', 'Гранола', 'غرانولا', 400),
  ('646749dd7a861980910d3214', 'wine', 60, 'מדבר שרדונה', 'Midbar Chardonnay', 'Мидбар Шардоне', 'ميدبار شاردونيه', 410),
  ('646749377a861980910d31ff', 'wine', 60, 'מדבר רוזה', 'Midbar Rosé', 'Мидбар Розе', 'ميدبار روزيه', 420),
  ('646751f77a861980910d3479', 'wine', 60, 'מדבר קברנה סובניון', 'Midbar Cabernet Sauvignon', 'Мидбар Каберне Совиньон', 'ميدبار كابيرنيه سوفينيون', 430),
  ('6a843cec811a9c030cfa7d6c', 'wine', 75, 'סנגרייה', 'Sangria', 'Сангрия', 'سانغريا', 440),
  ('6a84318f811a9c030cfa709f', 'pantry', 42, 'ממרח פיסטוק', 'Pistachio spread', 'Фисташковая паста', 'كريمة الفستق', 450),
  ('6a843eac811a9c030cfa8545', 'pantry', 70, 'פח שמן זית', 'Olive oil tin', 'Оливковое масло в жестянке', 'علبة زيت زيتون', 460),
  ('6a8596b7811a9c030cfcad39', 'pantry', 36, 'פתיתי מלח ים מלדון', 'Maldon sea salt flakes', 'Морская соль Maldon', 'رقائق ملح مالدون', 470),
  ('6a8440c8811a9c030cfa85ae', 'pantry', 49, 'מחית פטריות כמהין', 'Truffle mushroom paste', 'Грибная паста с трюфелем', 'معجون الفطر بالكمأة', 480)
) as v(slug, category, price, name, name_en, name_ru, name_ar, sort)
where not exists (select 1 from bakery_telyzhak.products);

-- LumOU Hub: point the existing landing-page row at the new admin
update lumou_hub.sites set admin_url = 'https://lumoriuriya.github.io/BakeryTeIyzhak/admin.html'
  where url like 'https://lumoriuriya.github.io/BakeryTeIyzhak%';

notify pgrst, 'reload schema';
