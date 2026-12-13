import { G8_FOOD_INTAKE_ANSWERS, G8_WEIGHT_LOSS_ANSWERS, G8_MOBILITY_ANSWERS, G8_DEMENTIA_ANSWERS, G8_BMI_LABELS, G8_MORE_THREE_DRUGS_ANSWERS, G8_SELF_ESTEEM_ANSWERS, G8_AGE_LABELS, G8_TOXICITY_LOW_SCORE, G8_TOXICITY_HIGH_SCORE } from '../data/g8.js';

// Bellera C. A. et al., Ann Oncol 2012; ASCO: G8 ≤ 14 — показана КГО
const G8_CGA_THRESHOLD = 14;

export function calculateG8(f, body, ageWord) {
    const food = f.radio('g8-food-intake');
    const weightLoss = f.radio('g8-weight-loss');
    const mobility = f.radio('g8-mobility');
    const dementia = f.radio('g8-dementia');
    const drugs = f.radio('g8-more-three-drugs');
    const selfEsteem = f.radio('g8-self-esteem');

    const bmiScore = body.bmi < 19 ? 0 : body.bmi < 21 ? 1 : body.bmi < 23 ? 2 : 3;
    const ageScore = f.age > 85 ? 0 : f.age >= 80 ? 1 : 2;

    const total =
        food + weightLoss + mobility + dementia +
        bmiScore + drugs + selfEsteem + ageScore;

    const lines = [
        '1. Снизилось ли потребление пищи за последние 3 месяца ' +
            'из-за потери аппетита, проблем с пищеварением ' +
            'или трудностей с жеванием или глотанием: ' +
            G8_FOOD_INTAKE_ANSWERS[food],
        '2. Потеря массы за последние 3 месяца: ' + G8_WEIGHT_LOSS_ANSWERS[weightLoss],
        '3. Мобильность: ' + G8_MOBILITY_ANSWERS[mobility],
        '4. Нейропсихологические проблемы: ' + G8_DEMENTIA_ANSWERS[dementia],
        '5. Индекс массы тела: ' + body.bmi + ' кг/м.кв. ' + G8_BMI_LABELS[bmiScore],
        '6. Приём более трёх лекарственных препаратов в сутки: ' +
            G8_MORE_THREE_DRUGS_ANSWERS[drugs],
        '7. Самооценка здоровья по сравнению со сверстниками: ' +
            G8_SELF_ESTEEM_ANSWERS[selfEsteem],
        '8. Возраст: ' + f.age + ' ' + ageWord + ' ' + G8_AGE_LABELS[ageScore]
    ];

    return {
        lines,
        total,
        cgaRecommended: total <= G8_CGA_THRESHOLD,
        toxicity: total < 14 ? G8_TOXICITY_LOW_SCORE : G8_TOXICITY_HIGH_SCORE
    };
}
