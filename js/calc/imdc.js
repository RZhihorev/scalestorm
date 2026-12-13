import { IMDC_ITEMS, IMDC_TOTAL_SCORE_LABELS } from '../data/imdc.js';
import { yesNoAnswer, sumScores } from '../utils/format.js';

// Heng D. Y. et al., J Clin Oncol 2009; Lancet Oncol 2013
const IMDC_RISK_GROUPS = [
    'благоприятный прогноз',
    'промежуточный прогноз',
    'неблагоприятный прогноз'
];

export function calculateImdc(f) {
    const items = IMDC_ITEMS.map((item, index) => {
        const isYes = f.flag(item.id);

        return {
            score: isYes ? 1 : 0,
            line: `${index + 1}. ${item.text}: ${yesNoAnswer(isYes, 1)}`
        };
    });

    const total = sumScores(items);
    const categoryIndex = total === 0 ? 0 : total < 3 ? 1 : 2;

    return {
        lines: items.map((item) => item.line),
        total,
        category: IMDC_TOTAL_SCORE_LABELS[categoryIndex],
        riskGroup: IMDC_RISK_GROUPS[categoryIndex]
    };
}
