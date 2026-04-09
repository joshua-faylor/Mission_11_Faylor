using BookstoreApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BookstoreApi.Data;

public class BookstoreContext(DbContextOptions<BookstoreContext> options) : DbContext(options)
{
    public DbSet<Book> Books => Set<Book>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Book>(entity =>
        {
            entity.ToTable("Books");

            entity.HasKey(book => book.BookId);

            entity.Property(book => book.BookId).HasColumnName("BookId");
            entity.Property(book => book.Title).HasColumnName("Title").IsRequired();
            entity.Property(book => book.Author).HasColumnName("Author").IsRequired();
            entity.Property(book => book.Publisher).HasColumnName("Publisher").IsRequired();
            entity.Property(book => book.ISBN).HasColumnName("ISBN").IsRequired();
            entity.Property(book => book.Classification).HasColumnName("Classification").IsRequired();
            entity.Property(book => book.Category).HasColumnName("Category").IsRequired();
            entity.Property(book => book.PageCount).HasColumnName("PageCount");
            entity.Property(book => book.Price).HasColumnName("Price");
        });
    }
}
