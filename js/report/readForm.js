import { gokModeCheckbox, palliativeScenarioCheckbox, getSpecialScale } from '../dom.js';
import { getRadioNumber } from '../utils/radio.js';

// Единственное место, где расчёт читает DOM.
// flag(id) — состояние чекбокса, radio(name) — число из выбранной радиокнопки.
export function readForm() {
    const numberValue = (id) => document.getElementById(id).valueAsNumber;
    const flag = (id) => document.getElementById(id).checked;
    const specialScale = getSpecialScale();

    return {
        gokMode: gokModeCheckbox.checked,
        isPalliativeScenario: palliativeScenarioCheckbox.checked,
        specialScale,
        isImdc: specialScale === 'imdc',
        isHcc: specialScale === 'hcc',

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

        cpsBilirubin: numberValue('cps-bilirubin'),
        cpsAlbumin: numberValue('cps-albumin'),
        cpsInr: numberValue('cps-inr'),

        flag,
        radio: getRadioNumber
    };
}
