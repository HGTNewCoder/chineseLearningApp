# Hướng dẫn cài đặt Supabase cho Hanzi Trainer (từ đầu đến cuối)

Tài liệu này dẫn bạn đi hết các bước để bật **tài khoản và đồng bộ tiến độ** cho Hanzi Trainer:

- Đăng ký bằng **tên hiển thị + email + mật khẩu**, có xác nhận email và quên mật khẩu.
- Đăng nhập bằng **Google** được hoãn. Bản hiện tại dùng email và mật khẩu.
- Tiến độ học, lịch ôn, thẻ tự tạo và cài đặt được lưu lên cloud, dùng chung trên nhiều thiết bị.

Tiến độ tiếng Hàn dùng chung các bảng này, với id có tiền tố `ko:` (ví dụ `ko:ㅏ`, `ko:vowels`), nên không cần thêm cột hay bảng nào.

Không có Supabase thì app vẫn chạy bình thường, chỉ lưu trong trình duyệt. Mọi bước dưới đây đều làm trên giao diện web, không cần cài Supabase CLI.

Thời gian ước tính: khoảng 20–30 phút.

---

## Mục lục

1. [Tạo project Supabase](#1-tạo-project-supabase)
2. [Tạo bảng dữ liệu và bảo mật (SQL)](#2-tạo-bảng-dữ-liệu-và-bảo-mật-sql)
3. [Cấu hình URL chuyển hướng](#3-cấu-hình-url-chuyển-hướng)
4. [Bật đăng nhập email + mật khẩu](#4-bật-đăng-nhập-email--mật-khẩu)
5. [Gửi email thật bằng SMTP riêng](#5-gửi-email-thật-bằng-smtp-riêng)
6. [Bật đăng nhập Google](#6-bật-đăng-nhập-google)
7. [Kết nối app với Supabase (biến môi trường)](#7-kết-nối-app-với-supabase-biến-môi-trường)
8. [Kiểm tra toàn bộ luồng](#8-kiểm-tra-toàn-bộ-luồng)
9. [Đưa lên môi trường thật (Vercel)](#9-đưa-lên-môi-trường-thật-vercel)
10. [Xử lý sự cố](#10-xử-lý-sự-cố)
11. [Lưu ý bảo mật](#11-lưu-ý-bảo-mật)

---

## 1. Tạo project Supabase

1. Vào <https://supabase.com> và bấm **Start your project**. Đăng nhập bằng GitHub hoặc email.
2. Nếu chưa có **Organization**, tạo một cái. Tên tuỳ ý, gói **Free** là đủ.
3. Bấm **New project** và điền:
   - **Project name**: ví dụ `hanzi-trainer`.
   - **Database password**: bấm **Generate a password** rồi lưu vào trình quản lý mật khẩu. App không dùng mật khẩu này, nhưng bạn sẽ cần nó nếu sau này kết nối thẳng vào database.
   - **Region**: chọn vùng gần người dùng nhất. Ở Việt Nam nên chọn **Southeast Asia (Singapore)**.
4. Bấm **Create new project** và đợi 1–2 phút cho project khởi tạo xong.

> Gói Free sẽ **tạm dừng project sau khoảng 1 tuần không có hoạt động**. Khi bị tạm dừng, vào dashboard bấm **Restore** là chạy lại. Dữ liệu không mất.

---

## 2. Tạo bảng dữ liệu và bảo mật (SQL)

App cần 5 bảng, tất cả nằm trong schema `public`:

| Bảng | Lưu gì | Khoá chính |
|---|---|---|
| `profiles` | Cài đặt của người dùng, mốc thời gian đổi cài đặt, mốc thời gian xoá tiến độ | `user_id` |
| `cards` | Lịch ôn tập của từng từ (hệ Leitner, hộp 1–5) | `user_id`, `word_id` |
| `lesson_words` | Các từ đã học xong trong từng bài | `user_id`, `lesson_id`, `word_id` |
| `daily_activity` | Số từ luyện mỗi ngày (cho chuỗi ngày và biểu đồ) | `user_id`, `day` |
| `decks` | Bộ flashcard tự tạo. Bộ bị xoá vẫn giữ dòng với `deleted = true` để việc xoá đồng bộ sang các thiết bị khác | `user_id`, `deck_id` |

Mọi mốc thời gian là **mili-giây tính từ 1/1/1970** (kiểu `bigint`), giống phía trình duyệt.

**Row Level Security (RLS)** được bật trên mọi bảng, nên mỗi người dùng chỉ đọc và ghi được các dòng có `user_id` của chính mình. Khi tài khoản bị xoá, mọi dữ liệu của tài khoản đó cũng tự xoá theo (`on delete cascade`).

### Cách chạy

1. Ở thanh bên trái, mở **SQL Editor** và bấm **New query**.
2. Dán **toàn bộ** đoạn SQL dưới đây vào, rồi bấm **Run** (hoặc Ctrl+Enter).
3. Kết quả đúng là dòng `Success. No rows returned`.

Đoạn SQL này chạy lại nhiều lần vẫn an toàn: bảng đã có sẽ được giữ nguyên, còn policy được xoá rồi tạo lại.

```sql
-- =====================================================================
-- Hanzi Trainer: lưu tiến độ của từng người dùng (đồng bộ từ trình duyệt)
-- Mốc thời gian là mili-giây kể từ epoch, giống phía client.
-- Row Level Security giới hạn mỗi dòng cho đúng chủ sở hữu.
-- =====================================================================

-- 1) Cài đặt và mốc thời gian chung của mỗi người dùng
create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  settings_updated_at bigint not null default 0,
  reset_at bigint not null default 0
);

-- 2) Lịch ôn tập của từng từ (Leitner: hộp 1 đến 5)
create table if not exists public.cards (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  word_id text not null,
  box smallint not null check (box between 1 and 5),
  next_due bigint not null,
  last_reviewed bigint,
  reviews integer not null default 0,
  lapses integer not null default 0,
  primary key (user_id, word_id)
);

-- 3) Các từ đã học xong trong mỗi bài
create table if not exists public.lesson_words (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_id text not null,
  word_id text not null,
  primary key (user_id, lesson_id, word_id)
);

-- 4) Số từ đã luyện mỗi ngày
create table if not exists public.daily_activity (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  count integer not null default 0,
  primary key (user_id, day)
);

-- 5) Bộ flashcard tự tạo. Bộ bị xoá vẫn giữ dòng với deleted = true để
--    việc xoá đồng bộ sang thiết bị khác; bản có updated_at mới nhất thắng.
create table if not exists public.decks (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  deck_id text not null,
  name text not null,
  word_ids text[] not null default '{}',
  created_at bigint not null,
  updated_at bigint not null,
  deleted boolean not null default false,
  primary key (user_id, deck_id)
);

-- Bật Row Level Security cho mọi bảng
alter table public.profiles       enable row level security;
alter table public.cards          enable row level security;
alter table public.lesson_words   enable row level security;
alter table public.daily_activity enable row level security;
alter table public.decks          enable row level security;

-- Mỗi người dùng đã đăng nhập chỉ được đọc/ghi/xoá dòng của chính mình
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own cards" on public.cards;
create policy "own cards" on public.cards
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own lesson words" on public.lesson_words;
create policy "own lesson words" on public.lesson_words
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own daily activity" on public.daily_activity;
create policy "own daily activity" on public.daily_activity
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own decks" on public.decks;
create policy "own decks" on public.decks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Cho phép người dùng đã đăng nhập truy cập bảng qua API.
-- (RLS ở trên vẫn giới hạn họ vào dòng của chính mình.)
grant select, insert, update, delete
  on public.profiles, public.cards, public.lesson_words, public.daily_activity, public.decks
  to authenticated;
```

### Kiểm tra lại

Chạy câu lệnh sau trong một query mới:

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
order by tablename;
```

Kết quả phải có đủ 5 bảng `cards`, `daily_activity`, `decks`, `lesson_words`, `profiles`, và cột `rowsecurity` của bảng nào cũng là `true`.

Bạn cũng có thể mở **Table Editor**: mỗi bảng phải có nhãn **RLS enabled** và 1 policy.

> Bảng `profiles` ở đây chỉ lưu **cài đặt học**. **Tên hiển thị** không nằm trong bảng này. Supabase lưu nó trong dữ liệu của tài khoản (`auth.users.raw_user_meta_data`), xem [mục 8](#8-kiểm-tra-toàn-bộ-luồng).

---

## 3. Cấu hình URL chuyển hướng

Email xác nhận, email đặt lại mật khẩu và đăng nhập Google đều đưa người dùng quay về trang **`/account`** của app. Supabase chỉ cho phép chuyển hướng tới những địa chỉ có trong danh sách cho phép.

1. Mở **Authentication → URL Configuration**.
2. **Site URL**: điền địa chỉ chính của app.
   - Nếu mới chạy trên máy: `http://localhost:5173`
   - Khi đã có tên miền thật: ví dụ `https://hanzi-trainer.vercel.app`
3. **Redirect URLs**: bấm **Add URL** và thêm từng địa chỉ:
   - `http://localhost:5173/account` (để thử trên máy)
   - `https://<tên-miền-của-bạn>/account` (khi đã deploy)
   - Nếu muốn link preview của Vercel cũng đăng nhập được, thêm mẫu có ký tự đại diện, ví dụ `https://*-<tên-team>.vercel.app/**`.
4. Bấm **Save**.

> Nếu thiếu URL ở đây, Supabase sẽ đưa người dùng về **Site URL** thay vì `/account`, hoặc báo lỗi chuyển hướng.

---

## 4. Bật đăng nhập email + mật khẩu

1. Mở **Authentication → Sign In / Providers**.
2. Trong phần **User Signups**:
   - **Allow new users to sign up**: **Bật**.
   - **Confirm email**: **Bật** (khuyên dùng). Người dùng mới phải bấm link trong email trước khi đăng nhập được. App đã xử lý trường hợp này bằng thông báo *"We sent a confirmation link to …"*.
3. Trong danh sách provider, **Email** phải đang **Enabled** (mặc định là bật).
4. Độ dài mật khẩu tối thiểu: app đã bắt buộc **ít nhất 8 ký tự**. Nếu muốn, đặt **Minimum password length** = `8` ở cấu hình mật khẩu của Supabase cho khớp.

### (Tuỳ chọn) Chỉnh nội dung email

Mở **Authentication → Emails → Templates**. Có thể đổi tiêu đề và nội dung của:

- **Confirm signup**: email xác nhận đăng ký.
- **Reset password**: email đặt lại mật khẩu.

Giữ nguyên biến `{{ .ConfirmationURL }}` trong nội dung, vì đó chính là link bấm vào. Muốn chào người dùng bằng tên hiển thị thì dùng `{{ .Data.display_name }}`. Ví dụ:

```html
<h2>Chào {{ .Data.display_name }}!</h2>
<p>Bấm vào link dưới đây để xác nhận email và bắt đầu luyện viết chữ Hán:</p>
<p><a href="{{ .ConfirmationURL }}">Xác nhận email</a></p>
```

---

## 5. Gửi email thật bằng SMTP riêng

Bộ gửi email có sẵn của Supabase **chỉ để thử nghiệm**:

- Chỉ gửi tới địa chỉ email của các **thành viên trong team** của project.
- Mỗi giờ chỉ gửi được rất ít email.

Vì vậy, **người dùng thật sẽ không nhận được email xác nhận** cho tới khi bạn kết nối SMTP riêng. Để thử trên máy bằng email của chính bạn (email đăng nhập Supabase) thì có thể bỏ qua bước này.

Cách kết nối, ví dụ với [Resend](https://resend.com). Brevo, SendGrid, Postmark, Amazon SES cũng làm tương tự:

1. Tạo tài khoản Resend, thêm và xác minh tên miền gửi thư (thêm các bản ghi DNS mà Resend hướng dẫn).
2. Tạo một **API key** trong Resend.
3. Trong Supabase, mở **Authentication → Emails → SMTP Settings** và bật **Enable Custom SMTP**:
   - **Sender email**: ví dụ `no-reply@<tên-miền-của-bạn>`
   - **Sender name**: `Hanzi Trainer`
   - **Host**: `smtp.resend.com`
   - **Port**: `465`
   - **Username**: `resend`
   - **Password**: API key vừa tạo
4. Bấm **Save**. Sau đó có thể nâng giới hạn gửi ở **Authentication → Rate Limits**.

---

## 6. Bật đăng nhập Google

Mục này dành cho lần phát hành có bật nút **Continue with Google**. Bỏ qua mục này khi triển khai bản hiện tại.

Việc này gồm hai phần. Ở **Google Cloud** bạn tạo một OAuth client. Ở **Supabase** bạn dán client ID và client secret vào.

### 6.1 Lấy Callback URL từ Supabase

1. Mở **Authentication → Sign In / Providers → Google**.
2. Sao chép **Callback URL (for OAuth)**. Nó có dạng:
   ```
   https://<project-ref>.supabase.co/auth/v1/callback
   ```
   Để tab này mở, vì sẽ quay lại ở bước 6.4.

### 6.2 Tạo project và màn hình đồng ý trên Google Cloud

1. Vào <https://console.cloud.google.com>, đăng nhập bằng tài khoản Google.
2. Ở thanh trên cùng, chọn project → **New Project**, đặt tên ví dụ `Hanzi Trainer`, rồi bấm **Create**. Sau đó chọn project vừa tạo.
3. Mở **APIs & Services → OAuth consent screen**. Giao diện mới gọi mục này là **Google Auth Platform**. Bấm **Get started** và điền:
   - **App name**: `Hanzi Trainer` (tên người dùng sẽ thấy khi chọn tài khoản Google).
   - **User support email**: email của bạn.
   - **Audience**: chọn **External**.
   - **Contact information**: email của bạn.
   - Đồng ý điều khoản, rồi bấm **Create**.
4. Ở mục **Branding**, thêm **Authorized domains**:
   - `supabase.co`
   - Tên miền của app nếu có, ví dụ `vercel.app` hoặc tên miền riêng.
5. Ở mục **Data Access** (Scopes), app chỉ cần ba scope cơ bản: `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`. Ba scope này không nhạy cảm nên **không cần Google duyệt**.
6. Ở mục **Audience**:
   - Khi đang thử nghiệm, trạng thái là **Testing**. Chỉ những email bạn thêm vào **Test users** mới đăng nhập được, nên hãy thêm email của bạn.
   - Khi muốn mở cho mọi người, bấm **Publish app** để chuyển sang **In production**.

### 6.3 Tạo OAuth Client ID

1. Mở **APIs & Services → Credentials** (hoặc **Google Auth Platform → Clients**), rồi bấm **Create credentials → OAuth client ID**.
2. **Application type**: **Web application**.
3. **Name**: ví dụ `Hanzi Trainer Web`.
4. **Authorized JavaScript origins** (khuyên thêm):
   - `http://localhost:5173`
   - `https://<tên-miền-của-bạn>`
5. **Authorized redirect URIs**: dán **Callback URL** đã sao chép ở bước 6.1, tức `https://<project-ref>.supabase.co/auth/v1/callback`.
   > Đây là URL của **Supabase**, không phải URL của app. Google gửi người dùng về Supabase trước, rồi Supabase mới chuyển tiếp về `/account` của app.
6. Bấm **Create**. Sao chép **Client ID** và **Client secret**.

### 6.4 Dán vào Supabase

1. Quay lại tab **Authentication → Sign In / Providers → Google** trên Supabase.
2. Bật **Enable Sign in with Google**.
3. Dán **Client ID** vào ô **Client IDs** và **Client secret** vào ô **Client Secret (for OAuth)**.
4. Để trống **Skip nonce checks**, giữ mặc định.
5. Bấm **Save**.

App gọi Google với `prompt=select_account`, nên lần nào người dùng cũng được chọn tài khoản Google. Điều này tiện khi máy có nhiều tài khoản.

> Tên hiển thị của người dùng Google: app lấy theo thứ tự `display_name` → `full_name` → `name`. Tài khoản Google không có `display_name`, nên app dùng tên trong hồ sơ Google. Người dùng có thể đổi tên ở trang **Account → Display name**.

---

## 7. Kết nối app với Supabase (biến môi trường)

### 7.1 Lấy URL và key

Trong Supabase, bấm nút **Connect** ở đầu trang, hoặc mở **Project Settings → API Keys** và **Data API**:

- **Project URL**: dạng `https://<project-ref>.supabase.co`
- **Key công khai**: dùng **Publishable key** (bắt đầu bằng `sb_publishable_…`). Nếu project chỉ có key kiểu cũ thì dùng **anon public key** (một chuỗi JWT dài bắt đầu bằng `eyJ…`). Loại nào cũng được.

> **Không bao giờ** dùng **secret key** (`sb_secret_…`) hay **service_role key** trong app. Hai key này bỏ qua RLS, ai có chúng cũng đọc được dữ liệu của mọi người dùng.

### 7.2 Chạy trên máy

1. Ở thư mục gốc dự án, tạo file **`.env.local`** cạnh `.env.example`:

   ```bash
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<publishable-key-hoặc-anon-key>
   ```

   File `.env.local` đã có trong `.gitignore`, nên sẽ không bị commit lên git.

2. **Khởi động lại** dev server, vì Vite chỉ đọc biến môi trường lúc khởi động:

   ```powershell
   npm run dev
   ```

3. Mở <http://localhost:5173>. Trên thanh menu sẽ xuất hiện mục **Log in** có icon người. Khi không có hai biến trên, mục này bị ẩn và trang `/account` chỉ báo "Accounts aren't set up".

---

## 8. Kiểm tra toàn bộ luồng

Làm lần lượt và đánh dấu từng mục:

**Đăng ký bằng email**

- [ ] Vào `/account`, chọn tab **Sign up**, rồi điền **Display name**, **Email**, **Password** (ít nhất 8 ký tự) và bấm **Create account**.
- [ ] App báo *"Almost done. We sent a confirmation link to …"*.
- [ ] Mở email và bấm link. Bạn được đưa về `http://localhost:5173/account` ở trạng thái **đã đăng nhập**.
- [ ] Trang Account hiện **Logged in as \<tên hiển thị\> · \<email\>** và trạng thái **All progress synced**.

**Tên hiển thị đã được lưu**

Trong Supabase, mở **Authentication → Users**. Cột **Display name** phải hiện đúng tên. Hoặc chạy câu SQL sau:

```sql
select email,
       raw_user_meta_data ->> 'display_name' as display_name,
       raw_user_meta_data ->> 'full_name'    as google_name,
       created_at
from auth.users
order by created_at desc;
```

**Đồng bộ tiến độ**

- [ ] Học vài từ trong một bài.
- [ ] Mở **Table Editor → cards**: có các dòng mới với `user_id` của bạn. Bảng `lesson_words` và `daily_activity` cũng có dữ liệu.
- [ ] Mở app trong **một trình duyệt khác** (hoặc cửa sổ ẩn danh) và đăng nhập cùng tài khoản. Tiến độ phải hiện ra giống hệt.

**Đăng xuất, đăng nhập lại, quên mật khẩu**

- [ ] Bấm **Log out**: app quay về tiến độ khách trên trình duyệt.
- [ ] Đăng nhập bằng tài khoản khác: app chỉ hiện tiến độ của tài khoản đó.
- [ ] Đăng nhập lại tài khoản ban đầu: app mở lại bản tiến độ đã lưu và đồng bộ các thay đổi còn chờ.
- [ ] Bấm **Forgot your password?**, nhập email, mở link trong email. App hiện **Choose a new password**. Lưu mật khẩu mới rồi đăng nhập bằng mật khẩu đó.

**Đăng nhập Google (chỉ kiểm thử khi phát hành nút Google)**

- [ ] Đăng xuất, rồi bấm **Continue with Google** và chọn tài khoản. Bạn được đưa về `/account` ở trạng thái đã đăng nhập, với tên lấy từ Google.
- [ ] Trong **Authentication → Users**, dòng của người dùng này có provider là **google**.

**RLS hoạt động**

Mở SQL Editor và chạy đoạn sau. Nó đóng vai một khách chưa đăng nhập (`anon`), rồi trả lại vai trò cũ:

```sql
set role anon;
select count(*) from public.cards;  -- phải trả về 0 dù bảng đã có dữ liệu
reset role;
```

Còn với tư cách quản trị (bình thường trong SQL Editor), `select count(*) from public.cards;` vẫn đếm được mọi dòng.

---

## 9. Đưa lên môi trường thật (Vercel)

1. Trên Vercel, mở project rồi vào **Settings → Environment Variables**. Thêm hai biến cho môi trường **Production** (và **Preview** nếu muốn):
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_ANON_KEY` = publishable key (hoặc anon key)
2. **Deploy lại** (Deployments → menu ⋯ → **Redeploy**). Vite gắn biến môi trường vào code **lúc build**, nên thêm biến mà không build lại thì app không nhận.
3. Quay lại Supabase:
   - **Authentication → URL Configuration**: đổi **Site URL** thành tên miền thật, và thêm `https://<tên-miền>/account` vào **Redirect URLs**.
4. Quay lại Google Cloud:
   - **Authorized JavaScript origins**: thêm `https://<tên-miền>`.
   - **OAuth consent screen → Authorized domains**: thêm tên miền của bạn.
   - **Publish app** nếu muốn ai cũng đăng nhập Google được.
5. Kết nối SMTP riêng ([mục 5](#5-gửi-email-thật-bằng-smtp-riêng)) trước khi mời người dùng thật.

Netlify hoặc Cloudflare Pages làm tương tự: thêm hai biến trong phần cài đặt Environment variables, rồi build lại.

---

## 10. Xử lý sự cố

| Hiện tượng | Nguyên nhân thường gặp | Cách sửa |
|---|---|---|
| Không thấy mục **Log in** trên menu | App không đọc được `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` | Kiểm tra file `.env.local` nằm ở thư mục gốc, tên biến viết đúng, rồi **khởi động lại** `npm run dev`. Trên Vercel thì **Redeploy**. |
| *"Wrong email or password."* | Sai mật khẩu, hoặc tài khoản được tạo bằng Google nên chưa có mật khẩu | Dùng **Forgot your password?** để đặt mật khẩu, hoặc đăng nhập bằng Google. |
| *"Confirm your email first…"* | Chưa bấm link xác nhận | Mở email (kiểm tra cả thư rác). Nếu không có email nào, xem dòng tiếp theo. |
| Không nhận được email | Bộ gửi mặc định chỉ gửi cho thành viên team, và có giới hạn mỗi giờ | Kết nối SMTP riêng ([mục 5](#5-gửi-email-thật-bằng-smtp-riêng)). Lượt gửi đã thất bại xem ở **Logs → Auth**. |
| *"Too many attempts…"* | Chạm giới hạn của Supabase | Đợi vài phút, hoặc nâng giới hạn ở **Authentication → Rate Limits** (cần SMTP riêng). |
| Bấm link trong email nhưng về trang chủ, không về `/account` | URL `/account` chưa có trong **Redirect URLs** | Thêm URL theo [mục 3](#3-cấu-hình-url-chuyển-hướng). |
| *"Google sign-in isn't turned on for this site yet."* | Provider Google chưa bật trong Supabase | Làm lại [mục 6.4](#64-dán-vào-supabase). |
| Google báo **Error 400: redirect_uri_mismatch** | Redirect URI trên Google Cloud không khớp Callback URL của Supabase | Dán chính xác `https://<project-ref>.supabase.co/auth/v1/callback`, không thừa dấu `/` ở cuối. |
| Google báo **Access blocked: app has not completed verification** hoặc **403 access_denied** | App còn ở chế độ **Testing** và email chưa có trong Test users | Thêm email vào **Test users**, hoặc **Publish app**. |
| *"Google sign-in was cancelled."* | Người dùng bấm huỷ ở màn hình Google | Bấm lại **Continue with Google**. |
| *"Sync failed. We'll retry automatically."* | Thiếu bảng, thiếu RLS policy hoặc quyền, hoặc project đang bị tạm dừng | Chạy lại toàn bộ SQL ở [mục 2](#2-tạo-bảng-dữ-liệu-và-bảo-mật-sql). Nếu project bị tạm dừng, bấm **Restore** trên dashboard. Chi tiết lỗi xem ở **Logs → API**. |
| *"Couldn't reach the server…"* | Mất mạng, hoặc sai Project URL | Kiểm tra kết nối và giá trị `VITE_SUPABASE_URL`. |

---

## 11. Lưu ý bảo mật

- **Publishable/anon key được thiết kế để công khai.** Thứ bảo vệ dữ liệu là RLS ở [mục 2](#2-tạo-bảng-dữ-liệu-và-bảo-mật-sql). Đừng bao giờ tắt RLS trên các bảng này.
- **Không đưa secret key hay service_role key vào app, `.env.local` hay git.**
- Không commit file `.env.local`. Nó đã có trong `.gitignore`.
- Trình duyệt lưu riêng tiến độ khách và tiến độ của từng tài khoản. Bản tiến độ của một tài khoản được mở lại khi đăng nhập đúng tài khoản đó.
- Xoá một người dùng ở **Authentication → Users** sẽ xoá luôn toàn bộ dữ liệu học của họ (`on delete cascade`).
