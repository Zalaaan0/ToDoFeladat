const uri = 'api/TodoItems';
let todos = [];
let editingId = null;

function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    const newDateInput = document.getElementById('new-due-date');
    if (newDateInput) newDateInput.min = today;

    if (editingId) {
        const editInput = document.getElementById(`date-${editingId}`);
        if (editInput) editInput.min = today;
    }
}

function getItems() {
    fetch(uri)
        .then(response => response.json())
        .then(data => {
            todos = data;
            _displayItems(data);
        })
        .catch(error => console.error('Hiba a feladatok betöltésekor:', error));
}

function addItem(e) {
    e.preventDefault();
    const titleElement = document.getElementById('new-title');
    const dateElement = document.getElementById('new-due-date');

    const item = {
        title: titleElement.value.trim(),
        dueDate: dateElement.value,
        status: 'todo'
    };

    fetch(uri, {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(item)
    })
        .then(response => {
            if (!response.ok) throw new Error('Hiba a hozzáadáskor. Státuszkód: ' + response.status);
            return response.json();
        })
        .then(() => {
            getItems();
            titleElement.value = '';
            dateElement.value = '';
        })
        .catch(error => alert('Hiba történt a feladat hozzáadása közben. Ellenőrizd a konzolt (F12).'));
}

function deleteItem(id) {
    if (!confirm("Biztosan törölni szeretnéd?")) return;
    fetch(`${uri}/${id}`, {
        method: 'DELETE'
    })
        .then(() => getItems())
        .catch(error => console.error('Hiba a törléskor:', error));
}

function toggleStatus(id, currentStatus) {
    const itemToUpdate = todos.find(item => item.id === id);
    itemToUpdate.status = currentStatus === 'todo' ? 'done' : 'todo';
    itemToUpdate.dueDate = itemToUpdate.dueDateString;

    fetch(`${uri}/${id}`, {
        method: 'PUT',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(itemToUpdate)
    })
        .then(response => { if (response.ok) getItems(); });
}

function saveEdit(id) {
    const titleInput = document.getElementById(`title-${id}`);
    const dateInput = document.getElementById(`date-${id}`);

    const itemToSave = todos.find(item => item.id === id);
    itemToSave.title = titleInput.value.trim();
    itemToSave.dueDate = dateInput.value;

    fetch(`${uri}/${id}`, {
        method: 'PUT',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(itemToSave)
    })
        .then(response => {
            if (response.ok) {
                editingId = null;
                getItems();
            }
        });
}
function editItem(id) {
    editingId = id;
    getItems();
}
function _displayItems(data) {
    const tBody = document.getElementById('task-table-body');
    tBody.innerHTML = '';

    data.forEach(item => {
        const isEditing = editingId === item.id;
        const isDone = item.status === 'done';

        let row = tBody.insertRow();

        let cellStatus = row.insertCell(0);
        cellStatus.innerHTML = `<input type="checkbox" ${isDone ? 'checked' : ''} onclick="toggleStatus(${item.id}, '${item.status}')">`;

        let cellTitle = row.insertCell(1);
        if (isEditing) {
            cellTitle.innerHTML = `<input type="text" id="title-${item.id}" value="${item.title}" style="width: 95%;" required>`;
        } else {
            cellTitle.innerHTML = item.title;
        }

        let cellDueDate = row.insertCell(2);
        const formattedDate = item.dueDateString;
        if (isEditing) {
            cellDueDate.innerHTML = `<input type="date" id="date-${item.id}" value="${formattedDate}" onfocus="setMinDate()" required>`;
        } else {
            cellDueDate.innerHTML = formattedDate;
        }

        let cellActions = row.insertCell(3);
        if (isEditing) {
            cellActions.innerHTML = `<button onclick="saveEdit(${item.id})">Mentés</button>`;
        } else {
            cellActions.innerHTML = `
                <button onclick="editItem(${item.id})">Módosít</button>
                <button onclick="deleteItem(${item.id})">Töröl</button>
            `;
        }
    });
    setMinDate();
}
function init() {
    const form = document.getElementById('new-task-form');
    if (form) {
        form.addEventListener('submit', addItem);
    }
    getItems();
}

init();