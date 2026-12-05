// Базовые элементы страницы
const gokModeCheckbox = document.getElementById('gok-mode');
const demoModeCheckbox = document.getElementById('demo-mode');

const g8Block = document.getElementById('g8-block');
const cargBlock = document.getElementById('carg-block');

const palliativeScenarioCheckbox = document.getElementById('palliative-scenario');
const ppsBlock = document.getElementById('pps-block');
const ppiBlock = document.getElementById('ppi-block');

const imdcCheckbox = document.getElementById('imdc-activator');
const imdcBlock = document.getElementById('imdc-block');

const startButton = document.getElementById('main-button');
const copyButton = document.getElementById('copy-button');

const output = document.getElementById('results-output');
const gokBriefReport = document.getElementById('gok-brief-report');
const appQuote = document.getElementById('app-quote');


// Список параметров пациента для управления элементами страницы
const ageInput = document.getElementById('age');
const male = document.getElementById('male')
const female = document.getElementById('female')

const heightInput = document.getElementById('height');
const weightInput = document.getElementById('weight');
const hemoglobinInput = document.getElementById('hemoglobin');
const erythropoetinCheckbox = document.getElementById('cbx-erythropoietin');
const leukocytesInput = document.getElementById('leukocytes');
const plateletsInput = document.getElementById('platelets');
const creatinineInput = document.getElementById('creatinine');


// Значения, которые подставляет демо-режим (name -> value радиокнопки)
const DEMO_RADIO_VALUES = [
    // G8
    ['g8-food-intake', '2'],
    ['g8-weight-loss', '3'],
    ['g8-more-three-drugs', '1'],
    ['g8-dementia', '2'],
    ['g8-self-esteem', '2'],
    ['g8-mobility', '2'],
    // PPS
    ['pps-mobility', '0'],
    ['pps-illness', '1'],
    ['pps-self-care', '0'],
    ['pps-food-intake', '0'],
    ['pps-consciousness', '0'],
    ['pps-total', '90'],
    // PPI
    ['ppi-swelling', '1'],
    ['ppi-dyspnoea', '1'],
    ['ppi-delirium', '1'],
    ['ppi-food-intake', '2']
];

function demoModeSwitch() {
    const demoMode = demoModeCheckbox.checked;

    // Определение локализации опухоли по Khorana
    const khoranaLowRisk = document.getElementById("khorana-rbt-low-risk");
    const khoranaHighRisk = document.getElementById("khorana-rbt-high-risk");

    // Учтён предварительный выбор IMDC
    if (!imdcCheckbox.checked) {
        khoranaLowRisk.checked = demoMode;
    } else {
        khoranaHighRisk.checked = true;
    }

    DEMO_RADIO_VALUES.forEach(([name, value]) => {
        document.querySelector(
            `input[name="${name}"][value="${value}"]`
        ).checked = demoMode;
    });

    // Стандартное дозирование химиотерапии для CARG
    document.getElementById("carg-standart-dosage").checked = demoMode;
}

demoModeCheckbox.addEventListener("change", demoModeSwitch);


// Быстрое заполнение необходимых полей
function fillTestData() {
    ageInput.value = '80';

    male.checked = true;
    female.checked = false;

    heightInput.value = '175';
    weightInput.value = '80';

    hemoglobinInput.value = '99';
    erythropoetinCheckbox.checked = false;

    leukocytesInput.value = '6.5';
    plateletsInput.value = '250';
    creatinineInput.value = '90';

    updateBlocksVisibility();

    document.querySelector(
        'input[name="pps-total"][value="90"]'
    ).checked = true;

    imdcPreset();
}

// Запуск быстрого заполнения необходимых полей при нажатии клавиш Alt+Q
document.addEventListener("keydown", (event) => {
    if (
        event.altKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.metaKey &&
        event.code === "KeyQ"
    ) {
        event.preventDefault();

        if (!event.repeat) {
            fillTestData();
        }
    }
});

// Видимость гериатрических и паллиативных блоков.
function updateBlocksVisibility() {
    const wasPpsHidden = ppsBlock.hidden;
    const age = ageInput.valueAsNumber;

    const gokEnabled = gokModeCheckbox.checked;
    const palliativeEnabled = palliativeScenarioCheckbox.checked;

    g8Block.hidden = !(gokEnabled || age >= 70);
    cargBlock.hidden = !(gokEnabled || age >= 65);

    const showPalliative = gokEnabled || palliativeEnabled;

    ppsBlock.hidden = !showPalliative;
    ppiBlock.hidden = !showPalliative;

    const ppsMonk = document.querySelector(
        'input[name="pps-total"][value="100"]'
    );

    if (ppsBlock.hidden) {
        ppsMonk.checked = true;
    } else if (wasPpsHidden) {
        // Сбрасываем PPS только при открытии ранее скрытого блока,
        // а не при каждом изменении возраста.
        document.querySelectorAll(
            '#pps-total input[type="radio"]'
        ).forEach((radio) => {
            radio.checked = false;
        });
    }

    // Программное изменение PPS также синхронизируем с IMDC.
    imdcPreset();
}

gokModeCheckbox.addEventListener('change', updateBlocksVisibility);
ageInput.addEventListener('input', updateBlocksVisibility);
palliativeScenarioCheckbox.addEventListener(
    'change',
    updateBlocksVisibility
);

