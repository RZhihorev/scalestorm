import { CAPRINI_MAIN_ITEMS, CAPRINI_EXTRA_ITEMS, CAPRINI_TOTAL_SCORE_LABELS } from '../data/caprini.js';
import { yesNoAnswer, sumScores } from '../utils/format.js';

// Caprini Risk Assessment Model, версия 2013 г.
const CAPRINI_RISK_GROUPS = [
    'низкий риск',
    'умеренный риск',
    'высокий риск',
    'очень высокий риск'
];

// Оценивает список пунктов; нумерация продолжается с startNumber.
function evaluateCapriniItems(items, startNumber, f, body) {
    return items.map((item, index) => {
        let result;
        if (item.evaluate) {
            result = item.evaluate(f, body);
        } else {
            const isYes = f.flag(item.id);
            result = {
                score: isYes ? item.points : 0,
                answer: yesNoAnswer(isYes, item.points)
            };
        }

        return {
            score: result.score,
            line: `${startNumber + index}. ${item.text}: ${result.answer}`
        };
    });
}

export function calculateCaprini(f, body) {
    const mainItems = evaluateCapriniItems(CAPRINI_MAIN_ITEMS, 1, f, body);
    const extraItems = evaluateCapriniItems(
        CAPRINI_EXTRA_ITEMS,
        CAPRINI_MAIN_ITEMS.length + 1,
        f,
        body
    );

    const total = sumScores(mainItems) + sumScores(extraItems);
    const categoryIndex = total < 2 ? 0 : total < 3 ? 1 : total < 5 ? 2 : 3;

    return {
        mainLines: mainItems.map((item) => item.line),
        extraLines: extraItems.map((item) => item.line),
        total,
        category: CAPRINI_TOTAL_SCORE_LABELS[categoryIndex],
        riskGroup: CAPRINI_RISK_GROUPS[categoryIndex]
    };
}
