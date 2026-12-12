import {
    hemoglobinInput, plateletsInput, imdcBlock, cpsBlock,
    imdcModeCheckbox, liverModeCheckbox
} from '../dom.js';

// Автоматическая отметка и блокировка чекбоксов IMDC.
export function imdcPreset() {
    const ppsSelected = document.querySelector(
        'input[name="pps-total"]:checked'
    );

    const ppsTotal = ppsSelected
        ? Number(ppsSelected.value)
        : NaN;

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

// Видимость блоков IMDC и Child-Pugh по чекбоксам настроек.
export function updateSpecialScales() {
    imdcBlock.hidden = !imdcModeCheckbox.checked;
    cpsBlock.hidden = !liverModeCheckbox.checked;

    imdcPreset();

    // Предустановки для почечно-клеточного рака
    if (imdcModeCheckbox.checked) {
        document.getElementById('khorana-rbt-high-risk').checked = true;
        document.getElementById('carg-gi-gu-cancer').checked = true;
    }
}