import { KHORANA_SITE_ANSWERS, KHORANA_PLATELETS_ANSWERS, KHORANA_HEMOGLOBIN_ANSWERS, KHORANA_ERYTHROPOIETIN_ANSWERS, KHORANA_ERY_HEM_ANSWERS, KHORANA_LEUKOCYTES_ANSWERS, KHORANA_BMI_ANSWERS, KHORANA_TOTAL_SCORE_LABELS } from '../data/khorana.js';

// Khorana A. A. et al., Blood 2008;111:4902–4907
const KHORANA_RISK_GROUPS = ['низкий риск', 'промежуточный риск', 'высокий риск'];

export function calculateKhorana(f, body) {
    const siteScore = f.radio('khorana-site');
    const plateletsScore = f.platelets < 350 ? 0 : 1;
    const hemoglobinScore = f.hemoglobin >= 100 ? 0 : 1;
    const erythropoietinScore = f.erythropoietin ? 1 : 0;
    // Гемоглобин <100 г/л и эритропоэтин дают один общий балл.
    const eryHemScore = hemoglobinScore === 0 && erythropoietinScore === 0 ? 0 : 1;
    const leukocytesScore = f.leukocytes <= 11 ? 0 : 1;
    const bmiScore = body.bmi < 35 ? 0 : 1;

    const total = siteScore + plateletsScore + eryHemScore + leukocytesScore + bmiScore;
    const categoryIndex = total === 0 ? 0 : total < 3 ? 1 : 2;

    const lines = [
        '1. Локализация опухоли (первичный очаг): ' + KHORANA_SITE_ANSWERS[siteScore],
        '2. Количество тромбоцитов до химиотерапии: ' +
            f.platelets + ' * 10^9/л ' + KHORANA_PLATELETS_ANSWERS[plateletsScore],
        '3. Концентрация гемоглобина <100 г/л или применение эритропоэтина: ' +
            f.hemoglobin + ' г/л ' + KHORANA_HEMOGLOBIN_ANSWERS[hemoglobinScore] + ', ' +
            KHORANA_ERYTHROPOIETIN_ANSWERS[erythropoietinScore] + '; ' +
            KHORANA_ERY_HEM_ANSWERS[eryHemScore],
        '4. Количество лейкоцитов до химиотерапии: ' +
            f.leukocytes + ' * 10^9/л ' + KHORANA_LEUKOCYTES_ANSWERS[leukocytesScore],
        '5. Индекс массы тела: ' +
            body.bmi + ' кг/м.кв. ' + KHORANA_BMI_ANSWERS[bmiScore]
    ];

    return {
    lines,
    total,
    category: KHORANA_TOTAL_SCORE_LABELS[categoryIndex],
    riskGroup: KHORANA_RISK_GROUPS[categoryIndex]
    };
}