// PPS: лучшее горизонтальное соответствие с приоритетом левых колонок
(function () {
    // Порядок = порядок колонок PPS слева направо; вес убывает слева направо
    const QUESTIONS = [
        { name: 'pps-mobility',      label: '1',             weight: 16 },
        { name: 'pps-illness',       label: '2', weight: 8 },
        { name: 'pps-self-care',     label: '3',   weight: 4 },
        { name: 'pps-food-intake',   label: '4',            weight: 2 },
        { name: 'pps-consciousness', label: '5',           weight: 1 }
    ];
    const LEVELS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

    const output = document.querySelector('.pps-reserve p');
    if (!output) return;

    function getSelections() {
        const result = [];
        for (const q of QUESTIONS) {
            const checked = document.querySelector(`input[name="${q.name}"]:checked`);
            if (!checked) return null;
            const min = Number(checked.dataset.minValue);
            const max = Number(checked.dataset.maxValue);
            if (!Number.isFinite(min) || !Number.isFinite(max)) return null;
            result.push({ ...q, min, max });
        }
        return result;
    }

    function formatLevels(levels) {
        if (levels.length === 1) return `${levels[0]}%`;
        const isContinuous = levels.every((v, i) => i === 0 || v - levels[i - 1] === 10);
        return isContinuous
            ? `${levels[0]}–${levels[levels.length - 1]}%`
            : levels.map(v => `${v}%`).join(', ');
    }

    function evaluateLevel(level, selections) {
        const matched = selections.filter(s => level >= s.min && level <= s.max);
        const unmatched = selections.filter(s => level < s.min || level > s.max);
        return {
            level,
            count: matched.length,
            weight: matched.reduce((sum, s) => sum + s.weight, 0),
            unmatched
        };
    }

    function findBestFit(selections) {
        const evaluated = LEVELS.map(l => evaluateLevel(l, selections));
        const best = evaluated.reduce((a, b) =>
            b.count > a.count || (b.count === a.count && b.weight > a.weight) ? b : a
        );
        return evaluated.filter(e => e.count === best.count && e.weight === best.weight);
    }

    function update() {
        const container = output.parentElement;   // .pps-reserve
        const selections = getSelections();

        container.classList.remove('pps-best-fit', 'pps-best-fit--partial');

        if (!selections) {
            output.innerHTML = '<b>Лучшее соответствие PPS:</b>';
            return;
        }

        const bestGroup = findBestFit(selections);
        const levels = bestGroup.map(b => b.level);
        const { count, unmatched } = bestGroup[0];
        const isPartial = unmatched.length > 0;

        container.classList.add('pps-best-fit');
        if (isPartial) container.classList.add('pps-best-fit--partial');

        let html = `<b>Лучшее соответствие PPS:</b>` +
                   `<span class="pps-best-fit__level">${formatLevels(levels)}</span>`;

        html += `<span class="pps-best-fit__details">Совпало ${count} из ${selections.length} вопросов`;
        if (isPartial) {
            html += `; не совпали: ${unmatched.map(u => u.label).join(', ')}`;
        }
        html += '</span>';

        if (isPartial) {
            html += '<span class="pps-best-fit__note">Строгое соответствие по всем вопросам необязательно: ' +
                    'при неполном совпадении приоритет за клиническим суждением.</span>';
        }

        output.innerHTML = html;
    }

    QUESTIONS.forEach(q => {
        document.querySelectorAll(`input[name="${q.name}"]`).forEach(radio => {
            radio.addEventListener('change', update);
        });
    });

    // Пересчитываем соответствие после заполнения/сброса демоданных.
    demoModeCheckbox.addEventListener('change', update);

    update();
})();

// Активация/деактивация чекбоксов Caprini, актуальных только для женщин
function capriniFemalePointsManager() {
    const capriniContraceptionHrtCheckbox = document.getElementById('caprini-contraception-hrt');
    const capriniPregnancyCheckbox = document.getElementById('caprini-pregnancy');
    const capriniObstetricsPathologyCheckbox = document.getElementById('caprini-obstetrics-pathology');

    if (male.checked) {
        capriniContraceptionHrtCheckbox.checked = false;
        capriniPregnancyCheckbox.checked = false;
        capriniObstetricsPathologyCheckbox.checked = false;

        capriniContraceptionHrtCheckbox.disabled = true;
        capriniPregnancyCheckbox.disabled = true;
        capriniObstetricsPathologyCheckbox.disabled = true;
    } else if (female.checked) {
        capriniContraceptionHrtCheckbox.disabled = false;
        capriniPregnancyCheckbox.disabled = false;
        capriniObstetricsPathologyCheckbox.disabled = false;
    }
}

male.addEventListener('change', capriniFemalePointsManager);
female.addEventListener('change', capriniFemalePointsManager);

// Автоматическая отметка и блокировка чекбоксов IMDC.
function imdcPreset() {
    const ppsSelected = document.querySelector(
        'input[name="pps-total"]:checked'
    );

    // Если PPS не выбран, используем NaN, не прерывая функцию.
    const ppsTotal = ppsSelected
        ? Number(ppsSelected.value)
        : NaN;

    // Для пустых числовых полей valueAsNumber возвращает NaN.
    const hemoglobin = hemoglobinInput.valueAsNumber;
    const platelets = plateletsInput.valueAsNumber;

    const setAutomaticFlag = (id, condition) => {
        const checkbox = document.getElementById(id);

        checkbox.checked = condition;
        checkbox.disabled = condition;
    };

    setAutomaticFlag(
        'imdc-hemoglobin',
        Number.isFinite(hemoglobin) && hemoglobin <= 100
    );

    setAutomaticFlag(
        'imdc-platelets',
        Number.isFinite(platelets) && platelets > 400
    );

    setAutomaticFlag(
        'imdc-karnovsky',
        Number.isFinite(ppsTotal) && ppsTotal < 80
    );
}

// Обновление непосредственно при вводе и при подтверждении изменения
[hemoglobinInput, plateletsInput].forEach((input) => {
    input.addEventListener('input', imdcPreset);
    input.addEventListener('change', imdcPreset);
});

// Обновление при выборе итогового PPS
document.querySelectorAll('input[name="pps-total"]').forEach((radio) => {
    radio.addEventListener('change', imdcPreset);
});

