// Caprini. Пункты с evaluate считаются по возрасту/ИМТ, остальные — по чекбоксу.
// Номер пункта в протоколе = позиция в массиве (основной список, затем дополнительный).
export const CAPRINI_MAIN_ITEMS = [
    {
        text: 'Возраст 41 - 60 лет',
        evaluate: (f) => {
            if (f.age < 41) return { score: 0, answer: 'нет (возраст менее 41 года; 0 баллов)' };
            if (f.age < 61) return { score: 1, answer: 'да (1 балл)' };
            return { score: 0, answer: 'нет (возраст более 60 лет; 0 баллов)' };
        }
    },
    { id: 'caprini-foot-swelling', points: 1, text: 'Отёк нижних конечностей' },
    { id: 'caprini-varicose-veins', points: 1, text: 'Варикозные вены' },
    {
        text: 'Индекс массы тела более 25 кг/м.кв.',
        evaluate: (f, a) => a.bmi > 25
            ? { score: 1, answer: `да (ИМТ ${a.bmi} кг/м.кв.; 1 балл)` }
            : { score: 0, answer: `нет (ИМТ ${a.bmi} кг/м.кв.; 0 баллов)` }
    },
    { id: 'caprini-small-surgery', points: 1, text: 'Малое хирургическое вмешательство' },
    { id: 'caprini-sepsis', points: 1, text: 'Сепсис (давностью до 1 месяца)' },
    { id: 'caprini-lung-disease', points: 1, text: 'Серьёзное заболевание лёгких (в том числе пневмония давностью до 1 месяца)' },
    { id: 'caprini-contraception-hrt', points: 1, text: 'Приём оральных контрацептивов, заместительная гормонотерапия' },
    { id: 'caprini-pregnancy', points: 1, text: 'Беременность и послеродовой период (до 1 месяца)' },
    { id: 'caprini-obstetrics-pathology', points: 1, text: 'В анамнезе: необъяснимые мертворождения, выкидыши (3 и более), преждевременные роды с токсикозом или задержка внутриутробного развития' },
    { id: 'captini-myocardial-infarction', points: 1, text: 'Острый инфаркт миокарда' },
    { id: 'caprini-heart-failure', points: 1, text: 'Хроническая сердечная недостаточность (давностью до 1 месяца)' },
    { id: 'caprini-bed-rest', points: 1, text: 'Постельный режим у нехирургического пациента' },
    { id: 'caprini-inflammed-bowel', points: 1, text: 'Воспалительные заболевания толстой кишки в анамнезе' },
    { id: 'caprini-big-surgery-story', points: 1, text: 'Большое хирургическое вмешательство давностью до 1 месяца в анамнезе' },
    { id: 'caprini-copd', points: 1, text: 'Хроническая обструктивная болезнь лёгких' },
    {
        text: 'Возраст 61 - 74 года',
        evaluate: (f) => {
            if (f.age < 61) return { score: 0, answer: 'нет (возраст менее 61 года; 0 баллов)' };
            if (f.age < 75) return { score: 2, answer: 'да (2 балла)' };
            return { score: 0, answer: 'нет (возраст более 74 лет; 0 баллов)' };
        }
    },
    { id: 'caprini-arthro-surgery', points: 2, text: 'Артроскопическая хирургия' },
    { id: 'caprini-oncology', points: 2, text: 'Злокачественное новообразование' },
    { id: 'caprini-laparo-surgery', points: 2, text: 'Лапароскопическое вмешательство (длительностью более 45 минут)' },
    { id: 'caprini-bed-rest-long', points: 2, text: 'Постельный режим более 72 часов' },
    { id: 'caprini-limb-immobilization', points: 2, text: 'Иммобилизация конечности (давностью до 1 месяца)' },
    { id: 'caprini-cath-cent-veins', points: 2, text: 'Катетеризация центральных вен' },
    { id: 'caprini-big-surgery', points: 2, text: 'Большое хирургическое вмешательство (длительностью более 45 минут)' },
    {
        text: 'Возраст 75 лет и более',
        evaluate: (f) => f.age >= 75
            ? { score: 3, answer: 'да (3 балла)' }
            : { score: 0, answer: 'нет (возраст менее 75 лет; 0 баллов)' }
    },
    { id: 'caprini-ve-of-patient', points: 3, text: 'Личный анамнез ВТЭО' },
    { id: 'caprini-ve-in-family', points: 3, text: 'Семейный анамнез ВТЭО' },
    { id: 'caprini-leiden-mutation', points: 3, text: 'Мутация типа Лейден' },
    { id: 'caprini-prothrombin-mutation', points: 3, text: 'Мутация протромбина 20210А' },
    { id: 'caprini-high-homocysteine', points: 3, text: 'Гипергомоцистеинемия' },
    { id: 'caprini-heparin-and-thrombocytopenia', points: 3, text: 'Гепарининдуцированная тромбоцитопения' },
    { id: 'caprini-cardiolipin-antibody', points: 3, text: 'Повышенный уровень антител к кардиолипину' },
    { id: 'caprini-lupus-anticoagulant', points: 3, text: 'Волчаночный антикоагулянт' },
    { id: 'caprini-stroke', points: 5, text: 'Инсульт (давностью до 1 месяца)' },
    { id: 'caprini-polytrauma', points: 5, text: 'Множественная травма (давностью до 1 месяца)' },
    { id: 'caprini-endoprothesis', points: 5, text: 'Эндопротезирование крупных суставов' },
    { id: 'caprini-femur-and-tibia-fracture', points: 5, text: 'Перелом костей бедра и голени (давностью до 1 месяца)' },
    { id: 'caprini-paralysis', points: 5, text: 'Травма спинного мозга/паралич (давностью до 1 месяца)' }
];
export const CAPRINI_EXTRA_ITEMS = [
    {
        text: 'Морбидное ожирение (ИМТ > 40 кг/м.кв.)',
        evaluate: (f, a) => a.bmi > 40
            ? { score: 1, answer: `да (ИМТ ${a.bmi} кг/м.кв.; 1 балл)` }
            : { score: 0, answer: `нет (ИМТ ${a.bmi} кг/м.кв.; 0 баллов)` }
    },
    { id: 'caprini-smoking', points: 1, text: 'Курение (за последний месяц)' },
    { id: 'caprini-diabetes', points: 1, text: 'Диабет с потребностью в инсулине' },
    { id: 'caprini-chemotherapy', points: 1, text: 'Химиотерапия (за последний месяц)' },
    { id: 'caprini-blood-transfusion', points: 1, text: 'Переливание крови (за последний месяц)' },
    { id: 'caprini-another-thrombophilia', points: 3, text: 'Прочие тромбофилии' },
    { id: 'caprini-great-surgery', points: 1, text: 'Продолжительность операции более 2-х часов (за исключением эндопротезирования крупных суставов)' }
];
export const CAPRINI_TOTAL_SCORE_LABELS = [
    'низкий риск',
    'умеренный риск',
    'высокий риск',
    'очень высокий риск'
];
