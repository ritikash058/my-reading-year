import supabase from '../lib/connection'

export const createBook = async (book: any) => {
    
    const { data, error } = await supabase
        .from('books_record')
        .insert(book)
    return { data, error }
}

export const getBooksByYear = async (year: number) => {
    const { data, error } = await supabase
        .from('books_record')
        .select('*')
        .eq('year', year)
    return { data, error }
}

export const getBookById = async (id: number) => {
    const { data, error } = await supabase
        .from('books_record')
        .select('*')
        .eq('id', id)
    return { data, error }
}

export const updateBooksById = async (id: string, book: any) => {
    const { data, error } = await supabase
        .from('books_record')
        .update(book)
        .eq('id', id)
    return { data, error }
}

export const deleteBookById = async (id: string) => {
    const { data, error } = await supabase
        .from('books_record')
        .delete()
        .eq('id', id)
    return { data, error }
}