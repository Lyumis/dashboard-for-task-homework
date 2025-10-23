// js/CalendarWidget.js
import UIComponent from './UIComponent.js';
import { DragDropMixin } from './DragDropMixin.js';

/**
 * Виджет календаря с задачами с поддержкой перетаскивания
 */
class CalendarWidget extends DragDropMixin(UIComponent) {
    constructor(title = 'Календарь задач', id = 'calendar-widget') {
        super(title, id);
        this._tasks = [];
        this._selectedDate = new Date();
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
        console.log('CalendarWidget инициализирован');
    }

    createElement() {
        const widget = document.createElement('div');
        widget.className = 'widget calendar-widget';
        widget.id = this.id;

        // Заголовок с иконкой перетаскивания и кнопкой удаления
        const titleElement = document.createElement('div');
        titleElement.className = 'widget-header';
        titleElement.innerHTML = `
            <span class="drag-handle">⠿</span>
            <h2 class="widget-title">${this.title}</h2>
            <div class="widget-controls">
                <button class="icon-btn today-btn" title="Сегодня">📅</button>
                <button class="delete-widget-btn" title="Удалить виджет"></button>
            </div>
        `;
        widget.appendChild(titleElement);

        // Контейнер для календаря
        this._calendarContainer = document.createElement('div');
        this._calendarContainer.className = 'calendar-container';
        widget.appendChild(this._calendarContainer);

        // Поле ввода и кнопка добавления задачи
        const inputGroup = document.createElement('div');
        inputGroup.className = 'calendar-input-group';
        
        this._taskInput = document.createElement('input');
        this._taskInput.type = 'text';
        this._taskInput.placeholder = 'Добавить задачу на выбранную дату...';
        this._taskInput.className = 'calendar-task-input';

        const addButton = document.createElement('button');
        addButton.textContent = 'Добавить';
        addButton.className = 'calendar-add-btn';
        addButton.addEventListener('click', () => this._addTask());

        this._taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this._addTask();
        });

        inputGroup.appendChild(this._taskInput);
        inputGroup.appendChild(addButton);
        widget.appendChild(inputGroup);

        // Список задач для выбранной даты
        this._taskList = document.createElement('div');
        this._taskList.className = 'calendar-task-list';
        this._taskList.innerHTML = '<p class="no-tasks">Выберите дату для просмотра задач</p>';
        widget.appendChild(this._taskList);

        // Обработчики
        titleElement.querySelector('.today-btn').addEventListener('click', () => {
            this._goToToday();
        });

        titleElement.querySelector('.delete-widget-btn').addEventListener('click', () => {
            this._deleteWidget();
        });

        // Инициализируем календарь
        this._renderCalendar();
        this._updateTaskList();

        return widget;
    }

    _deleteWidget() {
        if (confirm('Удалить этот виджет?')) {
            const deleteEvent = new CustomEvent('widgetDelete', {
                detail: { widgetId: this.id },
                bubbles: true
            });
            this.element.dispatchEvent(deleteEvent);
        }
    }

    _renderCalendar() {
        this._calendarContainer.innerHTML = '';
        
        // Создаем заголовок календаря с навигацией
        const calendarHeader = document.createElement('div');
        calendarHeader.className = 'calendar-header';
        
        const prevButton = document.createElement('button');
        prevButton.textContent = '‹';
        prevButton.className = 'calendar-nav-btn';
        prevButton.addEventListener('click', () => this._changeMonth(-1));
        
        const nextButton = document.createElement('button');
        nextButton.textContent = '›';
        nextButton.className = 'calendar-nav-btn';
        nextButton.addEventListener('click', () => this._changeMonth(1));
        
        const monthYear = document.createElement('div');
        monthYear.className = 'calendar-month-year';
        monthYear.textContent = this._getMonthYearString();
        
        calendarHeader.appendChild(prevButton);
        calendarHeader.appendChild(monthYear);
        calendarHeader.appendChild(nextButton);
        this._calendarContainer.appendChild(calendarHeader);

        // Создаем дни недели
        const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        const weekdaysRow = document.createElement('div');
        weekdaysRow.className = 'calendar-weekdays';
        
        weekdays.forEach(day => {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-weekday';
            dayElement.textContent = day;
            weekdaysRow.appendChild(dayElement);
        });
        
        this._calendarContainer.appendChild(weekdaysRow);

        // Создаем сетку дней
        const daysGrid = document.createElement('div');
        daysGrid.className = 'calendar-days';
        
        const firstDay = new Date(this._selectedDate.getFullYear(), this._selectedDate.getMonth(), 1);
        const lastDay = new Date(this._selectedDate.getFullYear(), this._selectedDate.getMonth() + 1, 0);
        const startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Корректировка для Пн-Вс
        
        // Пустые ячейки для дней предыдущего месяца
        for (let i = 0; i < startDay; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day empty';
            daysGrid.appendChild(emptyDay);
        }

        // Дни текущего месяца
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = day;
            
            const date = new Date(this._selectedDate.getFullYear(), this._selectedDate.getMonth(), day);
            
            // Проверяем, есть ли задачи на эту дату
            const hasTasks = this._getTasksForDate(date).length > 0;
            if (hasTasks) {
                dayElement.classList.add('has-tasks');
            }
            
            // Выделяем выбранную дату
            if (this._isSameDate(date, this._selectedDate)) {
                dayElement.classList.add('selected');
            }
            
            // Выделяем сегодняшнюю дату
            if (this._isSameDate(date, new Date())) {
                dayElement.classList.add('today');
            }
            
            dayElement.addEventListener('click', () => this._selectDate(date));
            
            daysGrid.appendChild(dayElement);
        }
        
        this._calendarContainer.appendChild(daysGrid);
    }

    _getMonthYearString() {
        const months = [
            'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
            'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
        ];
        return `${months[this._selectedDate.getMonth()]} ${this._selectedDate.getFullYear()}`;
    }

    _changeMonth(delta) {
        this._selectedDate = new Date(
            this._selectedDate.getFullYear(),
            this._selectedDate.getMonth() + delta,
            1
        );
        this._renderCalendar();
    }

    _goToToday() {
        this._selectedDate = new Date();
        this._renderCalendar();
        this._updateTaskList();
    }

    _selectDate(date) {
        this._selectedDate = date;
        this._renderCalendar();
        this._updateTaskList();
    }

    _isSameDate(date1, date2) {
        return date1.getDate() === date2.getDate() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getFullYear() === date2.getFullYear();
    }

    _addTask() {
        const taskText = this._taskInput.value.trim();
        if (taskText && this._selectedDate) {
            const task = {
                id: Date.now() + Math.random(),
                text: taskText,
                date: new Date(this._selectedDate),
                completed: false,
                createdAt: new Date()
            };
            
            this._tasks.push(task);
            this._taskInput.value = '';
            this._renderCalendar(); // Обновляем календарь для отображения маркера задач
            this._updateTaskList();
        }
    }

    _removeTask(taskId) {
        this._tasks = this._tasks.filter(task => task.id !== taskId);
        this._renderCalendar();
        this._updateTaskList();
    }

    _toggleTask(taskId) {
        const task = this._tasks.find(task => task.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this._updateTaskList();
        }
    }

    _getTasksForDate(date) {
        return this._tasks.filter(task => this._isSameDate(task.date, date));
    }

    _updateTaskList() {
        const tasks = this._getTasksForDate(this._selectedDate);
        
        if (tasks.length === 0) {
            this._taskList.innerHTML = '<p class="no-tasks">Нет задач на выбранную дату</p>';
            return;
        }

        this._taskList.innerHTML = '';
        
        tasks.forEach(task => {
            const taskElement = document.createElement('div');
            taskElement.className = `calendar-task-item ${task.completed ? 'completed' : ''}`;
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = task.completed;
            checkbox.className = 'calendar-task-checkbox';
            checkbox.addEventListener('change', () => this._toggleTask(task.id));
            
            const taskText = document.createElement('span');
            taskText.className = 'calendar-task-text';
            taskText.textContent = task.text;
            
            const removeButton = document.createElement('button');
            removeButton.textContent = '🗑️';
            removeButton.className = 'calendar-remove-btn';
            removeButton.title = 'Удалить задачу';
            removeButton.addEventListener('click', () => this._removeTask(task.id));
            
            taskElement.appendChild(checkbox);
            taskElement.appendChild(taskText);
            taskElement.appendChild(removeButton);
            this._taskList.appendChild(taskElement);
        });
    }

    /**
     * Возвращает количество задач на определенную дату
     * @param {Date} date - Дата для проверки
     * @returns {number}
     */
    getTaskCountForDate(date) {
        return this._getTasksForDate(date).length;
    }

    /**
     * Возвращает все задачи
     * @returns {Array}
     */
    getAllTasks() {
        return [...this._tasks];
    }

    /**
     * Очищает все задачи на определенную дату
     * @param {Date} date - Дата для очистки
     */
    clearTasksForDate(date) {
        this._tasks = this._tasks.filter(task => !this._isSameDate(task.date, date));
        this._renderCalendar();
        this._updateTaskList();
    }
}

export { CalendarWidget };