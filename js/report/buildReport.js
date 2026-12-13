// Сборка текста протокола из результатов расчёта. DOM не используется.

const NOT_APPLICABLE = 'не применимо';
const formatPercent = (value) => String(value).replace('.', ',') + '%';

const formatG8 = (g8) =>
    `${g8.total} (` +
    (g8.cgaRecommended
        ? 'показана комплексная гериатрическая оценка'
        : 'скрининг отрицательный') +
    ')';

    const formatCpsSurvival = (s) =>
    `выживаемость: 1 год - ${s.year1}%, 2 года - ${s.year2}%`;

export function buildBriefReport(f, r) {
    const hcc = Boolean(f.isHcc);
    const meld = hcc && r.meld && !r.meld.incomplete ? r.meld : null;

    const rows = [
        ['Баллы G8', formatG8(r.g8)],
        ['Баллы CARG', `${r.carg.total} (${r.carg.riskGroup})`],
        ['Проценты PPS', `${r.pps.total} (соответствие шкале ECOG не проводится)`],
        ['Баллы PPI', `${r.ppi.total} (ожидаемая выживаемость ${r.ppi.survival})`],
        ['Баллы Khorana', `${r.khorana.total} (${r.khorana.riskGroup})`],
        ['Баллы Caprini', `${r.caprini.total} (${r.caprini.riskGroup})`],
        ['Баллы IMDC', f.isImdc ? `${r.imdc.total} (${r.imdc.riskGroup})` : NOT_APPLICABLE],
        ['Баллы Child-Pugh', hcc
            ? `${r.cps.total} (класс ${r.cps.letter}; ${formatCpsSurvival(r.cps.survival)})`
            : NOT_APPLICABLE],
        ['Индекс ALBI', hcc && r.albi ? `${r.albi.scoreText} (grade ${r.albi.grade})` : NOT_APPLICABLE],
        ['Баллы MELD', meld
            ? `${meld.score} (ожидаемая 3-месячная летальность ${formatPercent(meld.mortality3m)})`
            : NOT_APPLICABLE],
        ['Функциональный резерв печени', hcc && r.reserve?.level
            ? `${r.reserve.level.toLowerCase()} (${r.reserve.advice})`
            : NOT_APPLICABLE]
    ];

    return ['КРАТКАЯ СВОДКА для ГОК', ...rows.map(([label, value]) => `${label}: ${value}`)]
        .join('\n');
}

