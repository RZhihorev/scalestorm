// Точка входа: подключает обработчики. Порядок подписок сохранён из прежнего script.js.
import {
    demoModeCheckbox, gokModeCheckbox, palliativeScenarioCheckbox, ageInput,
    male, female, hemoglobinInput, plateletsInput, imdcModeCheckbox, liverModeCheckbox,
    startButton, copyButton
} from './dom.js';
import { demoModeSwitch, handleQuickFillHotkey } from './ui/demo.js';
import { updateBlocksVisibility } from './ui/visibility.js';
import { initPpsBestFit } from './ui/ppsBestFit.js';
import { capriniFemalePointsManager } from './ui/capriniSex.js';
import { imdcPreset, updateSpecialScales } from './ui/imdc.js';
import { showCalculationTest } from './report/showReport.js';
import { copyOutput } from './report/copy.js';
import { initAppInfo } from './appInfo.js';

demoModeCheckbox.addEventListener('change', demoModeSwitch);
document.addEventListener('keydown', handleQuickFillHotkey);

gokModeCheckbox.addEventListener('change', updateBlocksVisibility);
ageInput.addEventListener('input', updateBlocksVisibility);
palliativeScenarioCheckbox.addEventListener('change', updateBlocksVisibility);

initPpsBestFit();

male.addEventListener('change', capriniFemalePointsManager);
female.addEventListener('change', capriniFemalePointsManager);

// Обновление IMDC-флагов при вводе и при выборе итогового PPS
[hemoglobinInput, plateletsInput].forEach((input) => {
    input.addEventListener('input', imdcPreset);
    input.addEventListener('change', imdcPreset);
});

document.querySelectorAll('input[name="pps-total"]').forEach((radio) => {
    radio.addEventListener('change', imdcPreset);
});

// Дополнительные шкалы: IMDC и оценка функции печени (Child-Pugh)
[imdcModeCheckbox, liverModeCheckbox].forEach((checkbox) => {
    checkbox.addEventListener('change', updateSpecialScales);
});
updateSpecialScales();

if (startButton) {
    startButton.addEventListener('click', showCalculationTest);
}

if (copyButton) {
    copyButton.addEventListener('click', copyOutput);
}

initAppInfo();

const aboutDialog = document.getElementById("app-about-dialog");

document.querySelector("[data-about-open]")
  .addEventListener("click", () => aboutDialog.showModal());

// Клик по серой подложке закрывает окно
aboutDialog.addEventListener("click", (e) => {
  if (e.target === aboutDialog) aboutDialog.close();
});