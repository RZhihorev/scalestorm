import { getSpecialScale } from "../dom.js";

// Проверка заполненности обязательных полей перед расчётом.

const RADIO_GROUP_LABELS = {
    sex: 'Пол',

    'g8-food-intake': 'G8: потребление пищи',
    'g8-weight-loss': 'G8: потеря массы тела',
    'g8-mobility': 'G8: мобильность',
    'g8-dementia': 'G8: нейропсихологические нарушения',
    'g8-more-three-drugs': 'G8: приём лекарственных препаратов',
    'g8-self-esteem': 'G8: самооценка здоровья',

    'pps-mobility': 'PPS: передвижение',
    'pps-illness': 'PPS: активность и проявления заболевания',
    'pps-self-care': 'PPS: самообслуживание',
    'pps-food-intake': 'PPS: потребление пищи',
    'pps-consciousness': 'PPS: уровень сознания',
    'pps-total': 'PPS: итоговая оценка',

    'ppi-food-intake': 'PPI: потребление пищи',
    'ppi-swelling': 'PPI: отёки',
    'ppi-dyspnoea': 'PPI: одышка',
    'ppi-delirium': 'PPI: делирий',

    'khorana-site': 'Khorana: локализация опухоли',

    'cps-ascites': 'Child-Pugh: асцит',
    'cps-encephalopathy': 'Child-Pugh: энцефалопатия'
};

// Проверяем скрытие самого элемента и любого его родителя.
function isVisible(element) {
    for (let current = element; current; current = current.parentElement) {
        if (current.hidden) return false;

        const style = getComputedStyle(current);

        if (
            style.display === 'none' ||
            style.visibility === 'hidden' ||
            style.visibility === 'collapse'
        ) {
            return false;
        }
    }

    return true;
}

function findMissingNumberField(id, label) {
    const input = document.getElementById(id);

    if (input.value.trim() === '' || !Number.isFinite(input.valueAsNumber)) {
        return { label, element: input };
    }

    return null;
}

function findMissingRadioGroups() {
    const groups = new Map();

    document
        .querySelectorAll('input[type="radio"][name]')
        .forEach((radio) => {
            if (!radio.name || radio.matches(':disabled') || !isVisible(radio)) {
                return;
            }

            if (!groups.has(radio.name)) {
                groups.set(radio.name, []);
            }

            groups.get(radio.name).push(radio);
        });

    const missing = [];

    for (const [name, radios] of groups) {
        if (!radios.some((radio) => radio.checked)) {
            missing.push({
                label: RADIO_GROUP_LABELS[name] ?? `Выбор в группе «${name}»`,
                element: radios[0]
            });
        }
    }

    return missing;
}

export function validateRequiredFields() {
    // Порядок проверок определяет первое поле для фокуса.
    const missingFields = [
        findMissingNumberField('age', 'Возраст'),
        findMissingNumberField('height', 'Рост'),
        findMissingNumberField('weight', 'Вес'),

        findMissingNumberField('hemoglobin', 'Гемоглобин'),
        findMissingNumberField('leukocytes', 'Лейкоциты'),
        findMissingNumberField('platelets', 'Тромбоциты'),
        findMissingNumberField('creatinine', 'Креатинин'),

        ...(getSpecialScale() === 'hcc' ? [
            findMissingNumberField('cps-bilirubin', 'Child-Pugh: билирубин'),
            findMissingNumberField('cps-albumin', 'Child-Pugh: альбумин'),
            findMissingNumberField('cps-inr', 'Child-Pugh: МНО')
        ] : []),

        ...findMissingRadioGroups()
    ].filter(Boolean);

    if (missingFields.length === 0) {
        return true;
    }

    const message = missingFields.length === 1
        ? `Не заполнен обязательный параметр:\n${missingFields[0].label}`
        : 'Не заполнены обязательные параметры:\n' +
          missingFields.map((field) => `• ${field.label}`).join('\n');

    alert(message);

    const firstMissingElement = missingFields[0].element;

    firstMissingElement.scrollIntoView({
        behavior: 'auto',
        block: 'center'
    });

    firstMissingElement.focus({ preventScroll: true });

    return false;
}