// Скрытие/показ IMDC блока в зависимости от потребности
function toggleImdcBlock() {
    imdcBlock.hidden = !imdcCheckbox.checked;
    imdcPreset();

    document.getElementById("khorana-rbt-high-risk").checked = true;
    document.getElementById("carg-gi-gu-cancer").checked = true;
}

imdcCheckbox.addEventListener('change', toggleImdcBlock);

function validateRequiredFields() {
    const missingFields = [];

    // Проверяем скрытие самого элемента и любого его родителя.
    function isVisible(element) {
    for (
        let current = element;
        current;
        current = current.parentElement
    ) {
        if (current.hidden) return false;

        const style = getComputedStyle(current);

        if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.visibility === "collapse"
        ) {
        return false;
        }
    }

    return true;
    }

    function checkVisibleRadioGroups() {
    const labels = {
        sex: "Пол",

        "g8-food-intake": "G8: потребление пищи",
        "g8-weight-loss": "G8: потеря массы тела",
        "g8-mobility": "G8: мобильность",
        "g8-dementia": "G8: нейропсихологические нарушения",
        "g8-more-three-drugs": "G8: приём лекарственных препаратов",
        "g8-self-esteem": "G8: самооценка здоровья",

        "pps-mobility": "PPS: передвижение",
        "pps-illness": "PPS: активность и проявления заболевания",
        "pps-self-care": "PPS: самообслуживание",
        "pps-food-intake": "PPS: потребление пищи",
        "pps-consciousness": "PPS: уровень сознания",
        "pps-total": "PPS: итоговая оценка",

        "ppi-food-intake": "PPI: потребление пищи",
        "ppi-swelling": "PPI: отёки",
        "ppi-dyspnoea": "PPI: одышка",
        "ppi-delirium": "PPI: делирий",

        "khorana-site": "Khorana: локализация опухоли",
    };

    const groups = new Map();

    document
        .querySelectorAll('input[type="radio"][name]')
        .forEach((radio) => {
        if (
            !radio.name ||
            radio.matches(":disabled") ||
            !isVisible(radio)
        ) {
            return;
        }

        if (!groups.has(radio.name)) {
            groups.set(radio.name, []);
        }

        groups.get(radio.name).push(radio);
        });

    for (const [name, radios] of groups) {
        if (!radios.some((radio) => radio.checked)) {
        missingFields.push({
            label: labels[name] ?? `Выбор в группе «${name}»`,
            element: radios[0],
        });
        }
    }
    }

    function checkNumberField(id, label) {
        const input = document.getElementById(id);

        if (
            input.value.trim() === "" ||
            !Number.isFinite(input.valueAsNumber)
        ) {
            missingFields.push({
                label,
                element: input
            });
        }
    }

    // Порядок проверок определяет первое поле для фокуса.
    checkNumberField("age", "Возраст");
    checkNumberField("height", "Рост");
    checkNumberField("weight", "Вес");

    checkNumberField("hemoglobin", "Гемоглобин");
    checkNumberField("leukocytes", "Лейкоциты");
    checkNumberField("platelets", "Тромбоциты");
    checkNumberField("creatinine", "Креатинин");

    checkVisibleRadioGroups();

    if (missingFields.length === 0) {
        return true;
    }

    const message = missingFields.length === 1
        ? `Не заполнен обязательный параметр:\n${missingFields[0].label}`
        : "Не заполнены обязательные параметры:\n" +
          missingFields.map(field => `• ${field.label}`).join("\n");

    alert(message);

    const firstMissingElement = missingFields[0].element;

    firstMissingElement.scrollIntoView({
        behavior: "auto",
        block: "center"
    });

    firstMissingElement.focus({ preventScroll: true });

    return false;
}

// ============================================================
// Расчёт шкал и формирование отчёта
// Структура: чтение формы -> расчёт (чистые функции) -> сборка текста
// ============================================================

// ---------- Вспомогательные функции ----------

// Числовое значение выбранной радиокнопки.
// Если ничего не выбрано, возвращаем NaN вместо ошибки.
function getRadioNumber(name) {
    const selected = document.querySelector(
        `input[type="radio"][name="${CSS.escape(name)}"]:checked`
    );

    return selected ? Number(selected.value) : NaN;
}

// Склонение слова «балл»: 1 балл, 2–4 балла, 0 и 5+ баллов.
function pointsWord(points) {
    if (points === 1) return 'балл';
    if (points >= 2 && points <= 4) return 'балла';
    return 'баллов';
}

// Ответ для бинарного пункта шкалы: «да (N балла)» / «нет (0 баллов)».
function yesNoAnswer(isYes, points) {
    return isYes
        ? `да (${points} ${pointsWord(points)})`
        : 'нет (0 баллов)';
}

// Склонение слова «год» после возраста.
function getAgeWord(age) {
    const lastTwoDigits = age % 100;
    const lastDigit = age % 10;

    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'лет';
    if (lastDigit === 1) return 'год';
    if (lastDigit >= 2 && lastDigit <= 4) return 'года';
    return 'лет';
}

const sumScores = (items) => items.reduce((sum, item) => sum + item.score, 0);

// ---------- Справочные данные шкал ----------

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

