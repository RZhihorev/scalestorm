import { getAgeWord } from '../utils/format.js';
import { calculateBodyMetrics } from './bodyMetrics.js';
import { calculateG8 } from './g8.js';
import { calculateCarg } from './carg.js';
import { calculatePps } from './pps.js';
import { calculatePpi } from './ppi.js';
import { calculateKhorana } from './khorana.js';
import { calculateCaprini } from './caprini.js';
import { calculateImdc } from './imdc.js';
import { calculateCps } from './cps.js';
import { calculateAlbi } from './albi.js';
import { calculateMeld } from './meld.js';

export function calculateAll(f) {
    const ageWord = getAgeWord(f.age);
    const body = calculateBodyMetrics(f);
    const pps = calculatePps(f);

    return {
        ageWord,
        body,
        g8: calculateG8(f, body, ageWord),
        carg: calculateCarg(f, body, ageWord),
        pps,
        ppi: calculatePpi(f, pps.total),
        khorana: calculateKhorana(f, body),
        caprini: calculateCaprini(f, body),
        imdc: calculateImdc(f),
        cps: calculateCps(f),
        albi: calculateAlbi(f),
        meld: calculateMeld(f)
    };
}
