import UIComponent from './UIComponent.js';
import { DragDropMixin } from './DragDropMixin.js';

/**
 * Виджет мотивирующей картинки кота с поддержкой перетаскивания
 */
class CatMotivationWidget extends DragDropMixin(UIComponent) {
    constructor(title = 'Мотивирующая картинка для вас на сегодня', id = 'cat-motivation-widget') {
        super(title, id);
        this._currentCatImage = null;
        this._motivationalTexts = [
            "Сегодня точно все получится!",
            "Еще чуть-чуть и можно отдохнуть!",
            "Проблемки уходите!",
            "У меня все получится!",
            "Сегодня будем захватывать мир!",
            "Я справлюсь с любыми трудностями!",
            "Сегодня мой день побед!",
            "Энергия бьет через край!",
            "Все сложности мне по плечу!",
            "Удача сегодня на моей стороне!",
            "Я становлюсь лучше с каждой минутой!",
            "Мои мечты превращаются в цели!",
            "Сегодня я сделаю невозможное!",
            "Силы прибавляется с каждой задачей!",
        ];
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
        console.log('CatMotivationWidget инициализирован');
    }

    createElement() {
        const widget = document.createElement('div');
        widget.className = 'widget cat-motivation-widget';
        widget.id = this.id;

        // Заголовок с иконкой перетаскивания и кнопкой удаления
        const titleElement = document.createElement('div');
        titleElement.className = 'widget-header';
        titleElement.innerHTML = `
            <span class="drag-handle">⠿</span>
            <h2 class="widget-title">${this.title}</h2>
            <div class="widget-controls">
                <button class="icon-btn refresh-btn" title="Обновить картинку">🔄</button>
                <button class="delete-widget-btn" title="Удалить виджет"></button>
            </div>
        `;
        widget.appendChild(titleElement);

        // Контейнер для картинки кота с текстом
        this._imageContainer = document.createElement('div');
        this._imageContainer.className = 'cat-image-container';
        this._imageContainer.innerHTML = '<p>Загрузка мотивирующей картинки...</p>';
        widget.appendChild(this._imageContainer);

        // Обработчик обновления картинки
        titleElement.querySelector('.refresh-btn').addEventListener('click', () => {
            this._loadCatImage();
        });

        // Обработчик кнопки удаления виджета
        titleElement.querySelector('.delete-widget-btn').addEventListener('click', () => {
            this._deleteWidget();
        });

        // Загружаем первую картинку
        this._loadCatImage();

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

    async _loadCatImage() {
        try {
            this._imageContainer.innerHTML = '<p>Загрузка...</p>';
            const response = await fetch('https://api.thecatapi.com/v1/images/search');
            
            if (!response.ok) throw new Error('Ошибка сети');
            
            const data = await response.json();
            const imageUrl = data[0].url;
            
            this._createImageWithText(imageUrl);
            this._currentCatImage = imageUrl;
            
        } catch (error) {
            console.error('Ошибка загрузки картинки кота:', error);
            this._imageContainer.innerHTML = '<p class="error">Не удалось загрузить мотивирующую картинку 😿</p>';
        }
    }

    /**
     * Создает картинку с наложенным текстом
     * @param {string} imageUrl - URL картинки
     */
    _createImageWithText(imageUrl) {
        this._imageContainer.innerHTML = '';
        
        // Контейнер для картинки и текста
        const imageWrapper = document.createElement('div');
        imageWrapper.className = 'image-text-wrapper';
        
        // Картинка
        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = 'Мотивирующий котик';
        img.className = 'cat-image';
        
        // Текст поверх картинки
        const textOverlay = document.createElement('div');
        textOverlay.className = 'motivation-text-overlay';
        textOverlay.textContent = this._getRandomMotivationalText();
        
        // Обновляем текст при клике на картинку
        img.addEventListener('click', () => {
            this._loadCatImage(); // Загружаем новую картинку
        });
        
        // Обновляем текст при клике на текст
        textOverlay.addEventListener('click', (e) => {
            e.stopPropagation(); // Предотвращаем срабатывание клика на картинке
            textOverlay.textContent = this._getRandomMotivationalText();
        });
        
        img.title = 'Кликните для новой картинки!';
        textOverlay.title = 'Кликните для нового текста!';
        
        imageWrapper.appendChild(img);
        imageWrapper.appendChild(textOverlay);
        this._imageContainer.appendChild(imageWrapper);
    }

    /**
     * Возвращает случайную мотивирующую надпись
     * @returns {string}
     */
    _getRandomMotivationalText() {
        const randomIndex = Math.floor(Math.random() * this._motivationalTexts.length);
        return this._motivationalTexts[randomIndex];
    }

    getCurrentCatImage() {
        return this._currentCatImage;
    }

    refreshCatImage() {
        this._loadCatImage();
    }

    /**
     * Обновляет мотивирующий текст на текущей картинке
     */
    refreshMotivationalText() {
        const textOverlay = this._imageContainer.querySelector('.motivation-text-overlay');
        if (textOverlay) {
            textOverlay.textContent = this._getRandomMotivationalText();
        }
    }
}

export { CatMotivationWidget };