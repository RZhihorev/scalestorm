const ADVICE_PRESERVED =  
        'при сохранной или компенсированной функции печени возможно выполнение ' +
        'практически любых хирургических, локорегионарных и химиотерапевтических ' +
        'методов лечения опухоли печени';
const ADVICE_LIMITED = 
        'целесообразно на первом этапе рассмотреть возможность симптоматической и ' +
        'этиотропной терапии цирроза и его осложнений, для чего необходима ' +
        'консультация гастроэнтеролога/гепатолога';

const RESERVE_ADVICE = {
    'Оптимальный': ADVICE_PRESERVED,
    'Субоптимальный': ADVICE_PRESERVED,
    'Ограниченный': ADVICE_LIMITED,
    'Плохой': ADVICE_LIMITED
};

export function calculateLiverReserve(f, cps, albi, meld) {
    if (!f.isHcc || !cps || !albi) {
        return null;
    }

    const total = cps.total;
    const g = albi.grade;                          // '1' | '2a' | '2b' | '3'

    const ascites = f.radio('cps-ascites') > 1;
    const encephalopathy = f.radio('cps-encephalopathy') > 1;
    const bleeding = f.flag('cbx-esoph-gastr-varicose-bleeding');
    const varices = f.flag('cbx-esoph-gastr-varicose');
    const noPriorDecompensation = f.flag('cbx-hep-compensation');

    // 1 — не нужно, 2 — нужно, но не получает, 3 — нужно и получает
    const etiotropic = f.radio('hcc-etiotropic-treatment');
    const etiotropicOk = etiotropic === 1 || etiotropic === 3;

    const manifestPortalHypertension = ascites || encephalopathy || bleeding;
    const bilirubinMgDl = Number(f.cpsBilirubin) / 17.1;
    const inr = Number(f.cpsInr);
    const meldOk = !!meld && !meld.incomplete && meld.score <= 9;

    let level;
    if (total >= 8 || g === '3' || manifestPortalHypertension) {
        level = 'Плохой';
    } else if (total === 7 && bilirubinMgDl < 3 && inr < 1.7 && g === '2b') {
        level = 'Ограниченный';
    } else if (total === 5 && g === '1' && noPriorDecompensation &&
               etiotropicOk && meldOk && !varices) {
        level = 'Оптимальный';
    } else if (total <= 6 && (g === '1' || g === '2a')) {
        level = 'Субоптимальный';
    } else {
        level = null;
    }

    const etiotropicText = {
        1: 'не требуется',
        2: 'требуется, но не проводится',
        3: 'требуется и проводится'
    }[etiotropic] || 'не указано';

    const portalFactors = [];
    if (ascites) portalFactors.push('асцит');
    if (encephalopathy) portalFactors.push('энцефалопатия');
    if (varices) portalFactors.push('ВРВ пищевода/желудка 2–3 степени');
    if (bleeding) portalFactors.push('кровотечения из ВРВ');

    const portalText = portalFactors.length
        ? 'есть (' + portalFactors.join(', ') + ')'
        : 'нет';

    return {
        level,
        advice: level ? RESERVE_ADVICE[level] : null,
        lines: [
            ` - Child-Pugh: ${total} баллов (класс ${cps.letter})`,
            ` - ALBI: ${albi.scoreText} (степень ${g})`,
            ` - MELD: ${meld && !meld.incomplete ? meld.score : 'не рассчитан'}`,
            ` - Признаки декомпенсации печени в анамнезе: ${
                noPriorDecompensation ? 'нет' : 'есть'}`,
            ` - Этиотропное лечение: ${etiotropicText}`,
            ` - Наличие клинически значимой портальной гипертензии (асцит, ` +
                `энцефалопатия, варикозно расширенные вены пищевода/желудка ` +
                `и/или кровотечения из них): ${portalText}`
        ]
    };
}