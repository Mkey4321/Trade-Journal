/* Trade OS – Supabase-Verbindung.
   Trag hier die zwei Werte aus deinem Supabase-Projekt ein
   (Project Settings → API / Data API):
     url  = "Project URL"            z.B. https://abcdefgh.supabase.co
     key  = "anon public" Key        (oder "Publishable key", beginnt mit sb_publishable_)
   Der anon/publishable Key darf öffentlich sein: deine Daten schützt die
   Row Level Security aus setup.sql, nicht dieser Key.
   NIEMALS den "service_role" / "secret" Key hier eintragen. */
window.TRADEOS_SUPABASE = {
  url: 'https://ngghvfnwmmmdydcykers.supabase.co',
  key: 'sb_publishable_dCwuoylosX7VBNUHaB0Xdg_fiMgGYvz'
};
