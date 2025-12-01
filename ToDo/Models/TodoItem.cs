namespace MiniTodoApp.Models
{
    public class TodoItem
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Status { get; set; } = "todo";
        public DateTime DueDate { get; set; } 
        public string DueDateString => DueDate.ToString("yyyy-MM-dd");
    }
}