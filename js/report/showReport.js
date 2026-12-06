import { ppsBlock, output, gokBriefReport, copyButton, appQuote } from '../dom.js';
import { validateRequiredFields } from '../ui/validation.js';
import { imdcPreset } from '../ui/imdc.js';
import { readForm } from './readForm.js';
import { calculateAll } from '../calc/index.js';
import { buildBriefReport, buildReportLines } from './buildReport.js';

// Особые ответы PPS: 0% или «смерть». Возвращает true, если показано сообщение.
function showPpsEasterEgg() {
    const isPpsZero = !ppsBlock.hidden && document.querySelector(
        'input[name="pps-total"][value="0"]'
    )?.checked === true;

    const isPpsDeath = !ppsBlock.hidden && document.querySelector(
        'input[name="pps-mobility"][value="5"]'
    )?.checked === true;

    if (!isPpsZero && !isPpsDeath) {
        return false;
    }

    let message;

    if (isPpsZero && isPpsDeath) {
        message =
            'Выбраны PPS 0% и ответ «смерть» в первом вопросе PPS.';
    } else if (isPpsDeath) {
        message =
            'В первом вопросе PPS выбран ответ «смерть».';
    } else {
        message =
            'Выбран итоговый показатель PPS 0%.';
    }

    output.textContent =
        message + '\n\n' +
        'Пациента оценивать уже поздно.\n\n' +
        'Но можно оценить Вас:\n' +
        ' - уровень любопытства - 100%\n' +
        ' - чувство юмора - 0,00000001%\n\n' +
        'Больше так не делай.\n' +
        'С уважением, Автор.';

    // Убираем сводку от предыдущего расчёта.
    gokBriefReport.textContent = '';
    gokBriefReport.hidden = true;

    copyButton.disabled = false;

    if (appQuote) {
        appQuote.hidden = true;
    }

    return true;
}

// Функция формирования отчёта (ОСНОВНАЯ ФУНКЦИЯ)
export function showCalculationTest() {
    if (!validateRequiredFields()) {
        return;
    }

    // Особые варианты PPS проверяем до расчёта остальных шкал.
    if (showPpsEasterEgg()) {
        return;
    }

    imdcPreset();

    const form = readForm();
    const results = calculateAll(form);

    if (form.gokMode) {
        gokBriefReport.hidden = false;
        gokBriefReport.style.whiteSpace = 'pre-line';
        gokBriefReport.textContent = buildBriefReport(form, results);
    } else {
        gokBriefReport.hidden = true;
    }

    output.textContent = buildReportLines(form, results).join('\n');
    copyButton.disabled = false;

    if (appQuote) {
        appQuote.hidden = false;
    }
}
