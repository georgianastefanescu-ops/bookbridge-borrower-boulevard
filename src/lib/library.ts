import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const booksQuery = queryOptions({
  queryKey: ["books"],
  queryFn: async () => {
    const { data, error } = await supabase.from("books").select("*").order("title");
    if (error) throw error;
    return data;
  },
});

export const readersQuery = queryOptions({
  queryKey: ["readers"],
  queryFn: async () => {
    const [p, l] = await Promise.all([
      supabase.from("profiles").select("user_id, display_name, email, created_at").order("display_name"),
      supabase.from("loans").select("user_id, returned_at, books(title)"),
    ]);
    if (p.error) throw p.error;
    if (l.error) throw l.error;
    return p.data.map((r) => {
      const mine = l.data.filter((x) => x.user_id === r.user_id);
      return { ...r, total: mine.length, active: mine.filter((x) => !x.returned_at).length, titles: mine.map((x) => x.books?.title).filter((title): title is string => !!title) };
    });
  },
});

export const readerQuery = (userId: string) =>
  queryOptions({
    queryKey: ["reader", userId],
    queryFn: async () => {
      const [p, l] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", userId).maybeSingle(),
        supabase
          .from("loans")
          .select("id, borrowed_at, due_date, notes, returned_at, books(title, author)")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
      ]);
      if (p.error) throw p.error;
      if (l.error) throw l.error;
      return { profile: p.data, loans: l.data };
    },
  });
