export type SortOrder = "asc" | "desc";

export interface Book {
  bookId: number;
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  classification: string;
  category: string;
  pageCount: number;
  price: number;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5057";

export async function fetchBooks(
  page: number,
  pageSize: number,
  sortOrder: SortOrder,
  signal?: AbortSignal,
): Promise<PagedResult<Book>> {
  const search = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sortOrder,
  });

  const response = await fetch(`${apiBaseUrl}/api/books?${search.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Book request failed with status ${response.status}.`);
  }

  return (await response.json()) as PagedResult<Book>;
}
