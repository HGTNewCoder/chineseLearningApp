-- New Supabase projects require explicit Data API grants in addition to RLS.
grant select, insert, update, delete
  on public.profiles, public.cards, public.lesson_words, public.daily_activity, public.decks
  to authenticated;
