
namespace StudentPortal.API.Models
{
    public class Student
    {
        public int StudentId { get; set; }

        public string FullName { get; set; }

        public string Email { get; set; }

        public string Phone { get; set; }

        public string Gender { get; set; }

        public string Course { get; set; }

        public string Address { get; set; }
    }
    namespace StudentPortal.API.Models
    {
        public class Student
        {
            public int StudentId { get; set; }

            public string FullName { get; set; } = string.Empty;

            public string Email { get; set; } = string.Empty;

            public string Phone { get; set; } = string.Empty;

            public string Gender { get; set; } = string.Empty;

            public string Course { get; set; } = string.Empty;

            public string Address { get; set; } = string.Empty;
        }
    }

}