// G8
const G8_FOOD_INTAKE_ANSWERS = [
    'выраженное снижение (0 баллов)',
    'умеренное снижение (1 балл)',
    'снижения не было (2 балла)'
];
const G8_WEIGHT_LOSS_ANSWERS = [
    'более 3 кг (0 баллов)',
    'пациент не знает (1 балл)',
    'от 1 до 3 кг (2 балла)',
    'потери массы не было (3 балла)'
];
const G8_MOBILITY_ANSWERS = [
    'прикован к постели или креслу (0 баллов)',
    'может встать с постели/кресла, но не выходит из дома (1 балл)',
    'выходит из дома (2 балла)'
];
const G8_DEMENTIA_ANSWERS = [
    'тяжелая деменция или депрессия (0 баллов)',
    'лёгкая деменция (1 балл)',
    'психологических проблем нет (2 балла)'
];
const G8_BMI_LABELS = [
    '(менее 19 кг/м.кв.; 0 баллов)',
    '(от 19 до 20,99 кг/м.кв.; 1 балл)',
    '(от 21 до 22,99 кг/м.кв.; 2 балла)',
    '(23 кг/м.кв. и более; 3 балла)'
];
const G8_MORE_THREE_DRUGS_ANSWERS = [
    'да (0 баллов)',
    'нет (1 балл)'
];
const G8_SELF_ESTEEM_ANSWERS = [
    'хуже (0 баллов)',
    'затрудняется ответить (1 балл)',
    'такое же (2 балла)',
    'лучше (3 балла)'
];
const G8_AGE_LABELS = [
    '(более 85 лет; 0 баллов)',
    '(от 80 до 85 лет; 1 балл)',
    '(менее 80 лет; 2 балла)'
];
const G8_TOXICITY_LOW_SCORE = {
    group: 'менее 14 баллов',
    hematologic: '43,0%',
    nonHematologic: '50,6%'
};
const G8_TOXICITY_HIGH_SCORE = {
    group: '14 баллов и более',
    hematologic: '25,9%',
    nonHematologic: '24,1%'
};

// CARG: бинарные пункты (номер в протоколе, id чекбокса, баллы, текст)
const CARG_BINARY_ITEMS = [
    {
        number: 2,
        id: 'carg-gi-gu-cancer',
        points: 2,
        text: 'Гастроинтестинальная или генитоуретральная локализация опухоли'
    },
    {
        number: 3,
        id: 'carg-standart-dosage',
        points: 2,
        text: 'Стандартное дозирование химиотерапии (без редукции)'
    },
    {
        number: 4,
        id: 'carg-polytherapy',
        points: 2,
        text: 'Более одного противоопухолевого препарата'
    },
    {
        number: 7,
        id: 'carg-hearing-loss',
        points: 2,
        text: 'Сниженный слух или глухота'
    },
    {
        number: 8,
        id: 'carg-falls',
        points: 3,
        text: 'Падения за последние 6 месяцев'
    },
    {
        number: 9,
        id: 'carg-grugs-intake-with-help',
        points: 1,
        text: 'Прием лекарств с посторонней помощью'
    },
    {
        number: 10,
        id: 'carg-no-one-block-walking',
        points: 2,
        text: 'Состояние здоровья ограничивает ходьбу на 1 квартал'
    },
    {
        number: 11,
        id: 'carg-social-activity-loss',
        points: 1,
        text: 'Снижение социальной активности из-за ' +
            'состояния физического или эмоционального здоровья ' +
            '(ограничения возникают по меньшей мере иногда)'
    }
];
const CARG_TOTAL_SCORE_LABELS = [
    '0-5 баллов:\n - низкий риск;\n - вероятность токсичности 3-5 степени - 30%',
    '6-9 баллов:\n - умеренный риск;\n - вероятность токсичности 3-5 степени - 52%',
    '10 и более баллов:\n - высокий риск;\n - вероятность токсичности 3-5 степени - 83%'
];

// PPS
const PPS_MOBILITY_ANSWERS = [
    'полноценная',
    'снижена',
    'преимущественно сидит/лежит',
    'преимущественно лежит',
    'прикован к постели',
    'смерть'
];
const PPS_ILLNESS_ANSWERS = [
    'нормальная деятельность и работоспособность, нет признаков заболевания',
    'нормальная деятельность и работоспособность, заметны некоторые признаки заболевания',
    'нормальная деятельность требует усилий, заметны некоторые признаки заболевания',
    'неспособность к профессиональной деятельности/работе, серьёзные признаки заболевания',
    'неспособность заниматься хобби и выполнять работу по дому, серьёзные признаки заболевания',
    'полная нетрудособность, распространённый патологический процесс',
    'неспособность к большинству видов деятельности, распространённый патологический процесс',
    'неспособность к какой-либо деятельности, распространённый патологический процесс'
];
const PPS_SELF_CARE_ANSWERS = [
    'полное',
    'периодически необходима помощь',
    'необходима значительная помощь',
    'помощь необходима большую часть времени',
    'необходима постоянная помощь'
];
const PPS_FOOD_INTAKE_ANSWERS = [
    'в норме',
    'в норме или сокращен',
    'только пьёт маленькими глотками',
    'только уход за полостью рта'
];
const PPS_CONSCIOUSNESS_ANSWERS = [
    'ясное сознание',
    'ясное или спутанность сознания',
    'ясное или присутствует вялость +/- спутанность сознания',
    'вялость или кома +/- спутанность сознания'
];

// PPI
const PPI_PPS_ANSWERS = [
    '(60% и выше; 0 баллов)',
    '(от 30% до 50% включительно; 2,5 балла)',
    '(от 10 до 20% включительно; 4 балла)'
];
const PPI_FOOD_INTAKE_SCORES = [2.5, 1, 0];
const PPI_FOOD_INTAKE_ANSWERS = [
    'несколько глотков или ложек пищи/жидкости за прием (2,5 балла)',
    'снижен, но больше нескольких глотков/ложек за приём (1 балл)',
    'нормальный (0 баллов)'
];
const PPI_SWELLING_SCORES = [1, 0];
const PPI_SWELLING_ANSWERS = ['да (1 балл)', 'нет (0 баллов)'];
const PPI_DYSPNOEA_SCORES = [3.5, 0];
const PPI_DYSPNOEA_ANSWERS = ['да (3,5 балла)', 'нет (0 баллов)'];
const PPI_DELIRIUM_SCORES = [4, 0];
const PPI_DELIRIUM_ANSWERS = ['да (4 балла)', 'нет (0 баллов)'];
const PPI_TOTAL_SCORE_LABELS = [
    '4 балла и меньше (низкий риск)',
    '5-6 баллов (умеренный риск)',
    'более 6 баллов (высокий риск)'
];

