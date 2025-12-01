using Microsoft.AspNetCore.Mvc;
using MiniTodoApp.Models;

namespace MiniTodoApp.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TodoItemsController : ControllerBase
    {
        // In-memory adattárolás (int ID-val és DateTime-mal)
        private static List<TodoItem> _todoItems = new List<TodoItem>
        {
            new TodoItem { Id = 1, Title = "Bekombinálás", Status = "todo", DueDate = DateTime.Today },
        };
        private static int _nextId = 2;

        // READ (All): GET /api/TodoItems
        [HttpGet]
        public ActionResult<IEnumerable<TodoItem>> GetTodoItems()
        {
            return _todoItems.OrderBy(t => t.DueDate).ToList();
        }

        // CREATE: POST /api/TodoItems
        [HttpPost]
        public ActionResult<TodoItem> PostTodoItem(TodoItem todoItem)
        {
            // Kötelező cím és dátum ellenőrzése
            if (string.IsNullOrWhiteSpace(todoItem.Title)) return BadRequest("A cím kötelező!");
            if (todoItem.DueDate == default(DateTime)) return BadRequest("A határidő kötelező!");

            todoItem.Id = _nextId++;
            _todoItems.Add(todoItem);
            return CreatedAtAction(nameof(GetTodoItems), new { id = todoItem.Id }, todoItem);
        }

        // UPDATE: PUT /api/TodoItems/{id}
        [HttpPut("{id}")]
        public IActionResult PutTodoItem(int id, TodoItem todoItem)
        {
            if (id != todoItem.Id) return BadRequest();
            if (string.IsNullOrWhiteSpace(todoItem.Title)) return BadRequest("A cím kötelező!");
            if (todoItem.DueDate == default(DateTime)) return BadRequest("A határidő kötelező!");

            var existingItem = _todoItems.FirstOrDefault(t => t.Id == id);
            if (existingItem == null) return NotFound();

            existingItem.Title = todoItem.Title;
            existingItem.Status = todoItem.Status;
            existingItem.DueDate = todoItem.DueDate;

            return NoContent();
        }

        // DELETE: DELETE /api/TodoItems/{id}
        [HttpDelete("{id}")]
        public IActionResult DeleteTodoItem(int id)
        {
            var todoItem = _todoItems.FirstOrDefault(t => t.Id == id);
            if (todoItem == null) return NotFound();

            _todoItems.Remove(todoItem);
            return NoContent();
        }
    }
}