// Ссылки на элементы страницы. Модуль выполняется после разбора DOM (type="module" откладывается автоматически).
// Базовые элементы страницы
export const gokModeCheckbox = document.getElementById('gok-mode');
export const demoModeCheckbox = document.getElementById('demo-mode');

export const g8Block = document.getElementById('g8-block');
export const cargBlock = document.getElementById('carg-block');

export const palliativeScenarioCheckbox = document.getElementById('palliative-scenario');
export const ppsBlock = document.getElementById('pps-block');
export const ppiBlock = document.getElementById('ppi-block');

export const imdcBlock = document.getElementById('imdc-block');
export const cpsBlock = document.getElementById('cps-block');

export const specialScaleRadios = document.querySelectorAll(
    'input[name="special-scale"]'
);

// Выбранная специальная шкала: 'none' | 'imdc' | 'hcc'
export function getSpecialScale() {
    return document.querySelector(
        'input[name="special-scale"]:checked'
    )?.value ?? 'none';
};

export const startButton = document.getElementById('main-button');
export const copyButton = document.getElementById('copy-button');

export const output = document.getElementById('results-output');
export const gokBriefReport = document.getElementById('gok-brief-report');
export const appQuote = document.getElementById('app-quote');


// Список параметров пациента для управления элементами страницы
export const ageInput = document.getElementById('age');
export const male = document.getElementById('male');
export const female = document.getElementById('female');

export const heightInput = document.getElementById('height');
export const weightInput = document.getElementById('weight');
export const hemoglobinInput = document.getElementById('hemoglobin');
export const erythropoetinCheckbox = document.getElementById('cbx-erythropoietin');
export const leukocytesInput = document.getElementById('leukocytes');
export const plateletsInput = document.getElementById('platelets');
export const creatinineInput = document.getElementById('creatinine');