// Khorana
const KHORANA_SITE_ANSWERS = [
    'низкий риск (молочная железа, колоректальный рак, голова и шея, прочие нозологии; 0 баллов)',
    'высокий риск (лёгкое, лимфома, гинекология, урология исключая простату; 1 балл)',
    'очень высокий риск (желудок, поджелудочная железа; 2 балла)'
];
const KHORANA_PLATELETS_ANSWERS = [
    '(менее 350 * 10^9/л; 0 баллов)',
    '(350 * 10^9/л и более; 1 балл)'
];
const KHORANA_HEMOGLOBIN_ANSWERS = ['(100 г/л и выше', '(менее 100 г/л'];
const KHORANA_ERYTHROPOIETIN_ANSWERS = [
    'эритропоэтин не получает',
    'эритропоэтин получает'
];
const KHORANA_ERY_HEM_ANSWERS = ['0 баллов)', '1 балл)'];
const KHORANA_LEUKOCYTES_ANSWERS = [
    '(менее или 11 * 10^9/л; 0 баллов)',
    '(более 11 * 10^9/л и более; 1 балл)'
];
const KHORANA_BMI_ANSWERS = [
    '(до 35 кг/м.кв.; 0 баллов)',
    '(35 кг/м.кв. и более; 1 балл)'
];
const KHORANA_TOTAL_SCORE_LABELS = [
    'низкий риск (частота ВТЭО 0,3% - 0,8% в исходном исследовании при медиане наблюдения 2,5 месяца)',
    'промежуточный риск (частота ВТЭО 1,8% - 2,0% в исходном исследовании при медиане наблюдения 2,5 месяца)',
    'высокий риск (частота ВТЭО 6,7% - 7,1% в исходном исследовании при медиане наблюдения 2,5 месяца)'
];

// Caprini. Пункты с evaluate считаются по возрасту/ИМТ, остальные — по чекбоксу.
// Номер пункта в протоколе = позиция в массиве (основной список, затем дополнительный).
const CAPRINI_MAIN_ITEMS = [
    {
        text: 'Возраст 41 - 60 лет',
        evaluate: (f) => {
            if (f.age < 41) return { score: 0, answer: 'нет (возраст менее 41 года; 0 баллов)' };
            if (f.age < 61) return { score: 1, answer: 'да (1 балл)' };
            return { score: 0, answer: 'нет (возраст более 60 лет; 0 баллов)' };
        }
    },
    { id: 'caprini-foot-swelling', points: 1, text: 'Отёк нижних конечностей' },
    { id: 'caprini-varicose-veins', points: 1, text: 'Варикозные вены' },
    {
        text: 'Индекс массы тела более 25 кг/м.кв.',
        evaluate: (f, a) => a.bmi > 25
            ? { score: 1, answer: `да (ИМТ ${a.bmi} кг/м.кв.; 1 балл)` }
            : { score: 0, answer: `нет (ИМТ ${a.bmi} кг/м.кв.; 0 баллов)` }
    },
    { id: 'caprini-small-surgery', points: 1, text: 'Малое хирургическое вмешательство' },
    { id: 'caprini-sepsis', points: 1, text: 'Сепсис (давностью до 1 месяца)' },
    { id: 'caprini-lung-disease', points: 1, text: 'Серьёзное заболевание лёгких (в том числе пневмония давностью до 1 месяца)' },
    { id: 'caprini-contraception-hrt', points: 1, text: 'Приём оральных контрацептивов, заместительная гормонотерапия' },
    { id: 'caprini-pregnancy', points: 1, text: 'Беременность и послеродовой период (до 1 месяца)' },
    { id: 'caprini-obstetrics-pathology', points: 1, text: 'В анамнезе: необъяснимые мертворождения, выкидыши (3 и более), преждевременные роды с токсикозом или задержка внутриутробного развития' },
    { id: 'captini-myocardial-infarction', points: 1, text: 'Острый инфаркт миокарда' },
    { id: 'caprini-heart-failure', points: 1, text: 'Хроническая сердечная недостаточность (давностью до 1 месяца)' },
    { id: 'caprini-bed-rest', points: 1, text: 'Постельный режим у нехирургического пациента' },
    { id: 'caprini-inflammed-bowel', points: 1, text: 'Воспалительные заболевания толстой кишки в анамнезе' },
    { id: 'caprini-big-surgery-story', points: 1, text: 'Большое хирургическое вмешательство давностью до 1 месяца в анамнезе' },
    { id: 'caprini-copd', points: 1, text: 'Хроническая обструктивная болезнь лёгких' },
    {
        text: 'Возраст 61 - 74 года',
        evaluate: (f) => {
            if (f.age < 61) return { score: 0, answer: 'нет (возраст менее 61 года; 0 баллов)' };
            if (f.age < 75) return { score: 2, answer: 'да (2 балла)' };
            return { score: 0, answer: 'нет (возраст более 74 лет; 0 баллов)' };
        }
    },
    { id: 'caprini-arthro-surgery', points: 2, text: 'Артроскопическая хирургия' },
    { id: 'caprini-oncology', points: 2, text: 'Злокачественное новообразование' },
    { id: 'caprini-laparo-surgery', points: 2, text: 'Лапароскопическое вмешательство (длительностью более 45 минут)' },
    { id: 'caprini-bed-rest-long', points: 2, text: 'Постельный режим более 72 часов' },
    { id: 'caprini-limb-immobilization', points: 2, text: 'Иммобилизация конечности (давностью до 1 месяца)' },
    { id: 'caprini-cath-cent-veins', points: 2, text: 'Катетеризация центральных вен' },
    { id: 'caprini-big-surgery', points: 2, text: 'Большое хирургическое вмешательство (длительностью более 45 минут)' },
    {
        text: 'Возраст 75 лет и более',
        evaluate: (f) => f.age >= 75
            ? { score: 3, answer: 'да (3 балла)' }
            : { score: 0, answer: 'нет (возраст менее 75 лет; 0 баллов)' }
    },
    { id: 'caprini-ve-of-patient', points: 3, text: 'Личный анамнез ВТЭО' },
    { id: 'caprini-ve-in-family', points: 3, text: 'Семейный анамнез ВТЭО' },
    { id: 'caprini-leiden-mutation', points: 3, text: 'Мутация типа Лейден' },
    { id: 'caprini-prothrombin-mutation', points: 3, text: 'Мутация протромбина 20210А' },
    { id: 'caprini-high-homocysteine', points: 3, text: 'Гипергомоцистеинемия' },
    { id: 'caprini-heparin-and-thrombocytopenia', points: 3, text: 'Гепарининдуцированная тромбоцитопения' },
    { id: 'caprini-cardiolipin-antibody', points: 3, text: 'Повышенный уровень антител к кардиолипину' },
    { id: 'caprini-lupus-anticoagulant', points: 3, text: 'Волчаночный антикоагулянт' },
    { id: 'caprini-stroke', points: 5, text: 'Инсульт (давностью до 1 месяца)' },
    { id: 'caprini-polytrauma', points: 5, text: 'Множественная травма (давностью до 1 месяца)' },
    { id: 'caprini-endoprothesis', points: 5, text: 'Эндопротезирование крупных суставов' },
    { id: 'caprini-femur-and-tibia-fracture', points: 5, text: 'Перелом костей бедра и голени (давностью до 1 месяца)' },
    { id: 'caprini-paralysis', points: 5, text: 'Травма спинного мозга/паралич (давностью до 1 месяца)' }
];
const CAPRINI_EXTRA_ITEMS = [
    {
        text: 'Морбидное ожирение (ИМТ > 40 кг/м.кв.)',
        evaluate: (f, a) => a.bmi > 40
            ? { score: 1, answer: `да (ИМТ ${a.bmi} кг/м.кв.; 1 балл)` }
            : { score: 0, answer: `нет (ИМТ ${a.bmi} кг/м.кв.; 0 баллов)` }
    },
    { id: 'caprini-smoking', points: 1, text: 'Курение (за последний месяц)' },
    { id: 'caprini-diabetes', points: 1, text: 'Диабет с потребностью в инсулине' },
    { id: 'caprini-chemotherapy', points: 1, text: 'Химиотерапия (за последний месяц)' },
    { id: 'caprini-blood-transfusion', points: 1, text: 'Переливание крови (за последний месяц)' },
    { id: 'caprini-another-thrombophilia', points: 3, text: 'Прочие тромбофилии' },
    { id: 'caprini-great-surgery', points: 1, text: 'Продолжительность операции более 2-х часов (за исключением эндопротезирования крупных суставов)' }
];
const CAPRINI_TOTAL_SCORE_LABELS = [
    'низкий риск',
    'умеренный риск',
    'высокий риск',
    'очень высокий риск'
];

