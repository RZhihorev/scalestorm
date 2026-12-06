// CARG: бинарные пункты (номер в протоколе, id чекбокса, баллы, текст)
export const CARG_BINARY_ITEMS = [
    {
        number: 2,
        id: 'carg-gi-gu-cancer',
        points: 2,
        text: 'Гастроинтестинальная или генитоуретральная локализация опухоли'
    },
    {
        number: 3,
        id: 'carg-standart-dosage',
        points: 2,
        text: 'Стандартное дозирование химиотерапии (без редукции)'
    },
    {
        number: 4,
        id: 'carg-polytherapy',
        points: 2,
        text: 'Более одного противоопухолевого препарата'
    },
    {
        number: 7,
        id: 'carg-hearing-loss',
        points: 2,
        text: 'Сниженный слух или глухота'
    },
    {
        number: 8,
        id: 'carg-falls',
        points: 3,
        text: 'Падения за последние 6 месяцев'
    },
    {
        number: 9,
        id: 'carg-grugs-intake-with-help',
        points: 1,
        text: 'Прием лекарств с посторонней помощью'
    },
    {
        number: 10,
        id: 'carg-no-one-block-walking',
        points: 2,
        text: 'Состояние здоровья ограничивает ходьбу на 1 квартал'
    },
    {
        number: 11,
        id: 'carg-social-activity-loss',
        points: 1,
        text: 'Снижение социальной активности из-за ' +
            'состояния физического или эмоционального здоровья ' +
            '(ограничения возникают по меньшей мере иногда)'
    }
];
export const CARG_TOTAL_SCORE_LABELS = [
    '0-5 баллов:\n - низкий риск;\n - вероятность токсичности 3-5 степени - 30%',
    '6-9 баллов:\n - умеренный риск;\n - вероятность токсичности 3-5 степени - 52%',
    '10 и более баллов:\n - высокий риск;\n - вероятность токсичности 3-5 степени - 83%'
];
