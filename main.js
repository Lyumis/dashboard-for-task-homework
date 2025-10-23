// main.js
import Dashboard from './js/Dashboard.js';
import { ToDoWidget } from './js/ToDoWidget.js';
import { CatMotivationWidget } from './js/CatMotivationWidget.js';

class App {
    constructor() {
        this.dashboard = null;
        this.init();
    }

    async init() {
        try {
            console.log('Инициализация приложения...');

            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.bootstrap());
            } else {
                await this.bootstrap();
            }

        } catch (error) {
            console.error('Ошибка инициализации приложения:', error);
            this.showError('Не удалось загрузить приложение: ' + error.message);
        }
    }

    async bootstrap() {
        console.log('Загрузка приложения...');

        const appContainer = this.ensureAppContainer();
        this.createControlPanel(appContainer);

        this.dashboard = new Dashboard('Панель виджетов', 'main-dashboard');
        this.dashboard.render(appContainer);

        console.log('Приложение успешно запущено');

        setTimeout(() => {
            this.dashboard.addWidget('todo');
            this.dashboard.addWidget('cat');
        }, 100);
    }

    ensureAppContainer() {
        let appContainer = document.getElementById('app');
        if (!appContainer) {
            console.log('Создаем контейнер приложения...');
            appContainer = document.createElement('div');
            appContainer.id = 'app';
            document.body.appendChild(appContainer);
        }
        return appContainer;
    }

    createControlPanel(appContainer) {
        console.log('Создаем панель управления...');

        const controlPanel = document.createElement('div');
        controlPanel.className = 'control-panel';
        controlPanel.innerHTML = `
            <div class="control-panel-header">
                <h1>Персональный организатор задач</h1>
                <p>Упорядочи свои задачи, чтобы решить все проблемы!</p>
            </div>
            <div class="control-panel-buttons">
                <!-- Кнопка Debug удалена -->
            </div>
        `;

        appContainer.appendChild(controlPanel);
        this.attachControlHandlers();
    }

    attachControlHandlers() {
        // Обработчики для кнопок удалены, так как кнопка Debug убрана
    }

    showError(message) {
        console.error('Ошибка:', message);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `
            <h3>Ошибка приложения</h3>
            <p>${message}</p>
            <button onclick="location.reload()">Перезагрузить страницу</button>
        `;
        document.body.appendChild(errorDiv);
    }
}

console.log('Запуск приложения...');
new App();