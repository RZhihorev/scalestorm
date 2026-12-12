import {
    CPS_ASCITES_ANSWERS, CPS_ENCEPHALOPATHY_ANSWERS, CPS_CLASS_LABELS
} from '../data/cps.js';
import { getPointsWord } from '../utils/format.js';

const bilirubinPoints = (v) => v < 34.2 ? 1 : v <= 51.3 ? 2 : 3;
const albuminPoints = (v) => v > 35 ? 1 : v >= 28 ? 2 : 3;
const inrPoints = (v) => v < 1.7 ? 1 : v <= 2.3 ? 2 : 3;

export function calculateCps(f) {
    if (!f.isHcc) {
        return null;
    }

    const ascites = f.radio('cps-ascites');
    const encephalopathy = f.radio('cps-encephalopathy');

    const parts = [
        { points: albuminPoints(f.cpsAlbumin),
          line: `Альбумин: ${f.cpsAlbumin} г/л` },
        { points: bilirubinPoints(f.cpsBilirubin),
          line: `Билирубин общий: ${f.cpsBilirubin} мкмоль/л` },
        { points: inrPoints(f.cpsInr),
          line: `МНО: ${f.cpsInr}` },
        { points: ascites,
          line: `Асцит: ${CPS_ASCITES_ANSWERS[ascites]}` },
        { points: encephalopathy,
          line: `Печёночная энцефалопатия: ${CPS_ENCEPHALOPATHY_ANSWERS[encephalopathy]}` }
    ];

    const total = parts.reduce((sum, p) => sum + p.points, 0);
    const classIndex = total <= 6 ? 0 : total <= 9 ? 1 : 2;

    return {
        lines: parts.map((p, i) =>
            `${i + 1}. ${p.line} (${p.points} ${getPointsWord(p.points)})`
        ),
        total,
        letter: 'ABC'[classIndex],
        category: CPS_CLASS_LABELS[classIndex]
    };
}