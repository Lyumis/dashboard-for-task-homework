// js/SimpleTest.js
export class SimpleTest {
    constructor() {
        console.log('✅ SimpleTest модуль загружен!');
    }
    
    render(container) {
        const div = document.createElement('div');
        div.innerHTML = '<h3>Тест модуля</h3><p>Если это видно, модули работают</p>';
        div.style.background = 'lightgreen';
        div.style.padding = '20px';
        div.style.margin = '10px';
        container.appendChild(div);
    }
}