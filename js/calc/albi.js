const ALBI_GRADES = [
    { grade: '1', label: 'ALBI степень 1' },
    { grade: '2a', label: 'ALBI степень 2a' },
    { grade: '2b', label: 'ALBI степень 2b' },
    { grade: '3', label: 'ALBI степень 3' }
];

export function calculateAlbi(f) {
    if (!f.isHcc) {
        return null;
    }

    const bilirubin = Number(f.cpsBilirubin);
    const albumin = Number(f.cpsAlbumin);
    if (!(bilirubin > 0) || !(albumin > 0)) {
        return null;
    }

    const score = Math.log10(bilirubin) * 0.66 - 0.085 * albumin;

    let index;
    if (score <= -2.60) index = 0;
    else if (score < -2.27) index = 1;
    else if (score <= -1.39) index = 2;
    else index = 3;

    const g = ALBI_GRADES[index];
    return {
        score,
        scoreText: score.toFixed(2),
        grade: g.grade,
        category: g.label,
        lines: [
            ` - Альбумин: ${albumin} г/л`,
            ` - Билирубин общий: ${bilirubin} мкмоль/л`
        ]
    };
}