// IMDC
const IMDC_ITEMS = [
    { id: 'imdc-karnovsky', text: 'Общее состояние по шкале Карновского 70% и ниже' },
    { id: 'imdc-one-year', text: 'Время от постановки диагноза до начала лекарственного лечения менее 1 года' },
    { id: 'imdc-hemoglobin', text: 'Гемоглобин ниже нижней границы нормы' },
    { id: 'imdc-calcium', text: 'Скорректированный кальций выше верхней границы нормы' },
    { id: 'imdc-neutrophils', text: 'Абсолютное число нейтрофилов выше верхней границы нормы' },
    { id: 'imdc-platelets', text: 'Число тромбоцитов выше верхней границы нормы' }
];
const IMDC_TOTAL_SCORE_LABELS = [
    'благоприятный прогноз (0 баллов)',
    'промежуточный прогноз (1-2 балла)',
    'неблагоприятный прогноз (3 и более баллов)'
];

// ---------- Чтение формы ----------

// Единственное место, где расчёт читает DOM.
// flag(id) — состояние чекбокса, radio(name) — число из выбранной радиокнопки.
function readForm() {
    const numberValue = (id) => document.getElementById(id).valueAsNumber;
    const flag = (id) => document.getElementById(id).checked;

    return {
        gokMode: gokModeCheckbox.checked,
        isPalliativeScenario: palliativeScenarioCheckbox.checked,
        isImdc: imdcCheckbox.checked,

        age: numberValue('age'),
        height: numberValue('height'),
        weight: numberValue('weight'),
        hemoglobin: numberValue('hemoglobin'),
        leukocytes: numberValue('leukocytes'),
        platelets: numberValue('platelets'),
        creatinine: numberValue('creatinine'),
        erythropoietin: flag('cbx-erythropoietin'),
        male: flag('male'),
        female: flag('female'),

        flag,
        radio: getRadioNumber
    };
}

// ---------- Антропометрия и клиренс ----------

function calculateBodyMetrics(f) {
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

// ---------- G8 ----------

function calculateG8(f, body, ageWord) {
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
        toxicity: total < 14 ? G8_TOXICITY_LOW_SCORE : G8_TOXICITY_HIGH_SCORE
    };
}

// ---------- CARG ----------

