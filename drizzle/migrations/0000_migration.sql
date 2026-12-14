CREATE TABLE public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  display_name text,
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  genre text,
  year int,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.loans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  borrowed_at date NOT NULL DEFAULT current_date,
  due_date date NOT NULL,
  notes text,
  returned_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX loans_user_idx ON public.loans (user_id, created_at desc);
CREATE INDEX loans_book_idx ON public.loans (book_id);
GRANT SELECT, INSERT, UPDATE ON public.profiles, public.books, public.loans TO authenticated;
GRANT ALL ON public.profiles, public.books, public.loans TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Update own profile" ON public.profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Members read books" ON public.books FOR SELECT TO authenticated USING (true);
CREATE POLICY "Members add books" ON public.books FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Members read loans" ON public.loans FOR SELECT TO authenticated USING (true);
CREATE POLICY "Borrow for self" ON public.loans FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Return own loans" ON public.loans FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
INSERT INTO public.books (title, author, genre, year) VALUES
('Enigma Otiliei','George Călinescu','Roman',1938),
('Ion','Liviu Rebreanu','Roman',1920),
('Maitreyi','Mircea Eliade','Roman',1933),
('Moromeții','Marin Preda','Roman',1955),
('Amintiri din copilărie','Ion Creangă','Memorialistică',1892),
('Baltagul','Mihail Sadoveanu','Roman',1930),
('Poezii','Mihai Eminescu','Poezie',1883),
('Ultima noapte de dragoste, întâia noapte de război','Camil Petrescu','Roman',1930);