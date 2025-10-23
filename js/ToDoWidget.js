import UIComponent from './UIComponent.js';
import { DragDropMixin } from './DragDropMixin.js';

/**
 * Виджет списка задач с поддержкой перетаскивания
 */
class ToDoWidget extends DragDropMixin(UIComponent) {
    constructor(title = 'Мои задачи', id = 'todo-widget') {
        super(title, id);
        this._tasks = [];
        this.init();
        
        // Автоматически включаем drag&drop после создания
        setTimeout(() => {
            if (this.element) {
                this.enableDragDrop();
            } else {
                console.warn('❌ element еще не создан для:', this.id);
            }
        }, 0);
    }

    init() {
        console.log('ToDoWidget инициализирован');
    }

    createElement() {
        const widget = document.createElement('div');
        widget.className = 'widget todo-widget';
        widget.id = this.id;

        // Заголовок с иконкой перетаскивания и кнопкой удаления
        const titleElement = document.createElement('div');
        titleElement.className = 'widget-header';
        titleElement.innerHTML = `
            <span class="drag-handle">⠿</span>
            <h2 class="widget-title">${this.title}</h2>
            <div class="widget-controls">
                <button class="compact-btn clear-completed-btn" title="Очистить выполненные">Очистить ✓</button>
                <button class="compact-btn clear-all-btn" title="Очистить все">Очистить</button>
                <button class="delete-widget-btn" title="Удалить виджет"></button>
            </div>
        `;
        widget.appendChild(titleElement);

        // Статистика задач
        this._statsElement = document.createElement('div');
        this._statsElement.className = 'task-stats';
        widget.appendChild(this._statsElement);

        // Поле ввода и кнопка
        const inputGroup = document.createElement('div');
        inputGroup.className = 'input-group';

        this._taskInput = document.createElement('input');
        this._taskInput.type = 'text';
        this._taskInput.placeholder = 'Введите новую задачу...';
        this._taskInput.className = 'task-input';

        const addButton = document.createElement('button');
        addButton.textContent = 'Добавить';
        addButton.className = 'add-btn';
        addButton.addEventListener('click', () => this._addTask());

        this._taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this._addTask();
        });

        inputGroup.appendChild(this._taskInput);
        inputGroup.appendChild(addButton);
        widget.appendChild(inputGroup);

        // Список задач
        this._taskList = document.createElement('ul');
        this._taskList.className = 'task-list';
        widget.appendChild(this._taskList);

        // Обработчики кнопок управления
        titleElement.querySelector('.clear-completed-btn').addEventListener('click', () => {
            this.clearCompleted();
        });

        titleElement.querySelector('.clear-all-btn').addEventListener('click', () => {
            if (this._tasks.length > 0 && confirm('Удалить все задачи?')) {
                this.clearAll();
            }
        });

        // Обработчик кнопки удаления виджета
        titleElement.querySelector('.delete-widget-btn').addEventListener('click', () => {
            this._deleteWidget();
        });

        this._updateStats();

        return widget;
    }

    _deleteWidget() {
        if (confirm('Удалить этот виджет?')) {
            // Создаем событие для удаления виджета из Dashboard
            const deleteEvent = new CustomEvent('widgetDelete', {
                detail: { widgetId: this.id },
                bubbles: true
            });
            this.element.dispatchEvent(deleteEvent);
        }
    }

    _addTask() {
        const taskText = this._taskInput.value.trim();
        if (taskText) {
            this._tasks.push({
                text: taskText,
                completed: false,
                createdAt: new Date(),
                id: Date.now() + Math.random()
            });
            this._renderTasks();
            this._taskInput.value = '';
            this._taskInput.focus();
        }
    }

    _removeTask(index) {
        this._tasks.splice(index, 1);
        this._renderTasks();
    }

    _toggleTask(index) {
        this._tasks[index].completed = !this._tasks[index].completed;
        this._renderTasks();
    }

    _renderTasks() {
        this._taskList.innerHTML = '';
        this._tasks.forEach((task, index) => {
            const taskItem = document.createElement('li');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = task.completed;
            checkbox.className = 'task-checkbox';
            checkbox.addEventListener('change', () => this._toggleTask(index));

            const taskText = document.createElement('span');
            taskText.textContent = task.text;
            taskText.className = 'task-text';

            const removeButton = document.createElement('button');
            removeButton.textContent = '🗑️';
            removeButton.className = 'remove-btn';
            removeButton.title = 'Удалить задачу';
            removeButton.addEventListener('click', () => this._removeTask(index));

            taskItem.appendChild(checkbox);
            taskItem.appendChild(taskText);
            taskItem.appendChild(removeButton);
            this._taskList.appendChild(taskItem);
        });

        this._updateStats();
    }

    _updateStats() {
        const total = this._tasks.length;
        const completed = this._tasks.filter(task => task.completed).length;
        const pending = total - completed;

        this._statsElement.innerHTML = `
            <span class="stat-total">Всего: ${total}</span>
            <span class="stat-completed">Выполнено: ${completed}</span>
            <span class="stat-pending">Осталось: ${pending}</span>
        `;
    }

    getTaskCount() {
        return this._tasks.length;
    }

    getCompletedCount() {
        return this._tasks.filter(task => task.completed).length;
    }

    clearCompleted() {
        this._tasks = this._tasks.filter(task => !task.completed);
        this._renderTasks();
    }

    clearAll() {
        this._tasks = [];
        this._renderTasks();
    }
}

export { ToDoWidget };