function calculateCarg(f, body, ageWord) {
    const binaryItems = CARG_BINARY_ITEMS.map((item) => {
        const isYes = f.flag(item.id);

        return {
            number: item.number,
            score: isYes ? item.points : 0,
            line: `${item.number}. ${item.text}: ${yesNoAnswer(isYes, item.points)}`
        };
    });
    const binaryByNumber = (number) =>
        binaryItems.find((item) => item.number === number);

    const isOlder = f.age >= 72;
    const ageItem = {
        score: isOlder ? 2 : 0,
        line: '1. Возраст: ' + f.age + ' ' + ageWord + ' ' +
            (isOlder ? '(72 года и более; 2 балла)' : '(менее 72 лет; 0 баллов)')
    };

    // Гемоглобин: пороги зависят от пола.
    let hemoglobinItem;
    if (f.male) {
        const isLow = f.hemoglobin < 110;
        hemoglobinItem = {
            score: isLow ? 3 : 0,
            text: isLow
                ? 'мужской пол, концентрация гемоглобина менее 110 г/л; 3 балла'
                : 'мужской пол, концентрация гемоглобина 110 г/л и выше; 0 баллов'
        };
    } else if (f.female) {
        const isLow = f.hemoglobin < 100;
        hemoglobinItem = {
            score: isLow ? 3 : 0,
            text: isLow
                ? 'женский пол, концентрация гемоглобина менее 100 г/л; 3 балла'
                : 'женский пол, концентрация гемоглобина 100 г/л и выше; 0 баллов'
        };
    }
    hemoglobinItem.line =
        '5. Гемоглобин: ' + f.hemoglobin + ' г/л (' + hemoglobinItem.text + ')';

    const isLowClearance = body.clearanceJelliffeAbs < 34;
    const clearanceItem = {
        score: isLowClearance ? 3 : 0,
        line:
            '6. Клиренс креатинина, формула Jelliffe, с использованием идеальной массы тела (' +
            body.idealWeight.toFixed(2) + ' кг, формула Devine): ' +
            body.clearanceJelliffeAbs.toFixed(2) + ' мл/мин ' +
            (isLowClearance ? '(менее 34 мл/мин; 3 балла)' : '(34 мл/мин и выше; 0 баллов)')
    };

    const items = [ageItem, hemoglobinItem, clearanceItem, ...binaryItems];
    const total = sumScores(items);

    const categoryIndex = total < 6 ? 0 : total < 10 ? 1 : 2;

    // Порядок строк = порядок номеров в протоколе.
    const lines = [
        ageItem.line,
        binaryByNumber(2).line,
        binaryByNumber(3).line,
        binaryByNumber(4).line,
        hemoglobinItem.line,
        clearanceItem.line,
        ...[7, 8, 9, 10, 11].map((number) => binaryByNumber(number).line)
    ];

    return { lines, total, category: CARG_TOTAL_SCORE_LABELS[categoryIndex] };
}

// ---------- PPS и PPI ----------

function calculatePps(f) {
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

function calculatePpi(f, ppsTotal) {
    let ppsScore;
    let ppsIndex;
    if (ppsTotal >= 60) {
        ppsScore = 0;
        ppsIndex = 0;
    } else if (ppsTotal >= 30 && ppsTotal <= 50) {
        ppsScore = 2.5;
        ppsIndex = 1;
    } else if (ppsTotal >= 10 && ppsTotal <= 20) {
        ppsScore = 4;
        ppsIndex = 2;
    }

    const foodIntake = f.radio('ppi-food-intake');
    const swelling = f.radio('ppi-swelling');
    const dyspnoea = f.radio('ppi-dyspnoea');
    const delirium = f.radio('ppi-delirium');

    const total =
        ppsScore +
        PPI_FOOD_INTAKE_SCORES[foodIntake] +
        PPI_SWELLING_SCORES[swelling] +
        PPI_DYSPNOEA_SCORES[dyspnoea] +
        PPI_DELIRIUM_SCORES[delirium];

    const categoryIndex = total <= 4 ? 0 : total <= 6 ? 1 : 2;

    const lines = [
        '1. Значение PPS: ' + ppsTotal + '% ' + PPI_PPS_ANSWERS[ppsIndex],
        '2. Приём пищи: ' + PPI_FOOD_INTAKE_ANSWERS[foodIntake],
        '3. Отёки: ' + PPI_SWELLING_ANSWERS[swelling],
        '4. Одышка в покое: ' + PPI_DYSPNOEA_ANSWERS[dyspnoea],
        '5. Делирий по критериям DSM-IV: ' + PPI_DELIRIUM_ANSWERS[delirium]
    ];

    return { lines, total, category: PPI_TOTAL_SCORE_LABELS[categoryIndex] };
}

// ---------- Khorana ----------

function calculateKhorana(f, body) {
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

    return { lines, total, category: KHORANA_TOTAL_SCORE_LABELS[categoryIndex] };
}

// ---------- Caprini ----------

// Оценивает список пунктов; нумерация продолжается с startNumber.
function evaluateCapriniItems(items, startNumber, f, body) {
    return items.map((item, index) => {
        let result;
        if (item.evaluate) {
            result = item.evaluate(f, body);
        } else {
            const isYes = f.flag(item.id);
            result = {
                score: isYes ? item.points : 0,
                answer: yesNoAnswer(isYes, item.points)
            };
        }

        return {
            score: result.score,
            line: `${startNumber + index}. ${item.text}: ${result.answer}`
        };
    });
}

function calculateCaprini(f, body) {
    const mainItems = evaluateCapriniItems(CAPRINI_MAIN_ITEMS, 1, f, body);
    const extraItems = evaluateCapriniItems(
        CAPRINI_EXTRA_ITEMS,
        CAPRINI_MAIN_ITEMS.length + 1,
        f,
        body
    );

    const total = sumScores(mainItems) + sumScores(extraItems);
    const categoryIndex = total < 2 ? 0 : total < 3 ? 1 : total < 5 ? 2 : 3;

    return {
        mainLines: mainItems.map((item) => item.line),
        extraLines: extraItems.map((item) => item.line),
        total,
        category: CAPRINI_TOTAL_SCORE_LABELS[categoryIndex]
    };
}

// ---------- IMDC ----------

function calculateImdc(f) {
    const items = IMDC_ITEMS.map((item, index) => {
        const isYes = f.flag(item.id);

        return {
            score: isYes ? 1 : 0,
            line: `${index + 1}. ${item.text}: ${yesNoAnswer(isYes, 1)}`
        };
    });

    const total = sumScores(items);
    const categoryIndex = total === 0 ? 0 : total < 3 ? 1 : 2;

    return {
        lines: items.map((item) => item.line),
        total,
        category: IMDC_TOTAL_SCORE_LABELS[categoryIndex]
    };
}

// ---------- Сводный расчёт ----------

function calculateAll(f) {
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
        imdc: calculateImdc(f)
    };
}

