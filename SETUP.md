# Как запустить сайт «Сочинение ЕГЭ»

Сайт работает и без входа: всё сохраняется в браузере. Шаги 2–5 нужны, только чтобы включить аккаунты (вход по почте, синхронизация между устройствами, страница «Админ»).

## 1. Включить сайт (GitHub Pages)

1. Открыть репозиторий `ege-sochinenie` на github.com.
2. **Settings** → слева **Pages**.
3. В блоке **Build and deployment**: Source — **Deploy from a branch**.
4. Branch — выбрать ветку с сайтом (после слияния — `main`), папка — **/ (root)** → **Save**.
5. Через 1–2 минуты сайт откроется по адресу:
   `https://milaga28-lgtm.github.io/ege-sochinenie/`

## 2. Создать НОВЫЙ проект Supabase

Проект отдельный, не тот, что для итогового сочинения.

1. [supabase.com](https://supabase.com) → **New project**. Название любое, например `ege-sochinenie`. Пароль базы данных записать.
2. Когда проект создастся: **Project Settings** → **API**.
3. Скопировать **Project URL** и ключ **anon public**.
4. Открыть на GitHub файл `config.js` → карандаш (Edit) → вставить:
   ```js
   supabaseUrl: 'https://xxxx.supabase.co',
   supabaseAnonKey: 'eyJ...длинный ключ...',
   ```
   → **Commit changes**.

Ключ `anon` можно хранить в открытом файле. Данные защищены правилами доступа из шага 3.

## 3. Вставить SQL

Supabase → слева **SQL Editor** → **New query** → вставить весь код ниже.
В последней строке заменить `ВАША@ПОЧТА` на свою почту. Ей будет принадлежать страница «Админ».
Нажать **Run**.

Сначала нужно один раз зарегистрироваться на сайте с этой почтой (шаг 4 должен быть уже настроен). Иначе строка про админа ничего не добавит. Её можно запустить ещё раз отдельно после регистрации.

```sql
-- ===== Черновики =====
create table if not exists public.ege_drafts (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  topic text,
  body text,
  state jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.ege_drafts enable row level security;
drop policy if exists "ege_drafts_own" on public.ege_drafts;
create policy "ege_drafts_own" on public.ege_drafts
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.ege_drafts to authenticated;

-- ===== Прогресс (галочки, «мои слова», тренажёры) =====
create table if not exists public.ege_progress (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.ege_progress enable row level security;
drop policy if exists "ege_progress_own" on public.ege_progress;
create policy "ege_progress_own" on public.ege_progress
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.ege_progress to authenticated;

-- ===== Админы =====
create table if not exists public.ege_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.ege_admins enable row level security;
revoke all on public.ege_admins from anon, authenticated;

create or replace function public.ege_is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.ege_admins where user_id = auth.uid());
$$;

create or replace function public.ege_admin_users()
returns table (id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz,
               email_confirmed_at timestamptz, banned_until timestamptz, is_admin boolean)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.ege_is_admin() then raise exception 'нет доступа'; end if;
  return query
    select u.id, u.email::text, u.created_at, u.last_sign_in_at, u.email_confirmed_at, u.banned_until,
           exists (select 1 from public.ege_admins a where a.user_id = u.id)
    from auth.users u order by u.created_at desc;
end $$;

create or replace function public.ege_admin_set_ban(target uuid, ban boolean)
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.ege_is_admin() then raise exception 'нет доступа'; end if;
  if target = auth.uid() then raise exception 'нельзя заблокировать себя'; end if;
  update auth.users
     set banned_until = case when ban then now() + interval '100 years' else null end
   where id = target;
  if ban then delete from auth.sessions where user_id = target; end if;
end $$;

create or replace function public.ege_admin_delete(target uuid)
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.ege_is_admin() then raise exception 'нет доступа'; end if;
  if target = auth.uid() then raise exception 'нельзя удалить себя'; end if;
  delete from auth.users where id = target;
end $$;

revoke all on function public.ege_is_admin(), public.ege_admin_users(),
  public.ege_admin_set_ban(uuid, boolean), public.ege_admin_delete(uuid) from public, anon;
grant execute on function public.ege_is_admin(), public.ege_admin_users(),
  public.ege_admin_set_ban(uuid, boolean), public.ege_admin_delete(uuid) to authenticated;

-- ===== Назначить себя админом (после регистрации на сайте) =====
insert into public.ege_admins (user_id)
select id from auth.users where email = 'ВАША@ПОЧТА'
on conflict do nothing;
```

## 4. Вход по почте с кодом (Supabase → Authentication)

1. **Authentication** → **Sign In / Providers** → **Email**: включены **Enable Email provider** и **Confirm email** → Save.
2. **Authentication** → **URL Configuration**:
   - **Site URL**: `https://milaga28-lgtm.github.io/ege-sochinenie/`
   - **Redirect URLs** → Add URL: `https://milaga28-lgtm.github.io/ege-sochinenie/**`
3. **Authentication** → **Emails** (Email Templates). В письмах нужен код, а не только ссылка.
   - **Confirm signup** — тема `Код для входа: Сочинение ЕГЭ`, текст:
     ```html
     <p>Код подтверждения почты:</p>
     <h2 style="letter-spacing:4px">{{ .Token }}</h2>
     <p>Ввести его на сайте «Сочинение ЕГЭ». Если вы не регистрировались — просто удалите письмо.</p>
     ```
   - **Reset password** — тема `Код для смены пароля: Сочинение ЕГЭ`, текст:
     ```html
     <p>Код для смены пароля:</p>
     <h2 style="letter-spacing:4px">{{ .Token }}</h2>
     <p>Если вы не просили сменить пароль — просто удалите письмо.</p>
     ```

## 5. Письма через Brevo (иначе Supabase пропускает всего несколько писем в час)

1. [brevo.com](https://www.brevo.com) → зарегистрироваться (бесплатно до 300 писем в день).
2. **Senders, Domains & Dedicated IPs** → **Senders** → добавить свою почту как отправителя и подтвердить её по письму.
3. Справа вверху имя → **SMTP & API** → вкладка **SMTP**. Там есть:
   - сервер `smtp-relay.brevo.com`, порт `587`;
   - логин (вида `xxxx@smtp-brevo.com`);
   - кнопка **Generate a new SMTP key** — это пароль.
4. Supabase → **Authentication** → **Emails** → вкладка **SMTP Settings** → **Enable Custom SMTP**:
   - Sender email — почта, подтверждённая в Brevo;
   - Sender name — `Сочинение ЕГЭ`;
   - Host `smtp-relay.brevo.com`, Port `587`;
   - Username — логин из Brevo, Password — SMTP-ключ → Save.
5. **Authentication** → **Rate Limits**: поднять «Rate limit for sending emails», например до 100 в час.

Пока письма не настроены, лучше оставить `supabaseUrl` в `config.js` пустым. Тогда вход не показывается, а сайт работает без аккаунтов.

## 6. Страница «Админ»

После шагов 3–5: войти на сайте своей почтой. В меню «Содержание» появится пункт **Админ**. На этой странице видно:

- кто зарегистрировался и когда;
- подтверждена ли почта;
- кнопки **Заблокировать** / **Разблокировать** (заблокированный человек не сможет войти);
- кнопка **Удалить** (аккаунт и его черновики удаляются).

## 7. Дата экзамена

В `config.js`:

- `examDate` — основной день (большой счётчик на главной);
- `examExtra` — досрочный и дополнительный периоды (мелко);
- `examDraft: true` — подпись «по проекту расписания». Когда расписание утвердят, поставить `false` и проверить даты.

После даты экзамена на главной появится фраза «следите за расписанием следующего года».

## 8. Обновить печатные карточки

Если поменялись клише или аргументы: `node build/cards.js` (нужен Node.js и Playwright). Получится `print/kartochki.pdf`.
