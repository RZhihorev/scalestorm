// Склонение слова «балл»: 1 балл, 2–4 балла, 0 и 5+ баллов.
export function pointsWord(points) {
    if (points === 1) return 'балл';
    if (points >= 2 && points <= 4) return 'балла';
    return 'баллов';
}

// Ответ для бинарного пункта шкалы: «да (N балла)» / «нет (0 баллов)».
export function yesNoAnswer(isYes, points) {
    return isYes
        ? `да (${points} ${pointsWord(points)})`
        : 'нет (0 баллов)';
}

// Склонение слова «год» после возраста.
export function getAgeWord(age) {
    const lastTwoDigits = age % 100;
    const lastDigit = age % 10;

    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'лет';
    if (lastDigit === 1) return 'год';
    if (lastDigit >= 2 && lastDigit <= 4) return 'года';
    return 'лет';
}

export const sumScores = (items) => items.reduce((sum, item) => sum + item.score, 0);

// Баллы для Child-Pugh
export function getPointsWord(n) {
    const abs = Math.abs(n);
    const lastTwo = abs % 100;
    const last = abs % 10;

    if (lastTwo >= 11 && lastTwo <= 14) return 'баллов';
    if (last === 1) return 'балл';
    if (last >= 2 && last <= 4) return 'балла';
    return 'баллов';
}