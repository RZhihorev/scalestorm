import { copyButton, output } from '../dom.js';

// Функция копирования отчёта
const originalCopyText = copyButton?.textContent;
let resetTimer;

export async function copyOutput() {
    let title = 'ПРОТОКОЛ РАСЧЁТА КЛИНИЧЕСКИХ ШКАЛ';
    let report = output.textContent.trim();

    await navigator.clipboard.writeText(`${title}\n\n${report}`);

    copyButton.textContent = 'Скопировано!';

    clearTimeout(resetTimer);

    resetTimer = setTimeout(() => {
        copyButton.textContent = originalCopyText;
    }, 2000);
}