// ---------- Сборка текста ----------

function buildBriefReport(f, r) {
    return (
        'КРАТКАЯ СВОДКА для ГОК\n' +
        'Баллы G8: ' + r.g8.total + '\n' +
        'Баллы CARG: ' + r.carg.total + '\n' +
        'Проценты PPS: ' + r.pps.total + '\n' +
        'Баллы PPI: ' + r.ppi.total + '\n' +
        'Баллы Khorana: ' + r.khorana.total + '\n' +
        'Баллы Caprini: ' + r.caprini.total + '\n' +
        'Баллы IMDC: ' + (f.isImdc ? r.imdc.total : 'не применимо')
    );
}

function buildReportLines(f, r) {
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

    lines.push(
        '',
        'Лабораторные показатели',
        'Гемоглобин: ' + f.hemoglobin + ' г/л',
        'Лейкоциты: ' + f.leukocytes + ' x 10^9/л',
        'Тромбоциты: ' + f.platelets + ' x 10^9/л',
        'Креатинин: ' + f.creatinine + ' мкмоль/л',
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

    return lines;
}

// ---------- Основной сценарий ----------

// Особые ответы PPS: 0% или «смерть». Возвращает true, если показано сообщение.
function showPpsEasterEgg() {
    const isPpsZero = !ppsBlock.hidden && document.querySelector(
        'input[name="pps-total"][value="0"]'
    )?.checked === true;

    const isPpsDeath = !ppsBlock.hidden && document.querySelector(
        'input[name="pps-mobility"][value="5"]'
    )?.checked === true;

    if (!isPpsZero && !isPpsDeath) {
        return false;
    }

    let message;

    if (isPpsZero && isPpsDeath) {
        message =
            'Выбраны PPS 0% и ответ «смерть» в первом вопросе PPS.';
    } else if (isPpsDeath) {
        message =
            'В первом вопросе PPS выбран ответ «смерть».';
    } else {
        message =
            'Выбран итоговый показатель PPS 0%.';
    }

    output.textContent =
        message + '\n\n' +
        'Пациента оценивать уже поздно.\n\n' +
        'Но можно оценить Вас:\n' +
        ' - уровень любопытства - 100%\n' +
        ' - чувство юмора - 0,00000001%\n\n' +
        'Больше так не делай.\n' +
        'С уважением, Автор.';

    // Убираем сводку от предыдущего расчёта.
    gokBriefReport.textContent = '';
    gokBriefReport.hidden = true;

    copyButton.disabled = false;

    if (appQuote) {
        appQuote.hidden = true;
    }

    return true;
}

// Функция формирования отчёта (ОСНОВНАЯ ФУНКЦИЯ)
function showCalculationTest() {
    if (!validateRequiredFields()) {
        return;
    }

    // Особые варианты PPS проверяем до расчёта остальных шкал.
    if (showPpsEasterEgg()) {
        return;
    }

    imdcPreset();

    const form = readForm();
    const results = calculateAll(form);

    if (form.gokMode) {
        gokBriefReport.hidden = false;
        gokBriefReport.style.whiteSpace = 'pre-line';
        gokBriefReport.textContent = buildBriefReport(form, results);
    } else {
        gokBriefReport.hidden = true;
    }

    output.textContent = buildReportLines(form, results).join('\n');
    copyButton.disabled = false;

    if (appQuote) {
        appQuote.hidden = false;
    }
}

// Функция копирования отчёта
const originalCopyText = copyButton?.textContent;
let resetTimer;

async function copyOutput() {
    let title = 'ПРОТОКОЛ РАСЧЁТА КЛИНИЧЕСКИХ ШКАЛ';
    let report = output.textContent.trim();

    await navigator.clipboard.writeText(`${title}\n\n${report}`);

    copyButton.textContent = 'Скопировано!';

    clearTimeout(resetTimer);

    resetTimer = setTimeout(() => {
        copyButton.textContent = originalCopyText;
    }, 2000);
}

// Подключение обработчиков
if (startButton) {
    startButton.addEventListener('click', showCalculationTest);
}

if (copyButton) {
    copyButton.addEventListener('click', copyOutput);
}

// Метаданные приложения
const APP_INFO = Object.freeze({
    name: "Scalestorm",
    version: "0.9.6",
    author: "Жихорев Р. С.",
    buildDate: "2026-12-04"
});

function renderAppInfo() {
    document.querySelectorAll("[data-app-version]").forEach((element) => {
        element.textContent = `v${APP_INFO.version}`;
    });

    document.querySelectorAll("[data-app-version-number]").forEach((element) => {
        element.textContent = APP_INFO.version;
    });

    document.querySelectorAll("[data-app-author]").forEach((element) => {
        element.textContent = APP_INFO.author;
    });

    // Формат YYYY-MM-DD → DD.MM.YYYY, без пересчёта часового пояса.
    const [year, month, day] = APP_INFO.buildDate.split("-");
    const formattedDate = `${day}.${month}.${year}`;

    document.querySelectorAll("[data-app-build-date]").forEach((element) => {
        element.dateTime = APP_INFO.buildDate;
        element.textContent = formattedDate;
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderAppInfo, {
        once: true
    });
} else {
    renderAppInfo();
}