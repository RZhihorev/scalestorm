import { gokModeCheckbox, palliativeScenarioCheckbox, imdcCheckbox } from '../dom.js';
import { getRadioNumber } from '../utils/radio.js';

// Единственное место, где расчёт читает DOM.
// flag(id) — состояние чекбокса, radio(name) — число из выбранной радиокнопки.
export function readForm() {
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
