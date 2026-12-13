import { PPI_PPS_ANSWERS, PPI_FOOD_INTAKE_SCORES, PPI_FOOD_INTAKE_ANSWERS, PPI_SWELLING_SCORES, PPI_SWELLING_ANSWERS, PPI_DYSPNOEA_SCORES, PPI_DYSPNOEA_ANSWERS, PPI_DELIRIUM_SCORES, PPI_DELIRIUM_ANSWERS, PPI_TOTAL_SCORE_LABELS } from '../data/ppi.js';

// Morita T. et al., Support Care Cancer 1999;7:128–133
const PPI_SURVIVAL_TEXT = [
    'более 6 недель', // PPI ≤ 4
    '3–6 недель', // 4 < PPI ≤ 6
    'менее 3 недель' // PPI > 6
];

export function calculatePpi(f, ppsTotal) {
    let ppsScore;
    let ppsIndex;
    if (ppsTotal >= 60) {
        ppsScore = 0;
        ppsIndex = 0;
    } else if (ppsTotal >= 30 && ppsTotal <= 50) {
        ppsScore = 2.5;
        ppsIndex = 1;
    } else if (ppsTotal >= 10 && ppsTotal <= 20) {
        ppsScore = 4;
        ppsIndex = 2;
    }

    const foodIntake = f.radio('ppi-food-intake');
    const swelling = f.radio('ppi-swelling');
    const dyspnoea = f.radio('ppi-dyspnoea');
    const delirium = f.radio('ppi-delirium');

    const total =
        ppsScore +
        PPI_FOOD_INTAKE_SCORES[foodIntake] +
        PPI_SWELLING_SCORES[swelling] +
        PPI_DYSPNOEA_SCORES[dyspnoea] +
        PPI_DELIRIUM_SCORES[delirium];

    const categoryIndex = total <= 4 ? 0 : total <= 6 ? 1 : 2;

    const lines = [
        '1. Значение PPS: ' + ppsTotal + '% ' + PPI_PPS_ANSWERS[ppsIndex],
        '2. Приём пищи: ' + PPI_FOOD_INTAKE_ANSWERS[foodIntake],
        '3. Отёки: ' + PPI_SWELLING_ANSWERS[swelling],
        '4. Одышка в покое: ' + PPI_DYSPNOEA_ANSWERS[dyspnoea],
        '5. Делирий по критериям DSM-IV: ' + PPI_DELIRIUM_ANSWERS[delirium]
    ];

    return {
        lines,
        total,
        category: PPI_TOTAL_SCORE_LABELS[categoryIndex],
        survival: PPI_SURVIVAL_TEXT[categoryIndex]
    };
}