export function buildReportLines(f, r) {
    const showG8 = f.age >= 70 || f.gokMode;
    const showCarg = f.age >= 65 || f.gokMode;
    const showPalliative = f.isPalliativeScenario || f.gokMode;
    const notRadicalText = 'Не применимо (пациент подлежит радикальному лечению)';

    const lines = [
        'ИСХОДНЫЕ ДАННЫЕ ПАЦИЕНТА',
        'Общие сведения',
        'Рост: ' + f.height + ' см',
        'Вес: ' + f.weight + ' кг',
        'Возраст: ' + f.age + ' ' + r.ageWord
    ];

    if (f.male) {
        lines.push('Пол: мужской');
    } else if (f.female) {
        lines.push('Пол: женский');
    }

    const labLines = [
        'Гемоглобин: ' + f.hemoglobin + ' г/л',
        'Лейкоциты: ' + f.leukocytes + ' x 10^9/л',
        'Тромбоциты: ' + f.platelets + ' x 10^9/л',
        'Креатинин: ' + f.creatinine + ' мкмоль/л'
    ];

    // Показатели функции печени — только если включена оценка Child-Pugh
    if (f.isHcc) {
        labLines.push(
            'Альбумин: ' + f.cpsAlbumin + ' г/л',
            'Билирубин: ' + f.cpsBilirubin + ' мкмоль/л',
            'МНО: ' + f.cpsInr
        );
    }

    lines.push(
        '',
        'Лабораторные показатели',
        ...labLines,
        '',
        'Расчётные показатели',
        'Индекс массы тела: ' + r.body.bmi + ' кг/м.кв. (' + r.body.bmiLabel + ')',
        `Площадь поверхности тела (Mosteller): ${r.body.bsaMosteller.toFixed(2)} м.кв.`,
        `Клиренс креатинина (Cockcroft–Gault, фактическая масса тела): ${
            r.body.clearanceCockcroftGault.toFixed(2)
        } мл/мин`,
        ''
    );

    // G8
    lines.push('G8 - СКРИНИНГ ГЕРИАТРИЧЕСКОЙ УЯЗВИМОСТИ');
    if (showG8) {
        lines.push(
            ...r.g8.lines,
            '',
            'Сумма баллов G8: ' + r.g8.total,
            'Прогностическая интерпретация (по Югай С. В. и соавт., 2022): ' +
                r.g8.toxicity.group + ':',
            ' - риск развития гематологической токсичности 3-4 степени ' +
                'в соответствующей группе исследования - ' + r.g8.toxicity.hematologic,
            ' - риск развития негематологической токсичности 3-4 степени ' +
                'в соответствующей группе исследования - ' + r.g8.toxicity.nonHematologic
        );
    } else {
        lines.push('Не применима (возраст пациента менее 70 лет)');
    }
    lines.push('');

    // CARG
    lines.push('CARG - ОЦЕНКА РИСКА ТОКСИЧНОСТИ ЛЕКАРСТВЕННОЙ ПРОТИВООПУХОЛЕВОЙ ТЕРАПИИ');
    if (showCarg) {
        lines.push(
            ...r.carg.lines,
            '',
            'Сумма баллов CARG: ' + r.carg.total,
            'Оценка риска токсичности химиотерапии по модели ' +
                'Cancer and Aging Research Group (Hurria et al., 2011): ' +
                r.carg.category
        );
    } else {
        lines.push('Не применима (возраст пациента менее 65 лет)');
    }
    lines.push('');

    // PPS
    lines.push('PPS - ШКАЛА ФУНКЦИОНАЛЬНОГО СТАТУСА В ПАЛЛИАТИВНОЙ ПОМОЩИ');
    if (showPalliative) {
        lines.push(
            ...r.pps.lines,
            '',
            'Итоговый показатель PPS (окончательная оценка врача): ' + r.pps.total + '%'
        );
    } else {
        lines.push(notRadicalText);
    }
    lines.push('');

    // PPI
    lines.push('PPI - ПАЛЛИАТИВНЫЙ ПРОГНОСТИЧЕСКИЙ ИНДЕКС');
    if (showPalliative) {
        lines.push(
            ...r.ppi.lines,
            '',
            'Сумма баллов PPI: ' + r.ppi.total,
            'Прогностическая интерпретация: ' + r.ppi.category
        );
    } else {
        lines.push(notRadicalText);
    }
    lines.push('');

    // Khorana
    lines.push(
        'ШКАЛА KHORANA - ОЦЕНКА РИСКА ВТЭО ПРИ ЛЕКАРСТВЕННОЙ ПРОТИВООПУХОЛЕВОЙ ТЕРАПИИ',
        ...r.khorana.lines,
        '',
        'Сумма баллов Khorana: ' + r.khorana.total,
        'Категория риска ВТЭО: ' + r.khorana.category,
        ''
    );

    // Caprini
    lines.push(
        'ШКАЛА CAPRINI — ОЦЕНКА РИСКА ВТЭО',
        ...r.caprini.mainLines,
        '',
        'Дополнительные факторы риска',
        ...r.caprini.extraLines,
        '',
        'Сумма баллов Caprini: ' + r.caprini.total,
        'Категория риска ВТЭО (Caprini Risk Assessment Model, версия 2013 г.): ' +
            r.caprini.category,
        ''
    );

    // IMDC
    lines.push('ШКАЛА IMDC - ОЦЕНКА ПРОГНОЗА ПРИ МЕТАСТАТИЧЕСКОМ ПОЧЕЧНО-КЛЕТОЧНОМ РАКЕ');
    if (f.isImdc) {
        lines.push(
            ...r.imdc.lines,
            '',
            'Сумма баллов IMDC: ' + r.imdc.total,
            'Группа прогноза (D. Heng, 2010 г.): ' + r.imdc.category
        );
    } else {
        lines.push('Не применимо (не почечно-клеточный рак)');
    }

    // Child-Pugh
    lines.push('');
    if (f.isHcc) {
        lines.push('ШКАЛА CHILD-PUGH - ОЦЕНКА ТЯЖЕСТИ ЦИРРОЗА ПЕЧЕНИ И ФУНКЦИОНАЛЬНОГО РЕЗЕРВА ПЕЧЕНИ');
        lines.push(
            ...r.cps.lines,
            '',
            'Сумма баллов Child-Pugh: ' + r.cps.total,
            'Класс по Child-Pugh: ' + r.cps.category
        );
    }

    // ALBI
    if (f.isHcc) {
        lines.push('');
        lines.push('ШКАЛА ALBI - ОЦЕНКА ФУНКЦИИ ПЕЧЕНИ (АЛЬБУМИН-БИЛИРУБИН)');
        lines.push(
            ...r.albi.lines,
            '',
            'Индекс ALBI: ' + r.albi.scoreText,
            'Градация (Johnson P. J. et al., 2015; Hiraoka A. et al., 2017): ' + r.albi.category
        );
    }

    // MELD (классический, UNOS)
    if (f.isHcc && r.meld) {
        lines.push('');
        lines.push('ШКАЛА MELD - ОЦЕНКА ТЯЖЕСТИ ПЕЧЁНОЧНОЙ НЕДОСТАТОЧНОСТИ');
        lines.push(...r.meld.lines);
        if (!r.meld.incomplete) {
            lines.push('', 'Расчётные баллы MELD (UNOS; Kamath P. S. et al., 2001): ' + r.meld.score);
        }
    }

    // Функциональный резерв печени
    if (f.isHcc && r.reserve) {
        lines.push('');
        lines.push('ФУНКЦИОНАЛЬНЫЙ РЕЗЕРВ ПЕЧЕНИ');
        lines.push(
            ...r.reserve.lines,
            '',
            'Функциональный резерв печени (RUSSCO 2026; D\u2019Avola D. et al., 2022): ' +
                (r.reserve.level
                    ? r.reserve.level.toLowerCase()
                    : 'не классифицируется однозначно по критериям')
        );
    }

    return lines;
}