# 📝 NotesAI - Modern Note Taking App

Supabase ve Next.js ile geliştirilmiş modern, güvenli not alma uygulaması.

## ✨ Özellikler

- 🔐 **Güvenli Authentication** - Supabase Auth ile email/sosyal login
- 📝 **Real-time CRUD** - Anında not ekleme, düzenleme, silme
- 🔍 **Akıllı Arama** - Text highlighting ile gelişmiş arama
- 🎨 **Modern UI** - Tailwind CSS ile responsive tasarım
- 🛡️ **XSS Koruması** - Güvenli HTML rendering
- 📱 **Mobile First** - Tüm cihazlarda mükemmel deneyim

## 🚀 Hızlı Başlangıç

### Ön Gereksinimler
- Node.js 18+
- Supabase hesabı

### Kurulum

1. **Repository'yi klonlayın:**
```bash
git clone https://github.com/yourusername/note-taking-app.git
cd note-taking-app
```

2. **Dependencies yükleyin:**
```bash
npm install
```

3. **Environment variables ayarlayın:**
```bash
cp .env.example .env.local
```

4. **Supabase ayarları:**
   - [Supabase Dashboard](https://supabase.com)'da yeni proje oluşturun
   - SQL Editor'da aşağıdaki tabloyu oluşturun:

```sql
-- Notes tablosu
create table notes (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  content text not null,
  user_id uuid references auth.users not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS aktifleştir
alter table notes enable row level security;

-- Policies
create policy "Users can view own notes" on notes for select using (auth.uid() = user_id);
create policy "Users can insert own notes" on notes for insert with check (auth.uid() = user_id);
create policy "Users can update own notes" on notes for update using (auth.uid() = user_id);
create policy "Users can delete own notes" on notes for delete using (auth.uid() = user_id);
```

5. **Uygulamayı çalıştırın:**
```bash
npm run dev
```

## 🔧 Environment Variables

`.env.local` dosyasını oluşturun:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## 🛠️ Teknoloji Stack

- **Frontend:** Next.js 14, React 18, TypeScript
- **Backend:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Styling:** Tailwind CSS
- **Deployment:** Vercel Ready

## 📁 Proje Yapısı

```
note-taking-app/
├── app/
│   ├── login/
│   │   └── page.tsx         # Login sayfası
│   ├── globals.css          # Global stiller
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Ana sayfa
├── lib/
│   └── supabase.ts          # Supabase client
├── .env.example             # Environment template
├── .env.local               # Local environment (git ignore)
├── package.json
└── README.md
```

## 🚀 Deployment

### Vercel (Önerilen)

1. GitHub'a push edin
2. [Vercel Dashboard](https://vercel.com)'da "Import Project"
3. Environment variables ekleyin
4. Deploy!

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/note-taking-app)

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📄 License

Bu proje eğlence amaçlı geliştirilmiştir

## 🙏 Teşekkürler

- [Supabase](https://supabase.com) - Backend infrastructure
- [Next.js](https://nextjs.org) - React framework
- [Tailwind CSS](https://tailwindcss.com) - Styling