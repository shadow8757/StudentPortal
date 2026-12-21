
using Microsoft.EntityFrameworkCore;
using StudentPortal.API.Models;

namespace StudentPortal.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Student> Students { get; set; } = null!;

        public DbSet<Admin> Admins { get; set; } = null!;
    }
}
