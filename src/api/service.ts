import supabase from '../lib/connection'

const requireBookConnection = () => {
  if (!supabase) throw new Error('Your book connection is not configured yet.');
  return supabase;
};

export const getAllBooks = async () => {
  if (!supabase) return { data: [], error: null };
  return supabase.from('books_record').select('*').order('year', { ascending: false });
};

export const createBook = async (book: any) => {
    
    const { data, error } = await requireBookConnection()
        .from('books_record')
        .insert(book)
    return { data, error }
}

export const getBooksByYear = async (year: number) => {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await requireBookConnection()
        .from('books_record')
        .select('*')
        .eq('year', year)
    return { data, error }
}

export const getBookById = async (id: number) => {
    const { data, error } = await requireBookConnection()
        .from('books_record')
        .select('*')
        .eq('id', id)
    return { data, error }
}

export const updateBooksById = async (id: string, book: any) => {
    const { data, error } = await requireBookConnection()
        .from('books_record')
        .update(book)
        .eq('id', id)
    return { data, error }
}

export const deleteBookById = async (id: string) => {
    const { data, error } = await requireBookConnection()
        .from('books_record')
        .delete()
        .eq('id', id)
    return { data, error }
}


export const searchAllBooks = async (query: string) => {
  if (!supabase) return { data: [], error: null };
  const trimmed = query.trim();
  if (!trimmed) return { data: [], error: null };

  const { data, error } = await requireBookConnection()
    .from('books_record')
    .select('*')
    .or(`title.ilike.%${trimmed}%,author.ilike.%${trimmed}%`)
    .order('year', { ascending: false });

  return { data: data || [], error };
};

