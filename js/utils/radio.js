// Числовое значение выбранной радиокнопки.
// Если ничего не выбрано, возвращаем NaN вместо ошибки.
export function getRadioNumber(name) {
    const selected = document.querySelector(
        `input[type="radio"][name="${CSS.escape(name)}"]:checked`
    );

    return selected ? Number(selected.value) : NaN;
}
