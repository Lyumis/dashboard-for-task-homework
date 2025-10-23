// Dashboard.js - ОБНОВЛЕННАЯ ВЕРСИЯ С КАЛЕНДАРЕМ
import UIComponent from './UIComponent.js';
import { CatMotivationWidget } from './CatMotivationWidget.js';
import { ToDoWidget } from './ToDoWidget.js';
import { CalendarWidget } from './CalendarWidget.js';

export default class Dashboard extends UIComponent {
    constructor(title = 'Панель виджетов', id = 'dashboard') {
        super(title, id);
        this._widgets = new Map();
        this._widgetContainer = null;
        this._dropZone = null;
        this.init();
    }

    init() {
        console.log(`Dashboard "${this.title}" инициализирован`);
    }

    createElement() {
        const dashboard = document.createElement('div');
        dashboard.className = 'dashboard';
        dashboard.id = this.id;

        if (this.title) {
            const titleElement = document.createElement('h1');
            titleElement.className = 'dashboard-title';
            titleElement.textContent = this.title;
            dashboard.appendChild(titleElement);
        }

        const controls = this._createControls();
        dashboard.appendChild(controls);

        this._widgetContainer = document.createElement('div');
        this._widgetContainer.className = 'widgets-container';
        
        this._dropZone = document.createElement('div');
        this._dropZone.className = 'drop-zone';
        this._dropZone.innerHTML = `
            <div class="drop-zone-content">
                <span class="drop-zone-icon">📋</span>
                <h3>Добавьте виджеты с помощью кнопок выше</h3>
            </div>
        `;
        this._widgetContainer.appendChild(this._dropZone);
        
        dashboard.appendChild(this._widgetContainer);

        this._statsElement = document.createElement('div');
        this._statsElement.className = 'dashboard-stats';
        dashboard.appendChild(this._statsElement);

        // Обработчик события удаления виджета
        dashboard.addEventListener('widgetDelete', (e) => {
            this._handleWidgetDelete(e.detail.widgetId);
        });

        this._updateStats();
        this._updateDropZone();

        return dashboard;
    }

    _createControls() {
        const controls = document.createElement('div');
        controls.className = 'dashboard-controls';

        const addTodoButton = document.createElement('button');
        addTodoButton.textContent = 'Добавить список задач';
        addTodoButton.className = 'control-btn';
        addTodoButton.addEventListener('click', () => this.addWidget('todo'));

        const addCatButton = document.createElement('button');
        addCatButton.textContent = 'Добавить мотивацию';
        addCatButton.className = 'control-btn';
        addCatButton.addEventListener('click', () => this.addWidget('cat'));

        const addCalendarButton = document.createElement('button');
        addCalendarButton.textContent = 'Добавить календарь';
        addCalendarButton.className = 'control-btn';
        addCalendarButton.addEventListener('click', () => this.addWidget('calendar'));

        const addRandomButton = document.createElement('button');
        addRandomButton.textContent = 'Случайный виджет';
        addRandomButton.className = 'control-btn';
        addRandomButton.addEventListener('click', () => this.addRandomWidget());

        const clearAllButton = document.createElement('button');
        clearAllButton.textContent = 'Удалить все';
        clearAllButton.className = 'control-btn control-btn--danger';
        clearAllButton.addEventListener('click', () => this.clearAllWidgets());

        controls.appendChild(addTodoButton);
        controls.appendChild(addCatButton);
        controls.appendChild(addCalendarButton); // ДОБАВЛЕНО
        controls.appendChild(addRandomButton);
        controls.appendChild(clearAllButton);

        return controls;
    }

    // Обработчик удаления виджета
    _handleWidgetDelete(widgetId) {
        console.log(`Получен запрос на удаление виджета: ${widgetId}`);
        this.removeWidget(widgetId);
    }

    addRandomWidget() {
        const types = ['todo', 'cat', 'calendar'];
        const randomType = types[Math.floor(Math.random() * types.length)];
        this.addWidget(randomType);
    }

