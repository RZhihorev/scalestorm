import { CARG_BINARY_ITEMS, CARG_TOTAL_SCORE_LABELS } from '../data/carg.js';
import { yesNoAnswer, sumScores } from '../utils/format.js';

// Hurria A. et al., J Clin Oncol 2011;29:3457–3465
const CARG_RISK_GROUPS = ['низкий риск', 'промежуточный риск', 'высокий риск'];

export function calculateCarg(f, body, ageWord) {
    const binaryItems = CARG_BINARY_ITEMS.map((item) => {
        const isYes = f.flag(item.id);

        return {
            number: item.number,
            score: isYes ? item.points : 0,
            line: `${item.number}. ${item.text}: ${yesNoAnswer(isYes, item.points)}`
        };
    });
    const binaryByNumber = (number) =>
        binaryItems.find((item) => item.number === number);

    const isOlder = f.age >= 72;
    const ageItem = {
        score: isOlder ? 2 : 0,
        line: '1. Возраст: ' + f.age + ' ' + ageWord + ' ' +
            (isOlder ? '(72 года и более; 2 балла)' : '(менее 72 лет; 0 баллов)')
    };

    // Гемоглобин: пороги зависят от пола.
    let hemoglobinItem;
    if (f.male) {
        const isLow = f.hemoglobin < 110;
        hemoglobinItem = {
            score: isLow ? 3 : 0,
            text: isLow
                ? 'мужской пол, концентрация гемоглобина менее 110 г/л; 3 балла'
                : 'мужской пол, концентрация гемоглобина 110 г/л и выше; 0 баллов'
        };
    } else if (f.female) {
        const isLow = f.hemoglobin < 100;
        hemoglobinItem = {
            score: isLow ? 3 : 0,
            text: isLow
                ? 'женский пол, концентрация гемоглобина менее 100 г/л; 3 балла'
                : 'женский пол, концентрация гемоглобина 100 г/л и выше; 0 баллов'
        };
    }
    hemoglobinItem.line =
        '5. Гемоглобин: ' + f.hemoglobin + ' г/л (' + hemoglobinItem.text + ')';

    const isLowClearance = body.clearanceJelliffeAbs < 34;
    const clearanceItem = {
        score: isLowClearance ? 3 : 0,
        line:
            '6. Клиренс креатинина, формула Jelliffe, с использованием идеальной массы тела (' +
            body.idealWeight.toFixed(2) + ' кг, формула Devine): ' +
            body.clearanceJelliffeAbs.toFixed(2) + ' мл/мин ' +
            (isLowClearance ? '(менее 34 мл/мин; 3 балла)' : '(34 мл/мин и выше; 0 баллов)')
    };

    const items = [ageItem, hemoglobinItem, clearanceItem, ...binaryItems];
    const total = sumScores(items);

    const categoryIndex = total < 6 ? 0 : total < 10 ? 1 : 2;

    // Порядок строк = порядок номеров в протоколе.
    const lines = [
        ageItem.line,
        binaryByNumber(2).line,
        binaryByNumber(3).line,
        binaryByNumber(4).line,
        hemoglobinItem.line,
        clearanceItem.line,
        ...[7, 8, 9, 10, 11].map((number) => binaryByNumber(number).line)
    ];

    return {
        lines,
        total,
        category: CARG_TOTAL_SCORE_LABELS[categoryIndex],
        riskGroup: CARG_RISK_GROUPS[categoryIndex]
    };
}
