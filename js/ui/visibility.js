import {
    gokModeCheckbox, palliativeScenarioCheckbox, ageInput,
    g8Block, cargBlock, ppsBlock, ppiBlock
} from '../dom.js';
import { imdcPreset } from './imdc.js';

// Видимость гериатрических и паллиативных блоков.
export function updateBlocksVisibility() {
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
