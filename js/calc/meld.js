const BILIRUBIN_UMOL_PER_MGDL = 17.1;
const CREATININE_UMOL_PER_MGDL = 88.4;

// Wiesner R. et al., Gastroenterology 2003;124:91–96 (Table 4)
const MELD_MORTALITY_3M = [
    { max: 9, percent: 1.9 },
    { max: 19, percent: 6.0 },
    { max: 29, percent: 19.6 },
    { max: 39, percent: 52.6 },
    { max: Infinity, percent: 71.3 }
];

function meldMortality3m(score) {
    return MELD_MORTALITY_3M.find(band => score <= band.max).percent;
}

export function calculateMeld(f) {
    if (!f.isHcc) {
        return null;
    }

    const bilirubinUmol = Number(f.cpsBilirubin);
    const creatinineUmol = Number(f.creatinine);
    const inrRaw = Number(f.cpsInr);

    if (!(bilirubinUmol > 0) || !(creatinineUmol > 0) || !(inrRaw > 0)) {
        return {
            incomplete: true,
            lines: ['Недостаточно данных: нужны билирубин, креатинин и МНО']
        };
    }

    const dialysis = f.flag('cbx-dialysis');

    // Значения < 1.0 принимаются за 1.0; креатинин ≤ 4.0 мг/дл,
    // при диализе ≥ 2 раз за 7 дней принимается за 4.0
    const bilirubin = Math.max(bilirubinUmol / BILIRUBIN_UMOL_PER_MGDL, 1);
    const inr = Math.max(inrRaw, 1);
    const creatinine = dialysis
        ? 4
        : Math.min(Math.max(creatinineUmol / CREATININE_UMOL_PER_MGDL, 1), 4);

    const raw = 10 * (
        0.957 * Math.log(creatinine) +
        0.378 * Math.log(bilirubin) +
        1.120 * Math.log(inr) +
        0.643
    );

    const score = Math.min(Math.round(raw), 40);

    return {
        incomplete: false,
        score,
        mortality3m: meldMortality3m(score),
        lines: [
            ` - Билирубин общий: ${bilirubinUmol} мкмоль/л`,
            ` - Креатинин: ${creatinineUmol} мкмоль/л` +
                (dialysis ? ' (диализ — принят за 4,0 мг/дл)' : ''),
            ` - МНО: ${inrRaw}`
        ]
    };
}