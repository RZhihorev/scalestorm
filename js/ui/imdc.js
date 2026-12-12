import {
    hemoglobinInput, plateletsInput, imdcBlock, cpsBlock, getSpecialScale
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

// Видимость блоков специальных шкал по выбранной радиокнопке.
export function updateSpecialScales() {
    const scale = getSpecialScale();

    imdcBlock.hidden = scale !== 'imdc';
    cpsBlock.hidden = scale !== 'hcc';

    imdcPreset();

    // Предустановки для почечно-клеточного рака
    if (scale === 'imdc') {
        document.getElementById('khorana-rbt-high-risk').checked = true;
        document.getElementById('carg-gi-gu-cancer').checked = true;
    }
}