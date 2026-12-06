const BMI_LABELS = [
    { below: 16, label: 'выраженный дефицит массы тела' },
    { below: 17, label: 'умеренный дефицит массы тела' },
    { below: 18.5, label: 'лёгкий дефицит массы тела' },
    { below: 25, label: 'нормальная масса тела' },
    { below: 30, label: 'предожирение' },
    { below: 35, label: 'ожирение I степени' },
    { below: 40, label: 'ожирение II степени' },
    { below: Infinity, label: 'ожирение III степени' }
];

export function calculateBodyMetrics(f) {
    const bmi = Number((f.weight / (f.height / 100) ** 2).toFixed(2));
    const bmiLabel = BMI_LABELS.find((range) => bmi < range.below).label;

    const bsaMosteller = Math.sqrt(f.height * f.weight / 3600);
    const clearanceCockcroftGault =
        ((140 - f.age) * f.weight) / (0.814 * f.creatinine) * (f.female ? 0.85 : 1);

    // Идеальная масса тела (Devine), BSA (DuBois) и клиренс (Jelliffe) для CARG.
    const baseWeight = f.male ? 50 : 45.5;
    const idealWeight = baseWeight + (2.3 / 2.54) * (f.height - 152.4);
    const bsaIdeal = 0.007184 * f.height ** 0.725 * idealWeight ** 0.425;
    const sexFactorForJelliffe = f.male ? 1 : 0.9;
    const clearanceJelliffeNorm =
        ((98 - 0.8 * (f.age - 20)) * 88.4) /
        f.creatinine *
        sexFactorForJelliffe;
    const clearanceJelliffeAbs = Number(
        (clearanceJelliffeNorm * bsaIdeal / 1.73).toFixed(2)
    );

    return {
        bmi,
        bmiLabel,
        bsaMosteller,
        clearanceCockcroftGault,
        idealWeight,
        clearanceJelliffeAbs
    };
}
