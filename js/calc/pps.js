import { PPS_MOBILITY_ANSWERS, PPS_ILLNESS_ANSWERS, PPS_SELF_CARE_ANSWERS, PPS_FOOD_INTAKE_ANSWERS, PPS_CONSCIOUSNESS_ANSWERS } from '../data/pps.js';

export function calculatePps(f) {
    const mobility = f.radio('pps-mobility');
    const illness = f.radio('pps-illness');
    const selfCare = f.radio('pps-self-care');
    const foodIntake = f.radio('pps-food-intake');
    const consciousness = f.radio('pps-consciousness');
    const total = f.radio('pps-total');

    const lines = [
        '1. Способность передвигаться: ' + PPS_MOBILITY_ANSWERS[mobility],
        '2. Степень активности и выраженность заболевания: ' + PPS_ILLNESS_ANSWERS[illness],
        '3. Самообслуживание: ' + PPS_SELF_CARE_ANSWERS[selfCare],
        '4. Приём пищи и жидкости: ' + PPS_FOOD_INTAKE_ANSWERS[foodIntake],
        '5. Уровень сознания: ' + PPS_CONSCIOUSNESS_ANSWERS[consciousness]
    ];

    return { lines, total };
}
