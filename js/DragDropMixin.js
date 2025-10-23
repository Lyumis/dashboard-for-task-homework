// js/DragDropMixin.js
export const DragDropMixin = (BaseClass) => class extends BaseClass {
    constructor(...args) {
        super(...args);
        this._dragEnabled = false;
    }

    enableDragDrop() {
        setTimeout(() => {
            if (!this.element) return;

            console.log('🔄 Включаем Drag&Drop для:', this.id);

            this.element.draggable = true;
            this.element.classList.add('draggable-widget');

            this.element.addEventListener('dragstart', (e) => {
                console.log('🚀 dragstart:', this.id);
                e.dataTransfer.setData('text/plain', this.id);
                this.element.style.opacity = '0.6';
            });

            this.element.addEventListener('dragend', () => {
                console.log('🏁 dragend:', this.id);
                this.element.style.opacity = '1';
                // Убираем все индикаторы
                document.querySelectorAll('.drag-over, .insert-above, .insert-below').forEach(el => {
                    el.classList.remove('drag-over', 'insert-above', 'insert-below');
                });
            });

            this.element.addEventListener('dragover', (e) => {
                e.preventDefault();
                this._updateDropIndicator(e);
            });

            this.element.addEventListener('dragenter', (e) => {
                e.preventDefault();
                if (e.target !== this.element && e.target.classList.contains('draggable-widget')) {
                    e.target.classList.add('drag-over');
                }
            });

            this.element.addEventListener('dragleave', (e) => {
                if (e.target !== this.element && e.target.classList.contains('draggable-widget')) {
                    e.target.classList.remove('drag-over', 'insert-above', 'insert-below');
                }
            });

            this.element.addEventListener('drop', (e) => {
                e.preventDefault();
                this.element.classList.remove('drag-over', 'insert-above', 'insert-below');

                const draggedId = e.dataTransfer.getData('text/plain');
                const draggedEl = document.getElementById(draggedId);
                
                if (draggedEl && draggedEl !== this.element) {
                    const container = this.element.parentNode;
                    const rect = this.element.getBoundingClientRect();
                    const midpoint = rect.top + rect.height / 2;
                    
                    if (e.clientY < midpoint) {
                        console.log('⬆️ Вставляем выше:', draggedId);
                        container.insertBefore(draggedEl, this.element);
                    } else {
                        console.log('⬇️ Вставляем ниже:', draggedId);
                        container.insertBefore(draggedEl, this.element.nextSibling);
                    }
                }
            });

            this._dragEnabled = true;
            console.log('✅ Drag&Drop включен для:', this.id);

        }, 0);
    }

    /**
     * Обновляет визуальный индикатор места вставки
     */
    _updateDropIndicator(e) {
        const rect = this.element.getBoundingClientRect();
        const midpoint = rect.top + rect.height / 2;
        
        // Убираем предыдущие классы
        this.element.classList.remove('insert-above', 'insert-below');
        
        // Добавляем соответствующий класс в зависимости от позиции курсора
        if (e.clientY < midpoint) {
            this.element.classList.add('insert-above');
        } else {
            this.element.classList.add('insert-below');
        }
    }

    destroy() {
        if (this._dragEnabled && this.element) {
            this.element.draggable = false;
            this.element.classList.remove('draggable-widget');
        }
        super.destroy?.();
    }
};