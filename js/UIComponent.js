// js/UIComponent.js
/**
 * Базовый абстрактный класс для всех UI компонентов
 */
export default class UIComponent {
    constructor(title = '', id = '') {
        if (new.target === UIComponent) {
            throw new Error('UIComponent является абстрактным классом и не может быть инстанциирован напрямую');
        }
        
        this.title = title;
        this.id = id || this.generateId();
        this.element = null;
        this.isRendered = false;
    }

    generateId() {
        return `ui-component-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    createElement() {
        const div = document.createElement('div');
        div.className = 'ui-component';
        div.id = this.id;
        
        if (this.title) {
            const titleElement = document.createElement('h2');
            titleElement.className = 'ui-component__title';
            titleElement.textContent = this.title;
            div.appendChild(titleElement);
        }
        
        return div;
    }

    render(container) {
        if (!container || !(container instanceof HTMLElement)) {
            throw new Error('Контейнер должен быть валидным DOM элементом');
        }

        if (this.isRendered && this.element) {
            this.destroy();
        }

        this.element = this.createElement();
        container.appendChild(this.element);
        this.isRendered = true;

        console.log(`Компонент "${this.title}" (${this.id}) успешно отрендерен`);
        
        return this.element;
    }

    destroy() {
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
            console.log(`Компонент "${this.title}" (${this.id}) уничтожен`);
        }
        
        this.element = null;
        this.isRendered = false;
    }

    show() {
        if (this.element) {
            this.element.style.display = 'block';
        }
    }

    hide() {
        if (this.element) {
            this.element.style.display = 'none';
        }
    }

    setTitle(newTitle) {
        this.title = newTitle;
        if (this.element) {
            const titleElement = this.element.querySelector('.ui-component__title');
            if (titleElement) {
                titleElement.textContent = newTitle;
            }
        }
    }

    isComponentRendered() {
        return this.isRendered;
    }

    init() {
        throw new Error('Метод init() должен быть реализован в дочернем классе');
    }
}