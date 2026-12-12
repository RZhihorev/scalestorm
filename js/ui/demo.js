import {
    demoModeCheckbox, getSpecialScale, ageInput, male, female, heightInput, weightInput,
    hemoglobinInput, erythropoetinCheckbox, leukocytesInput, plateletsInput, creatinineInput
} from '../dom.js';
import { updateBlocksVisibility } from './visibility.js';
import { imdcPreset } from './imdc.js';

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

export function demoModeSwitch() {
    const demoMode = demoModeCheckbox.checked;

    // Определение локализации опухоли по Khorana
    const khoranaLowRisk = document.getElementById("khorana-rbt-low-risk");
    const khoranaHighRisk = document.getElementById("khorana-rbt-high-risk");

    // Учтён предварительный выбор IMDC
    if (getSpecialScale() !== 'imdc') {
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

// Быстрое заполнение необходимых полей
export function fillTestData() {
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

// Alt+Q: быстрое заполнение необходимых полей
export function handleQuickFillHotkey(event) {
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
}
