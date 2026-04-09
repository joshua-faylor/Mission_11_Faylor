import { useEffect, useMemo, useState } from "react";
import PaginationControls from "./PaginationControls";
import { fetchBooks, type Book, type SortOrder } from "../services/bookService";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const pageSizeOptions = [5, 10, 20, 50];

export default function BooksList() {
  const [books, setBooks] = useState<Book[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooks() {
      setLoading(true);
      setErrorMessage("");

      try {
        const result = await fetchBooks(
          page,
          pageSize,
          sortOrder,
          controller.signal,
        );

        setBooks(result.items);
        setTotalPages(result.totalPages);
        setTotalCount(result.totalCount);

        if (result.totalPages > 0 && result.page > result.totalPages) {
          setPage(result.totalPages);
        }
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setErrorMessage(
            "Unable to load books. Please check that the API is running.",
          );
        }
      } finally {
        setLoading(false);
      }
    }

    void loadBooks();

    return () => {
      controller.abort();
    };
  }, [page, pageSize, sortOrder]);

  const startItem = useMemo(() => {
    if (totalCount === 0) {
      return 0;
    }

    return (page - 1) * pageSize + 1;
  }, [page, pageSize, totalCount]);

  const endItem = useMemo(() => {
    if (totalCount === 0) {
      return 0;
    }

    return Math.min(page * pageSize, totalCount);
  }, [page, pageSize, totalCount]);

  return (
    <section className="container py-4">
      <div className="row justify-content-center">
        <div className="col-12 col-xl-11">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
            <div>
              <h1 className="mb-1">Online Bookstore</h1>
              <p className="text-secondary mb-0">
                Browse books from the Bookstore.sqlite database.
              </p>
            </div>

            <div className="d-flex flex-column flex-sm-row gap-2">
              <div>
                <label
                  htmlFor="sortOrder"
                  className="form-label mb-1 small text-secondary"
                >
                  Sort by Title
                </label>
                <select
                  id="sortOrder"
                  className="form-select"
                  value={sortOrder}
                  onChange={(event) => {
                    setSortOrder(event.target.value as SortOrder);
                    setPage(1);
                  }}
                >
                  <option value="asc">A to Z</option>
                  <option value="desc">Z to A</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="pageSize"
                  className="form-label mb-1 small text-secondary"
                >
                  Results per page
                </label>
                <select
                  id="pageSize"
                  className="form-select"
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setPage(1);
                  }}
                >
                  {pageSizeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="alert alert-danger">{errorMessage}</div>
          )}

          <div className="table-responsive shadow-sm border rounded-3 bg-white">
            <table className="table table-striped table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col">Title</th>
                  <th scope="col">Author</th>
                  <th scope="col">Publisher</th>
                  <th scope="col">ISBN</th>
                  <th scope="col">Classification</th>
                  <th scope="col">Category</th>
                  <th scope="col">Pages</th>
                  <th scope="col" className="text-end">
                    Price
                  </th>
                </tr>
              </thead>
              <tbody>
                {!loading && books.length === 0 && (
                  <tr>
                    <td className="text-center py-4" colSpan={8}>
                      No books found.
                    </td>
                  </tr>
                )}

                {books.map((book) => (
                  <tr key={book.bookId}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.publisher}</td>
                    <td>{book.isbn}</td>
                    <td>{book.classification}</td>
                    <td>{book.category}</td>
                    <td>{book.pageCount}</td>
                    <td className="text-end">
                      {currencyFormatter.format(book.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {loading && (
              <div className="p-3 border-top d-flex align-items-center gap-2">
                <div
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                />
                <span>Loading books...</span>
              </div>
            )}
          </div>

          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mt-3">
            <p className="text-secondary mb-0">
              Showing {startItem} to {endItem} of {totalCount} books
            </p>
            <PaginationControls
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
