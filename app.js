class TodoApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.editingTaskId = null;
        this.init();
    }

    init() {
        this.cacheElements();
        this.attachEventListeners();
        this.render();
    }

    cacheElements() {
        this.taskForm = document.getElementById('task-form');
        this.taskInput = document.getElementById('task-input');
        this.categorySelect = document.getElementById('category-select');
        this.submitBtn = document.getElementById('submit-btn');
        this.submitText = document.getElementById('submit-text');
        this.categories = ['Home', 'Work', 'Personal'];
    }

    attachEventListeners() {
        this.taskForm.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    handleSubmit(e) {
        e.preventDefault();
        const taskText = this.taskInput.value.trim();
        const category = this.categorySelect.value;

        if (!taskText) return;

        if (this.editingTaskId) {
            this.updateTask(this.editingTaskId, taskText);
            this.editingTaskId = null;
            this.submitText.textContent = 'Add Task';
        } else {
            this.createTask(taskText, category);
        }

        this.taskInput.value = '';
        this.taskInput.focus();
    }

    createTask(text, category) {
        const task = {
            id: Date.now().toString(),
            text,
            category,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.render();
    }

    updateTask(id, newText) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.text = newText;
            this.saveTasks();
            this.render();
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.render();
    }

    toggleTaskComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    startEdit(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        const taskItem = document.querySelector(`[data-task-id="${id}"]`);
        if (!taskItem) return;

        taskItem.classList.add('editing');
        const editInput = taskItem.querySelector('.task-edit-input');
        editInput.value = task.text;
        editInput.focus();
        editInput.select();
    }

    cancelEdit(id) {
        const taskItem = document.querySelector(`[data-task-id="${id}"]`);
        if (taskItem) {
            taskItem.classList.remove('editing');
        }
    }

    saveEdit(id) {
        const taskItem = document.querySelector(`[data-task-id="${id}"]`);
        if (!taskItem) return;

        const editInput = taskItem.querySelector('.task-edit-input');
        const newText = editInput.value.trim();

        if (newText) {
            this.updateTask(id, newText);
        }
        
        taskItem.classList.remove('editing');
    }

    loadTasks() {
        try {
            const stored = localStorage.getItem('todoTasks');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading tasks:', error);
            return [];
        }
    }

    saveTasks() {
        try {
            localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.error('Error saving tasks:', error);
        }
    }

    getTasksByCategory(category) {
        return this.tasks.filter(task => task.category === category);
    }

    render() {
        this.categories.forEach(category => {
            this.renderCategory(category);
        });
    }

    renderCategory(category) {
        const taskList = document.getElementById(`tasks-${category}`);
        const taskCount = document.getElementById(`count-${category}`);
        const tasks = this.getTasksByCategory(category);

        taskCount.textContent = tasks.length;

        if (tasks.length === 0) {
            taskList.innerHTML = '<li class="empty-state">No tasks yet</li>';
            return;
        }

        taskList.innerHTML = tasks
            .map(task => this.createTaskHTML(task))
            .join('');

        this.attachTaskEventListeners(taskList);
    }

    createTaskHTML(task) {
        return `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    aria-label="Mark task as ${task.completed ? 'incomplete' : 'complete'}"
                >
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                <input 
                    type="text" 
                    class="task-edit-input" 
                    value="${this.escapeHtml(task.text)}"
                    aria-label="Edit task"
                >
                <div class="task-actions">
                    <button class="btn-icon btn-edit" aria-label="Edit task">✏️</button>
                    <button class="btn-icon btn-delete" aria-label="Delete task">🗑️</button>
                </div>
                <div class="task-actions editing-actions" style="display: none;">
                    <button class="btn-save" aria-label="Save changes">Save</button>
                    <button class="btn-cancel" aria-label="Cancel editing">Cancel</button>
                </div>
            </li>
        `;
    }

    attachTaskEventListeners(taskList) {
        taskList.querySelectorAll('.task-item').forEach(taskItem => {
            const taskId = taskItem.dataset.taskId;
            
            const checkbox = taskItem.querySelector('.task-checkbox');
            checkbox.addEventListener('change', () => this.toggleTaskComplete(taskId));

            const editBtn = taskItem.querySelector('.btn-edit');
            editBtn.addEventListener('click', () => {
                this.startEdit(taskId);
                const editingActions = taskItem.querySelector('.editing-actions');
                const normalActions = taskItem.querySelector('.task-actions:not(.editing-actions)');
                if (editingActions) editingActions.style.display = 'flex';
                if (normalActions) normalActions.style.display = 'none';
            });

            const deleteBtn = taskItem.querySelector('.btn-delete');
            deleteBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete this task?')) {
                    this.deleteTask(taskId);
                }
            });

            const saveBtn = taskItem.querySelector('.btn-save');
            if (saveBtn) {
                saveBtn.addEventListener('click', () => this.saveEdit(taskId));
            }

            const cancelBtn = taskItem.querySelector('.btn-cancel');
            if (cancelBtn) {
                cancelBtn.addEventListener('click', () => {
                    this.cancelEdit(taskId);
                    const editingActions = taskItem.querySelector('.editing-actions');
                    const normalActions = taskItem.querySelector('.task-actions:not(.editing-actions)');
                    if (editingActions) editingActions.style.display = 'none';
                    if (normalActions) normalActions.style.display = 'flex';
                });
            }

            const editInput = taskItem.querySelector('.task-edit-input');
            if (editInput) {
                editInput.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        this.saveEdit(taskId);
                    } else if (e.key === 'Escape') {
                        this.cancelEdit(taskId);
                        const editingActions = taskItem.querySelector('.editing-actions');
                        const normalActions = taskItem.querySelector('.task-actions:not(.editing-actions)');
                        if (editingActions) editingActions.style.display = 'none';
                        if (normalActions) normalActions.style.display = 'flex';
                    }
                });
            }
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
