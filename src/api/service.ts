import supabase from '../lib/connection'

const requireBookConnection = () => {
  if (!supabase) throw new Error('Your book connection is not configured yet.');
  return supabase;
};


export const createBook = async (book: any) => {
    
    const { data, error } = await requireBookConnection()
        .from('books_record')
        .insert(book)
        .select()
        .single()
    return { data, error }
}

export const getAllBooks = async () => {
    const { data, error } = await supabase
        .from('books_record')
        .select('*')
        .order('year', { ascending: false })
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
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

export const deleteBooksByIds = async (ids: string[]) => {
    const { data, error } = await supabase
        .from('books_record')
        .delete()
        .in('id', ids)
    return { data, error }
}


export const searchAllBooks = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return { data: [], error: null };

    const { data, error } = await supabase
        .from('books_record')
        .select('*')
        .or(`title.ilike.%${trimmed}%,author.ilike.%${trimmed}%`)
        .order('year', { ascending: false })
        .order('created_at', { ascending: false })
        .order('id', { ascending: false });

    return { data: data || [], error };
};

