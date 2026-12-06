import { hemoglobinInput, plateletsInput, imdcCheckbox, imdcBlock } from '../dom.js';

// Автоматическая отметка и блокировка чекбоксов IMDC.
export function imdcPreset() {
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

// Скрытие/показ IMDC блока в зависимости от потребности
export function toggleImdcBlock() {
    imdcBlock.hidden = !imdcCheckbox.checked;
    imdcPreset();

    document.getElementById("khorana-rbt-high-risk").checked = true;
    document.getElementById("carg-gi-gu-cancer").checked = true;
}