    addWidget(widgetType) {
        try {
            let widget;
            const widgetId = this._generateWidgetId(widgetType);

            switch (widgetType.toLowerCase()) {
                case 'todo':
                    widget = new ToDoWidget('Мои задачи', widgetId);
                    break;
                case 'cat':
                    widget = new CatMotivationWidget('Мотивирующая картинка', widgetId);
                    break;
                case 'calendar':
                    widget = new CalendarWidget('Календарь задач', widgetId);
                    break;
                default:
                    throw new Error(`Неизвестный тип виджета: ${widgetType}`);
            }

            this._widgets.set(widgetId, widget);
            
            if (this._dropZone && this._dropZone.parentNode) {
                this._dropZone.remove();
            }
            
            widget.render(this._widgetContainer);

            console.log(`Виджет ${widgetType} добавлен с ID: ${widgetId}`);
            this._updateStats();
            this._updateDropZone();

            return widget;

        } catch (error) {
            console.error('Ошибка при добавлении виджета:', error);
            return null;
        }
    }

    removeWidget(widgetId) {
        const widget = this._widgets.get(widgetId);
        
        if (!widget) {
            console.warn(`Виджет с ID ${widgetId} не найден`);
            return false;
        }

        try {
            widget.destroy();
            this._widgets.delete(widgetId);
            
            console.log(`Виджет ${widgetId} успешно удален`);
            this._updateStats();
            this._updateDropZone();
            
            return true;

        } catch (error) {
            console.error(`Ошибка при удалении виджета ${widgetId}:`, error);
            return false;
        }
    }

    clearAllWidgets() {
        const widgetIds = Array.from(this._widgets.keys());
        
        if (widgetIds.length === 0) {
            console.log('Нет виджетов для удаления');
            return;
        }

        if (!confirm(`Удалить все виджеты (${widgetIds.length} шт.)?`)) {
            return;
        }

        console.log(`Удаление всех виджетов (${widgetIds.length} шт.)`);
        
        widgetIds.forEach(widgetId => {
            this.removeWidget(widgetId);
        });

        this._updateStats();
        this._updateDropZone();
    }

    _generateWidgetId(type) {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 9);
        return `${type}-widget-${timestamp}-${random}`;
    }

    _updateStats() {
        if (!this._statsElement) return;

        const totalWidgets = this._widgets.size;
        const todoWidgets = Array.from(this._widgets.values())
            .filter(widget => widget instanceof ToDoWidget).length;
        const catWidgets = Array.from(this._widgets.values())
            .filter(widget => widget instanceof CatMotivationWidget).length;
        // ДОБАВЛЕНО: статистика для календарей
        const calendarWidgets = Array.from(this._widgets.values())
            .filter(widget => widget instanceof CalendarWidget).length;

        this._statsElement.innerHTML = `
            <div class="stats-item">Всего виджетов: <strong>${totalWidgets}</strong></div>
            <div class="stats-item">Списки задач: <strong>${todoWidgets}</strong></div>
            <div class="stats-item">Мотивация: <strong>${catWidgets}</strong></div>
            <div class="stats-item">Календари: <strong>${calendarWidgets}</strong></div>
        `;
    }

    _updateDropZone() {
        if (this._widgets.size === 0 && this._dropZone && !this._dropZone.parentNode) {
            this._widgetContainer.appendChild(this._dropZone);
        } else if (this._widgets.size > 0 && this._dropZone && this._dropZone.parentNode) {
            this._dropZone.remove();
        }
    }

    getWidget(widgetId) {
        return this._widgets.get(widgetId);
    }

    getAllWidgets() {
        return Array.from(this._widgets.values());
    }

    getWidgetCount() {
        return this._widgets.size;
    }

    destroy() {
        this.clearAllWidgets();
        super.destroy();
        console.log('Dashboard полностью уничтожен');
    }
}