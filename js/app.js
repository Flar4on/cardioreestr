// ===== Data Layer (localStorage) =====
const STORAGE_KEY = 'cardioreestr_patients';
const DATA_VERSION = 2;

function getPatients() {
    const data = localStorage.getItem(STORAGE_KEY);
    let patients = data ? JSON.parse(data) : [];
    return migrateData(patients);
}

function savePatients(patients) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ===== Data Migration =====
function migrateData(patients) {
    let changed = false;
    patients.forEach(p => {
        if (!p.events) { p.events = []; changed = true; }
        if (!p.operations) { p.operations = []; changed = true; }
        if (p.weight === undefined) { p.weight = ''; changed = true; }
        if (p.height === undefined) { p.height = ''; changed = true; }
        if (p.functionalClass === undefined) { p.functionalClass = ''; changed = true; }
        if (p.severity === undefined) { p.severity = ''; changed = true; }
        if (p.nextVisitDate === undefined) { p.nextVisitDate = ''; changed = true; }
        if (p.medications === undefined) { p.medications = ''; changed = true; }
        // Map old statuses
        if (p.status === 'На учёте') { p.status = 'На учёте (наблюдение)'; changed = true; }
        if (p.status === 'Оперирован') { p.status = 'Послеоперационное наблюдение'; changed = true; }
    });
    if (changed) savePatients(patients);
    return patients;
}

// ===== Age Calculation =====
function calculateAge(birthDateStr) {
    const birth = new Date(birthDateStr);
    const today = new Date();
    let years = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        years--;
    }
    if (years < 1) {
        let months = (today.getFullYear() - birth.getFullYear()) * 12 + today.getMonth() - birth.getMonth();
        if (today.getDate() < birth.getDate()) months--;
        if (months < 1) return 'менее 1 мес.';
        return months + ' мес.';
    }
    return years + ' ' + pluralYears(years);
}

function pluralYears(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 14) return 'лет';
    if (mod10 === 1) return 'год';
    if (mod10 >= 2 && mod10 <= 4) return 'года';
    return 'лет';
}

function getAgeYears(birthDateStr) {
    const birth = new Date(birthDateStr);
    const today = new Date();
    let years = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        years--;
    }
    return Math.max(0, years);
}

function getAgeAtDate(birthDateStr, dateStr) {
    const birth = new Date(birthDateStr);
    const d = new Date(dateStr);
    let years = d.getFullYear() - birth.getFullYear();
    const monthDiff = d.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && d.getDate() < birth.getDate())) {
        years--;
    }
    return Math.max(0, years);
}

function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('ru-RU');
}

// ===== BSA Calculation (Mosteller) =====
function calculateBSA(weightKg, heightCm) {
    if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return '';
    return Math.sqrt((heightCm * weightKg) / 3600).toFixed(2);
}

// ===== Status Badge =====
function statusBadge(status) {
    const classMap = {
        'Первичный осмотр': 'badge--new',
        'На учёте (наблюдение)': 'badge--active',
        'Ожидает операции': 'badge--waiting',
        'Послеоперационное наблюдение': 'badge--operated',
        'Снят с учёта': 'badge--removed'
    };
    const cls = classMap[status] || 'badge--removed';
    return `<span class="badge ${cls}">${status}</span>`;
}

// ===== Event Type Labels =====
const EVENT_TYPES = {
    echo: 'ЭхоКГ',
    operation: 'Операция',
    catheterization: 'Катетеризация',
    visit: 'Плановый осмотр',
    medication: 'Назначение терапии',
    hospitalization: 'Госпитализация'
};

function eventTypeBadge(type) {
    const colorMap = {
        echo: 'badge--echo',
        operation: 'badge--operation',
        catheterization: 'badge--catheter',
        visit: 'badge--visit',
        medication: 'badge--medication',
        hospitalization: 'badge--hospital'
    };
    const cls = colorMap[type] || '';
    return `<span class="badge ${cls}">${EVENT_TYPES[type] || type}</span>`;
}

// ===== HTML Escaping =====
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ===== Demo Data =====
function loadDemoData() {
    if (getPatients().length > 0) return;

    const demoPatients = [
        {
            id: 'demo1', lastName: 'Иванов', firstName: 'Артём', middleName: 'Сергеевич',
            birthDate: '2020-03-15', gender: 'М', diagnosis: 'ДМЖП',
            diagnosisDetail: 'Мембранозный ДМЖП 5 мм', status: 'На учёте (наблюдение)',
            parentName: 'Иванова Мария Петровна', parentPhone: '+7 (900) 123-45-67',
            notes: '', registeredAt: '2020-04-01',
            weight: 15.8, height: 98, functionalClass: 'I', severity: 'средней тяжести',
            nextVisitDate: '2026-04-15', medications: '',
            operations: [],
            events: [
                { id: 'e1', date: '2020-04-01', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Мембранозный ДМЖП 5 мм, градиент 40 мм рт.ст., ЛЖ не расширен', doctor: 'Смирнова Е.В.' },
                { id: 'e2', date: '2021-04-10', type: 'echo', title: 'Контрольное ЭхоКГ', description: 'ДМЖП 4,5 мм, без динамики, гемодинамика стабильная', doctor: 'Смирнова Е.В.' },
                { id: 'e3', date: '2025-10-20', type: 'visit', title: 'Плановый осмотр', description: 'Состояние удовлетворительное, жалоб нет. Рекомендовано наблюдение', doctor: 'Смирнова Е.В.' }
            ]
        },
        {
            id: 'demo2', lastName: 'Петрова', firstName: 'София', middleName: 'Алексеевна',
            birthDate: '2018-07-22', gender: 'Ж', diagnosis: 'ДМПП',
            diagnosisDetail: 'Вторичный ДМПП 8 мм', status: 'Послеоперационное наблюдение',
            parentName: 'Петрова Елена Викторовна', parentPhone: '+7 (910) 234-56-78',
            notes: '', registeredAt: '2019-01-10',
            weight: 24, height: 120, functionalClass: 'I', severity: 'средней тяжести',
            nextVisitDate: '2026-05-12', medications: '',
            operations: [
                { id: 'op1', date: '2023-05-12', type: 'Эндоваскулярная', name: 'Закрытие ДМПП окклюдером', hospital: 'НМИЦ ССХ им. Бакулева', surgeon: 'Ким А.И.', outcome: 'Успешно', complications: '', notes: 'Окклюдер Amplatzer 10 мм' }
            ],
            events: [
                { id: 'e4', date: '2019-01-10', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Вторичный ДМПП 8 мм, дилатация ПП и ПЖ', doctor: 'Козлов Д.А.' },
                { id: 'e5', date: '2023-05-12', type: 'operation', title: 'Закрытие ДМПП окклюдером', description: 'Эндоваскулярная процедура, без осложнений', doctor: 'Ким А.И.' },
                { id: 'e6', date: '2023-11-20', type: 'echo', title: 'Контроль после операции', description: 'Окклюдер в правильной позиции, резидуальный сброс отсутствует', doctor: 'Козлов Д.А.' }
            ]
        },
        {
            id: 'demo3', lastName: 'Сидоров', firstName: 'Максим', middleName: 'Дмитриевич',
            birthDate: '2015-11-03', gender: 'М', diagnosis: 'Тетрада Фалло',
            diagnosisDetail: 'Классическая форма', status: 'Послеоперационное наблюдение',
            parentName: 'Сидорова Анна Игоревна', parentPhone: '+7 (925) 345-67-89',
            notes: '', registeredAt: '2015-12-15',
            weight: 32, height: 135, functionalClass: 'I', severity: 'тяжёлый',
            nextVisitDate: '2026-03-15', medications: '',
            operations: [
                { id: 'op2', date: '2016-06-15', type: 'Открытая', name: 'Радикальная коррекция тетрады Фалло', hospital: 'НМИЦ им. Мешалкина', surgeon: 'Архипов А.Н.', outcome: 'Успешно', complications: '', notes: 'ИК 68 мин, пережатие аорты 42 мин, трансаннулярная заплата' }
            ],
            events: [
                { id: 'e7', date: '2015-12-15', type: 'echo', title: 'Первичное ЭхоКГ', description: 'ТФ: стеноз выводного отдела ПЖ, ДМЖП, декстрапозиция аорты, гипертрофия ПЖ', doctor: 'Петров С.К.' },
                { id: 'e8', date: '2016-03-10', type: 'catheterization', title: 'Зондирование сердца', description: 'Градиент на ВОПЖ 70 мм рт.ст., анатомия ЛА удовлетворительная', doctor: 'Архипов А.Н.' },
                { id: 'e9', date: '2016-06-15', type: 'operation', title: 'Радикальная коррекция ТФ', description: 'Пластика ДМЖП, резекция инфундибулярного стеноза, трансаннулярная заплата', doctor: 'Архипов А.Н.' }
            ]
        },
        {
            id: 'demo4', lastName: 'Козлова', firstName: 'Алиса', middleName: 'Андреевна',
            birthDate: '2023-01-08', gender: 'Ж', diagnosis: 'ОАП',
            diagnosisDetail: 'ОАП 3 мм', status: 'Ожидает операции',
            parentName: 'Козлов Андрей Николаевич', parentPhone: '+7 (916) 456-78-90',
            notes: '', registeredAt: '2023-02-20',
            weight: 14.2, height: 92, functionalClass: 'II', severity: 'средней тяжести',
            nextVisitDate: '2026-03-18', medications: '',
            operations: [],
            events: [
                { id: 'e10', date: '2023-02-20', type: 'echo', title: 'Первичное ЭхоКГ', description: 'ОАП 3 мм, лево-правый сброс, дилатация ЛП', doctor: 'Смирнова Е.В.' },
                { id: 'e11', date: '2025-12-05', type: 'visit', title: 'Консультация кардиохирурга', description: 'Рекомендовано эндоваскулярное закрытие ОАП. Включена в лист ожидания', doctor: 'Ким А.И.' }
            ]
        },
        {
            id: 'demo5', lastName: 'Морозов', firstName: 'Даниил', middleName: 'Олегович',
            birthDate: '2012-05-17', gender: 'М', diagnosis: 'Коарктация аорты',
            diagnosisDetail: 'Локальная коарктация перешейка аорты', status: 'Послеоперационное наблюдение',
            parentName: 'Морозова Ольга Сергеевна', parentPhone: '+7 (903) 567-89-01',
            notes: '', registeredAt: '2012-06-01',
            weight: 45, height: 155, functionalClass: 'I', severity: 'средней тяжести',
            nextVisitDate: '2026-06-01', medications: '',
            operations: [
                { id: 'op3', date: '2013-02-20', type: 'Эндоваскулярная', name: 'Баллонная ангиопластика коарктации аорты', hospital: 'НМИЦ ССХ им. Бакулева', surgeon: 'Алекян Б.Г.', outcome: 'Успешно', complications: '', notes: 'Градиент снизился с 45 до 10 мм рт.ст.' }
            ],
            events: [
                { id: 'e12', date: '2012-06-01', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Коарктация перешейка аорты, градиент 45 мм рт.ст.', doctor: 'Козлов Д.А.' },
                { id: 'e13', date: '2013-02-20', type: 'operation', title: 'Баллонная ангиопластика', description: 'Успешная дилатация, остаточный градиент 10 мм рт.ст.', doctor: 'Алекян Б.Г.' },
                { id: 'e14', date: '2025-06-10', type: 'visit', title: 'Плановый осмотр', description: 'Градиент на перешейке 12 мм рт.ст., рекоарктации нет. Продолжить наблюдение', doctor: 'Козлов Д.А.' }
            ]
        },
        {
            id: 'demo6', lastName: 'Новикова', firstName: 'Ева', middleName: 'Романовна',
            birthDate: '2021-09-12', gender: 'Ж', diagnosis: 'ДМЖП',
            diagnosisDetail: 'Мышечный ДМЖП 3 мм, тенденция к закрытию', status: 'На учёте (наблюдение)',
            parentName: 'Новиков Роман Викторович', parentPhone: '+7 (926) 678-90-12',
            notes: '', registeredAt: '2021-10-05',
            weight: 14.8, height: 93, functionalClass: 'I', severity: 'лёгкий',
            nextVisitDate: '2026-04-05', medications: '',
            operations: [],
            events: [
                { id: 'e15', date: '2021-10-05', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Мышечный ДМЖП 3 мм, незначительный лево-правый сброс', doctor: 'Смирнова Е.В.' },
                { id: 'e16', date: '2025-10-10', type: 'echo', title: 'Контрольное ЭхоКГ', description: 'ДМЖП уменьшился до 1.5 мм, тенденция к спонтанному закрытию', doctor: 'Смирнова Е.В.' }
            ]
        },
        {
            id: 'demo7', lastName: 'Волков', firstName: 'Тимур', middleName: 'Александрович',
            birthDate: '2010-02-28', gender: 'М', diagnosis: 'Стеноз ЛА',
            diagnosisDetail: 'Клапанный стеноз ЛА, градиент 45 мм рт.ст.', status: 'Снят с учёта',
            parentName: 'Волкова Татьяна Михайловна', parentPhone: '+7 (915) 789-01-23',
            notes: '', registeredAt: '2010-03-15',
            weight: 48, height: 160, functionalClass: '', severity: 'средней тяжести',
            nextVisitDate: '', medications: '',
            operations: [
                { id: 'op4', date: '2011-04-10', type: 'Эндоваскулярная', name: 'Баллонная вальвулопластика ЛА', hospital: 'ДГКБ им. Филатова', surgeon: 'Григорьев С.М.', outcome: 'Успешно', complications: '', notes: 'Градиент снизился с 45 до 15 мм рт.ст.' }
            ],
            events: [
                { id: 'e17', date: '2010-03-15', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Клапанный стеноз ЛА, градиент 45 мм рт.ст.', doctor: 'Петров С.К.' },
                { id: 'e18', date: '2011-04-10', type: 'operation', title: 'Баллонная вальвулопластика ЛА', description: 'Остаточный градиент 15 мм рт.ст.', doctor: 'Григорьев С.М.' },
                { id: 'e19', date: '2024-03-20', type: 'visit', title: 'Заключительный осмотр', description: 'Градиент на ЛА 12 мм рт.ст. Снят с учёта по выздоровлению', doctor: 'Петров С.К.' }
            ]
        },
        {
            id: 'demo8', lastName: 'Лебедева', firstName: 'Мила', middleName: 'Кирилловна',
            birthDate: '2025-06-20', gender: 'Ж', diagnosis: 'ТМС',
            diagnosisDetail: 'D-ТМС с интактной МЖП', status: 'Послеоперационное наблюдение',
            parentName: 'Лебедев Кирилл Павлович', parentPhone: '+7 (909) 890-12-34',
            notes: '', registeredAt: '2025-06-21',
            weight: 5.2, height: 56, functionalClass: 'II', severity: 'тяжёлый',
            nextVisitDate: '2026-03-13', medications: 'Фуросемид 1 мг/кг/сут, Каптоприл 0.5 мг/кг/сут',
            operations: [
                { id: 'op5', date: '2025-06-27', type: 'Открытая', name: 'Артериальное переключение (операция Жатене)', hospital: 'НМИЦ ССХ им. Бакулева', surgeon: 'Бокерия Л.А.', outcome: 'Успешно', complications: '', notes: 'ИК 120 мин, пережатие аорты 75 мин. Манёвр Lecompte' }
            ],
            events: [
                { id: 'e20', date: '2025-06-21', type: 'echo', title: 'Экстренное ЭхоКГ', description: 'D-ТМС, интактная МЖП, ООО 4 мм, SpO2 65%', doctor: 'Козлов Д.А.' },
                { id: 'e21', date: '2025-06-22', type: 'catheterization', title: 'Процедура Рашкинда', description: 'Баллонная атриосептостомия, SpO2 повысилось до 82%', doctor: 'Алекян Б.Г.' },
                { id: 'e22', date: '2025-06-27', type: 'operation', title: 'Артериальное переключение', description: 'Операция Жатене с манёвром Lecompte, коронарные артерии — тип A', doctor: 'Бокерия Л.А.' },
                { id: 'e23', date: '2025-09-15', type: 'echo', title: 'Контроль 3 мес после операции', description: 'Неостеноз на лёгочном стволе отсутствует, ФВ ЛЖ 62%', doctor: 'Козлов Д.А.' }
            ]
        },
        {
            id: 'demo9', lastName: 'Кузнецов', firstName: 'Илья', middleName: 'Владимирович',
            birthDate: '2017-04-10', gender: 'М', diagnosis: 'Стеноз аорты',
            diagnosisDetail: 'Двустворчатый аортальный клапан, нарастающий стеноз', status: 'Ожидает операции',
            parentName: 'Кузнецова Наталья Сергеевна', parentPhone: '+7 (905) 111-22-33',
            notes: 'Ограничение физических нагрузок', registeredAt: '2018-01-15',
            weight: 28, height: 122, functionalClass: 'III', severity: 'тяжёлый',
            nextVisitDate: '2026-02-20', medications: 'Пропранолол 1 мг/кг/сут',
            operations: [],
            events: [
                { id: 'e24', date: '2018-01-15', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Двустворчатый аортальный клапан, градиент 35 мм рт.ст., регургитация I ст.', doctor: 'Петров С.К.' },
                { id: 'e25', date: '2023-09-10', type: 'echo', title: 'Контрольное ЭхоКГ', description: 'Градиент увеличился до 55 мм рт.ст., регургитация I-II ст., ГЛЖ', doctor: 'Петров С.К.' },
                { id: 'e26', date: '2025-11-28', type: 'visit', title: 'Консультация кардиохирурга', description: 'Градиент 68 мм рт.ст. Показана операция Росса. Включён в лист ожидания', doctor: 'Бокерия Л.А.' }
            ]
        },
        {
            id: 'demo10', lastName: 'Соколова', firstName: 'Полина', middleName: 'Дмитриевна',
            birthDate: '2024-08-15', gender: 'Ж', diagnosis: 'ДМЖП',
            diagnosisDetail: 'Мышечный ДМЖП 2 мм, гемодинамически незначимый', status: 'Первичный осмотр',
            parentName: 'Соколова Юлия Александровна', parentPhone: '+7 (917) 222-33-44',
            notes: '', registeredAt: '2026-03-05',
            weight: 10.5, height: 76, functionalClass: 'I', severity: 'лёгкий',
            nextVisitDate: '2026-04-10', medications: '',
            operations: [],
            events: [
                { id: 'e27', date: '2026-03-05', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Мышечный ДМЖП 2 мм в средней трети МЖП, минимальный лево-правый сброс, камеры сердца не расширены', doctor: 'Смирнова Е.В.' }
            ]
        },
        {
            id: 'demo11', lastName: 'Орлов', firstName: 'Матвей', middleName: 'Андреевич',
            birthDate: '2008-12-01', gender: 'М', diagnosis: 'Тетрада Фалло',
            diagnosisDetail: 'ТФ, состояние после радикальной коррекции и замены кондуита', status: 'Послеоперационное наблюдение',
            parentName: 'Орлова Ирина Павловна', parentPhone: '+7 (926) 333-44-55',
            notes: 'Транзиторная АВ-блокада после реоперации, регрессировала', registeredAt: '2009-02-10',
            weight: 58, height: 172, functionalClass: 'II', severity: 'тяжёлый',
            nextVisitDate: '2026-03-17', medications: '',
            operations: [
                { id: 'op6', date: '2010-03-22', type: 'Открытая', name: 'Радикальная коррекция тетрады Фалло', hospital: 'НМИЦ им. Мешалкина', surgeon: 'Архипов А.Н.', outcome: 'Успешно', complications: '', notes: 'ИК 82 мин, пережатие аорты 48 мин' },
                { id: 'op7', date: '2023-08-14', type: 'Открытая', name: 'Замена кондуита ПЖ-ЛА', hospital: 'НМИЦ ССХ им. Бакулева', surgeon: 'Ким А.И.', outcome: 'Осложнения', complications: 'Транзиторная АВ-блокада III степени (регрессировала на 5-е сутки)', notes: 'Кондуит Contegra 22 мм, ИК 95 мин' }
            ],
            events: [
                { id: 'e28', date: '2009-02-10', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Тетрада Фалло: стеноз ВОПЖ, ДМЖП, декстрапозиция аорты, гипертрофия ПЖ', doctor: 'Петров С.К.' },
                { id: 'e29', date: '2010-03-22', type: 'operation', title: 'Радикальная коррекция ТФ', description: 'Пластика ДМЖП, резекция инфундибулярного стеноза', doctor: 'Архипов А.Н.' },
                { id: 'e30', date: '2022-12-10', type: 'echo', title: 'Контрольное ЭхоКГ', description: 'Выраженная регургитация на ЛА (III-IV ст.), дилатация ПЖ. Показана замена кондуита', doctor: 'Козлов Д.А.' },
                { id: 'e31', date: '2023-08-14', type: 'operation', title: 'Замена кондуита ПЖ-ЛА', description: 'Кондуит Contegra 22 мм. Осложнение: АВ-блокада III ст., регрессировала', doctor: 'Ким А.И.' },
                { id: 'e32', date: '2025-08-20', type: 'echo', title: 'Контрольное ЭхоКГ', description: 'Кондуит функционирует, градиент 18 мм рт.ст., регургитация I ст.', doctor: 'Козлов Д.А.' }
            ]
        },
        {
            id: 'demo12', lastName: 'Белова', firstName: 'Варвара', middleName: 'Ивановна',
            birthDate: '2019-03-22', gender: 'Ж', diagnosis: 'Коарктация аорты',
            diagnosisDetail: 'Коарктация перешейка аорты, рекоарктация после первичной операции', status: 'Послеоперационное наблюдение',
            parentName: 'Белов Иван Дмитриевич', parentPhone: '+7 (903) 444-55-66',
            notes: '', registeredAt: '2019-05-10',
            weight: 21, height: 108, functionalClass: 'I', severity: 'средней тяжести',
            nextVisitDate: '2026-03-14', medications: '',
            operations: [
                { id: 'op8', date: '2020-01-18', type: 'Открытая', name: 'Резекция коарктации с анастомозом конец-в-конец', hospital: 'ДГКБ им. Филатова', surgeon: 'Григорьев С.М.', outcome: 'Успешно', complications: '', notes: 'Доступ — боковая торакотомия' },
                { id: 'op9', date: '2024-06-05', type: 'Эндоваскулярная', name: 'Баллонная ангиопластика рекоарктации', hospital: 'НМИЦ ССХ им. Бакулева', surgeon: 'Алекян Б.Г.', outcome: 'Успешно', complications: '', notes: 'Градиент снизился с 38 до 8 мм рт.ст.' }
            ],
            events: [
                { id: 'e33', date: '2019-05-10', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Коарктация перешейка аорты, градиент 52 мм рт.ст.', doctor: 'Смирнова Е.В.' },
                { id: 'e34', date: '2020-01-18', type: 'operation', title: 'Резекция коарктации', description: 'Анастомоз конец-в-конец, без осложнений', doctor: 'Григорьев С.М.' },
                { id: 'e35', date: '2023-11-15', type: 'echo', title: 'Контрольное ЭхоКГ', description: 'Рекоарктация в области анастомоза, градиент 38 мм рт.ст.', doctor: 'Смирнова Е.В.' },
                { id: 'e36', date: '2024-06-05', type: 'operation', title: 'Баллонная ангиопластика', description: 'Успешная дилатация рекоарктации, остаточный градиент 8 мм рт.ст.', doctor: 'Алекян Б.Г.' }
            ]
        },
        {
            id: 'demo13', lastName: 'Фёдоров', firstName: 'Лев', middleName: 'Николаевич',
            birthDate: '2022-11-05', gender: 'М', diagnosis: 'ОАП',
            diagnosisDetail: 'ОАП 2 мм, гемодинамически незначимый', status: 'На учёте (наблюдение)',
            parentName: 'Фёдорова Екатерина Олеговна', parentPhone: '+7 (916) 555-66-77',
            notes: '', registeredAt: '2023-01-20',
            weight: 15, height: 94, functionalClass: 'I', severity: 'лёгкий',
            nextVisitDate: '2026-04-20', medications: '',
            operations: [],
            events: [
                { id: 'e37', date: '2023-01-20', type: 'echo', title: 'Первичное ЭхоКГ', description: 'ОАП 2 мм, минимальный лево-правый сброс, камеры сердца не расширены', doctor: 'Смирнова Е.В.' },
                { id: 'e38', date: '2025-01-25', type: 'echo', title: 'Контрольное ЭхоКГ', description: 'ОАП 1.8 мм, без динамики, гемодинамически незначимый. Продолжить наблюдение', doctor: 'Смирнова Е.В.' }
            ]
        },
        {
            id: 'demo14', lastName: 'Михайлова', firstName: 'Анна', middleName: 'Сергеевна',
            birthDate: '2013-07-18', gender: 'Ж', diagnosis: 'Другое',
            diagnosisDetail: 'Аномалия Эбштейна, умеренная недостаточность ТК', status: 'На учёте (наблюдение)',
            parentName: 'Михайлов Сергей Валерьевич', parentPhone: '+7 (925) 666-77-88',
            notes: 'Наблюдение каждые 6 мес, контроль ЭхоКГ', registeredAt: '2014-03-12',
            weight: 42, height: 155, functionalClass: 'II', severity: 'средней тяжести',
            nextVisitDate: '2026-03-01', medications: 'Дигоксин 0.125 мг 1 р/сут',
            operations: [],
            events: [
                { id: 'e39', date: '2014-03-12', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Аномалия Эбштейна: смещение септальной створки ТК, умеренная недостаточность ТК, дилатация ПП', doctor: 'Петров С.К.' },
                { id: 'e40', date: '2022-09-08', type: 'echo', title: 'Контрольное ЭхоКГ', description: 'Стабильная картина, регургитация на ТК II ст., ФВ ПЖ 48%', doctor: 'Петров С.К.' },
                { id: 'e41', date: '2025-09-05', type: 'visit', title: 'Плановый осмотр', description: 'Жалобы на утомляемость при физнагрузках. Назначен Дигоксин. Контроль через 6 мес', doctor: 'Козлов Д.А.' }
            ]
        },
        {
            id: 'demo15', lastName: 'Захаров', firstName: 'Артём', middleName: 'Павлович',
            birthDate: '2016-01-30', gender: 'М', diagnosis: 'Стеноз ЛА',
            diagnosisDetail: 'Комбинированный стеноз ЛА (клапанный + надклапанный)', status: 'Послеоперационное наблюдение',
            parentName: 'Захарова Марина Алексеевна', parentPhone: '+7 (909) 777-88-99',
            notes: '', registeredAt: '2016-04-20',
            weight: 30, height: 125, functionalClass: 'II', severity: 'средней тяжести',
            nextVisitDate: '2026-05-15', medications: '',
            operations: [
                { id: 'op10', date: '2017-06-12', type: 'Эндоваскулярная', name: 'Баллонная вальвулопластика ЛА', hospital: 'ДГКБ им. Филатова', surgeon: 'Григорьев С.М.', outcome: 'Успешно', complications: '', notes: 'Градиент снизился с 55 до 22 мм рт.ст.' },
                { id: 'op11', date: '2024-09-18', type: 'Гибридная', name: 'Стентирование надклапанного стеноза ЛА', hospital: 'НМИЦ ССХ им. Бакулева', surgeon: 'Алекян Б.Г.', outcome: 'Успешно', complications: '', notes: 'Стент Palmaz Genesis 29 мм, остаточный градиент 12 мм рт.ст.' }
            ],
            events: [
                { id: 'e42', date: '2016-04-20', type: 'echo', title: 'Первичное ЭхоКГ', description: 'Комбинированный стеноз ЛА: клапанный (градиент 55 мм рт.ст.) + надклапанный', doctor: 'Петров С.К.' },
                { id: 'e43', date: '2017-06-12', type: 'operation', title: 'Баллонная вальвулопластика ЛА', description: 'Остаточный клапанный градиент 22 мм рт.ст., надклапанный компонент сохраняется', doctor: 'Григорьев С.М.' },
                { id: 'e44', date: '2024-03-10', type: 'catheterization', title: 'Зондирование сердца', description: 'Надклапанный стеноз ЛА с градиентом 42 мм рт.ст. Показано стентирование', doctor: 'Алекян Б.Г.' },
                { id: 'e45', date: '2024-09-18', type: 'operation', title: 'Стентирование надклапанного стеноза ЛА', description: 'Гибридная процедура, стент Palmaz Genesis, остаточный градиент 12 мм рт.ст.', doctor: 'Алекян Б.Г.' }
            ]
        }
    ];

    savePatients(demoPatients);
}

// ===== Registry Page Logic =====
function initRegistry() {
    const patientsBody = document.getElementById('patientsBody');
    if (!patientsBody) return;

    loadDemoData();

    // Check for URL param to auto-open patient
    const urlParams = new URLSearchParams(window.location.search);
    const autoOpenId = urlParams.get('patient');

    const searchInput = document.getElementById('searchInput');
    const filterDiagnosis = document.getElementById('filterDiagnosis');
    const filterAge = document.getElementById('filterAge');
    const filterStatus = document.getElementById('filterStatus');
    const addPatientBtn = document.getElementById('addPatientBtn');
    const exportBtn = document.getElementById('exportBtn');
    const addFirstBtn = document.getElementById('addFirstBtn');
    const patientModal = document.getElementById('patientModal');
    const viewModal = document.getElementById('viewModal');
    const closeModal = document.getElementById('closeModal');
    const closeViewModal = document.getElementById('closeViewModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const patientForm = document.getElementById('patientForm');
    const modalTitle = document.getElementById('modalTitle');

    // BSA auto-calculation
    const weightInput = document.getElementById('weight');
    const heightInput = document.getElementById('height');
    const bsaDisplay = document.getElementById('bsaDisplay');

    function updateBSA() {
        const w = parseFloat(weightInput.value);
        const h = parseFloat(heightInput.value);
        const bsa = calculateBSA(w, h);
        bsaDisplay.textContent = bsa ? bsa + ' м²' : '—';
    }

    weightInput.addEventListener('input', updateBSA);
    heightInput.addEventListener('input', updateBSA);

    // Operation block toggle
    const addOperationBtn = document.getElementById('addOperationBtn');
    const operationBlock = document.getElementById('operationBlock');

    addOperationBtn.addEventListener('click', () => {
        operationBlock.style.display = operationBlock.style.display === 'none' ? 'block' : 'none';
    });

    function getFilteredPatients() {
        let patients = getPatients();

        const query = searchInput.value.toLowerCase().trim();
        if (query) {
            patients = patients.filter(p => {
                const fullName = `${p.lastName} ${p.firstName} ${p.middleName}`.toLowerCase();
                return fullName.includes(query) || p.diagnosis.toLowerCase().includes(query);
            });
        }

        const diagFilter = filterDiagnosis.value;
        if (diagFilter) {
            patients = patients.filter(p => p.diagnosis === diagFilter);
        }

        const ageFilter = filterAge.value;
        if (ageFilter) {
            const [min, max] = ageFilter.split('-').map(Number);
            patients = patients.filter(p => {
                const age = getAgeYears(p.birthDate);
                return age >= min && age <= max;
            });
        }

        const statusFilter = filterStatus.value;
        if (statusFilter) {
            patients = patients.filter(p => p.status === statusFilter);
        }

        return patients;
    }

    function renderTable() {
        const patients = getFilteredPatients();

        const emptyState = document.getElementById('emptyState');
        const tableWrapper = document.querySelector('.table-wrapper');

        if (patients.length === 0) {
            emptyState.style.display = 'block';
            tableWrapper.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            tableWrapper.style.display = 'block';
        }

        patientsBody.innerHTML = patients.map((p, i) => `
            <tr>
                <td>${i + 1}</td>
                <td><strong>${escapeHtml(p.lastName)} ${escapeHtml(p.firstName)} ${escapeHtml(p.middleName)}</strong></td>
                <td>${formatDate(p.birthDate)}</td>
                <td>${calculateAge(p.birthDate)}</td>
                <td>${escapeHtml(p.diagnosis)}</td>
                <td>${statusBadge(p.status)}</td>
                <td>${formatDate(p.registeredAt)}</td>
                <td class="actions">
                    <button class="btn btn--small btn--secondary" onclick="viewPatient('${p.id}')">Просмотр</button>
                    <button class="btn btn--small btn--secondary" onclick="editPatient('${p.id}')">Ред.</button>
                    <button class="btn btn--small btn--danger" onclick="deletePatient('${p.id}')">Удалить</button>
                </td>
            </tr>
        `).join('');
    }

    // Open add modal
    function openAddModal() {
        modalTitle.textContent = 'Добавить пациента';
        patientForm.reset();
        document.getElementById('patientId').value = '';
        operationBlock.style.display = 'none';
        bsaDisplay.textContent = '—';
        patientModal.classList.add('open');
    }

    // Close modals
    function closeModals() {
        patientModal.classList.remove('open');
        viewModal.classList.remove('open');
    }

    addPatientBtn.addEventListener('click', openAddModal);
    addFirstBtn.addEventListener('click', openAddModal);
    closeModal.addEventListener('click', closeModals);
    closeViewModal.addEventListener('click', closeModals);
    cancelBtn.addEventListener('click', closeModals);

    patientModal.addEventListener('click', (e) => {
        if (e.target === patientModal) closeModals();
    });
    viewModal.addEventListener('click', (e) => {
        if (e.target === viewModal) closeModals();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModals();
    });

    // Save patient
    patientForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const patients = getPatients();
        const id = document.getElementById('patientId').value;

        const patientData = {
            lastName: document.getElementById('lastName').value.trim(),
            firstName: document.getElementById('firstName').value.trim(),
            middleName: document.getElementById('middleName').value.trim(),
            birthDate: document.getElementById('birthDate').value,
            gender: document.getElementById('gender').value,
            diagnosis: document.getElementById('diagnosis').value,
            diagnosisDetail: document.getElementById('diagnosisDetail').value.trim(),
            status: document.getElementById('status').value,
            parentName: document.getElementById('parentName').value.trim(),
            parentPhone: document.getElementById('parentPhone').value.trim(),
            notes: document.getElementById('notes').value.trim(),
            weight: document.getElementById('weight').value,
            height: document.getElementById('height').value,
            functionalClass: document.getElementById('functionalClass').value,
            severity: document.getElementById('severity').value,
            nextVisitDate: document.getElementById('nextVisitDate').value,
            medications: document.getElementById('medications').value.trim(),
        };

        if (id) {
            const idx = patients.findIndex(p => p.id === id);
            if (idx !== -1) {
                patients[idx] = { ...patients[idx], ...patientData };

                // Add operation if filled
                const opName = document.getElementById('opName').value.trim();
                if (opName && operationBlock.style.display !== 'none') {
                    const op = {
                        id: generateId(),
                        date: document.getElementById('opDate').value,
                        type: document.getElementById('opType').value,
                        name: opName,
                        hospital: document.getElementById('opHospital').value.trim(),
                        surgeon: document.getElementById('opSurgeon').value.trim(),
                        outcome: document.getElementById('opOutcome').value,
                        complications: document.getElementById('opComplications').value.trim(),
                        notes: document.getElementById('opNotes').value.trim()
                    };
                    patients[idx].operations.push(op);
                }
            }
        } else {
            patientData.id = generateId();
            patientData.registeredAt = new Date().toISOString().split('T')[0];
            patientData.events = [];
            patientData.operations = [];

            // Add operation if filled
            const opName = document.getElementById('opName').value.trim();
            if (opName && operationBlock.style.display !== 'none') {
                patientData.operations.push({
                    id: generateId(),
                    date: document.getElementById('opDate').value,
                    type: document.getElementById('opType').value,
                    name: opName,
                    hospital: document.getElementById('opHospital').value.trim(),
                    surgeon: document.getElementById('opSurgeon').value.trim(),
                    outcome: document.getElementById('opOutcome').value,
                    complications: document.getElementById('opComplications').value.trim(),
                    notes: document.getElementById('opNotes').value.trim()
                });
            }

            patients.push(patientData);
        }

        savePatients(patients);
        closeModals();
        renderTable();
    });

    // View patient
    window.viewPatient = function(id) {
        const patients = getPatients();
        const p = patients.find(pt => pt.id === id);
        if (!p) return;

        const bsa = calculateBSA(parseFloat(p.weight), parseFloat(p.height));

        const operationsHtml = (p.operations && p.operations.length > 0) ? `
            <hr class="patient-card__divider">
            <h3 class="patient-card__section-title">Хирургическое лечение</h3>
            ${p.operations.map(op => `
                <div class="operation-card">
                    <div class="patient-card__row">
                        <div class="patient-card__field">
                            <div class="patient-card__label">Операция</div>
                            <div class="patient-card__value">${escapeHtml(op.name)}</div>
                        </div>
                        <div class="patient-card__field">
                            <div class="patient-card__label">Дата</div>
                            <div class="patient-card__value">${formatDate(op.date)}</div>
                        </div>
                    </div>
                    <div class="patient-card__row">
                        <div class="patient-card__field">
                            <div class="patient-card__label">Тип</div>
                            <div class="patient-card__value">${escapeHtml(op.type)}</div>
                        </div>
                        <div class="patient-card__field">
                            <div class="patient-card__label">Результат</div>
                            <div class="patient-card__value">${escapeHtml(op.outcome)}</div>
                        </div>
                    </div>
                    ${op.hospital ? `<div class="patient-card__row"><div class="patient-card__field">
                        <div class="patient-card__label">Клиника</div>
                        <div class="patient-card__value">${escapeHtml(op.hospital)}</div>
                    </div>
                    <div class="patient-card__field">
                        <div class="patient-card__label">Хирург</div>
                        <div class="patient-card__value">${escapeHtml(op.surgeon)}</div>
                    </div></div>` : ''}
                    ${op.notes ? `<div class="patient-card__row"><div class="patient-card__field">
                        <div class="patient-card__label">Детали</div>
                        <div class="patient-card__value">${escapeHtml(op.notes)}</div>
                    </div></div>` : ''}
                    ${op.complications ? `<div class="patient-card__row"><div class="patient-card__field">
                        <div class="patient-card__label">Осложнения</div>
                        <div class="patient-card__value">${escapeHtml(op.complications)}</div>
                    </div></div>` : ''}
                </div>
            `).join('')}
        ` : '';

        const timelineHtml = renderTimeline(p);

        const viewContent = document.getElementById('viewContent');
        viewContent.innerHTML = `
            <div class="patient-card">
                <div class="patient-card__row">
                    <div class="patient-card__field">
                        <div class="patient-card__label">ФИО</div>
                        <div class="patient-card__value">${escapeHtml(p.lastName)} ${escapeHtml(p.firstName)} ${escapeHtml(p.middleName)}</div>
                    </div>
                </div>
                <div class="patient-card__row">
                    <div class="patient-card__field">
                        <div class="patient-card__label">Дата рождения</div>
                        <div class="patient-card__value">${formatDate(p.birthDate)}</div>
                    </div>
                    <div class="patient-card__field">
                        <div class="patient-card__label">Возраст</div>
                        <div class="patient-card__value">${calculateAge(p.birthDate)}</div>
                    </div>
                    <div class="patient-card__field">
                        <div class="patient-card__label">Пол</div>
                        <div class="patient-card__value">${p.gender === 'М' ? 'Мужской' : 'Женский'}</div>
                    </div>
                </div>
                <hr class="patient-card__divider">
                <h3 class="patient-card__section-title">Антропометрия и функциональный статус</h3>
                <div class="patient-card__row">
                    <div class="patient-card__field">
                        <div class="patient-card__label">Вес</div>
                        <div class="patient-card__value">${p.weight ? p.weight + ' кг' : '—'}</div>
                    </div>
                    <div class="patient-card__field">
                        <div class="patient-card__label">Рост</div>
                        <div class="patient-card__value">${p.height ? p.height + ' см' : '—'}</div>
                    </div>
                    <div class="patient-card__field">
                        <div class="patient-card__label">ППТ</div>
                        <div class="patient-card__value">${bsa ? bsa + ' м²' : '—'}</div>
                    </div>
                </div>
                <div class="patient-card__row">
                    <div class="patient-card__field">
                        <div class="patient-card__label">Функциональный класс</div>
                        <div class="patient-card__value">${p.functionalClass ? 'ФК ' + p.functionalClass : '—'}</div>
                    </div>
                    <div class="patient-card__field">
                        <div class="patient-card__label">Тяжесть порока</div>
                        <div class="patient-card__value">${p.severity ? p.severity.charAt(0).toUpperCase() + p.severity.slice(1) : '—'}</div>
                    </div>
                </div>
                <hr class="patient-card__divider">
                <div class="patient-card__row">
                    <div class="patient-card__field">
                        <div class="patient-card__label">Диагноз (ВПС)</div>
                        <div class="patient-card__value">${escapeHtml(p.diagnosis)}</div>
                    </div>
                    <div class="patient-card__field">
                        <div class="patient-card__label">Статус</div>
                        <div class="patient-card__value">${statusBadge(p.status)}</div>
                    </div>
                </div>
                ${p.diagnosisDetail ? `
                <div class="patient-card__row">
                    <div class="patient-card__field">
                        <div class="patient-card__label">Уточнение диагноза</div>
                        <div class="patient-card__value">${escapeHtml(p.diagnosisDetail)}</div>
                    </div>
                </div>` : ''}
                ${p.medications ? `
                <div class="patient-card__row">
                    <div class="patient-card__field">
                        <div class="patient-card__label">Текущая терапия</div>
                        <div class="patient-card__value">${escapeHtml(p.medications)}</div>
                    </div>
                </div>` : ''}
                ${operationsHtml}
                <hr class="patient-card__divider">
                <div class="patient-card__row">
                    <div class="patient-card__field">
                        <div class="patient-card__label">Родитель / опекун</div>
                        <div class="patient-card__value">${escapeHtml(p.parentName) || '—'}</div>
                    </div>
                    <div class="patient-card__field">
                        <div class="patient-card__label">Телефон</div>
                        <div class="patient-card__value">${escapeHtml(p.parentPhone) || '—'}</div>
                    </div>
                </div>
                <div class="patient-card__row">
                    <div class="patient-card__field">
                        <div class="patient-card__label">Дата регистрации</div>
                        <div class="patient-card__value">${formatDate(p.registeredAt)}</div>
                    </div>
                    <div class="patient-card__field">
                        <div class="patient-card__label">Следующий визит</div>
                        <div class="patient-card__value">${formatDate(p.nextVisitDate)}</div>
                    </div>
                </div>
                ${timelineHtml}
            </div>
        `;

        // Bind add-event form
        const addEventForm = document.getElementById('addEventForm');
        if (addEventForm) {
            const toggleBtn = document.getElementById('toggleEventForm');
            const eventFormBlock = document.getElementById('eventFormBlock');

            toggleBtn.addEventListener('click', () => {
                eventFormBlock.style.display = eventFormBlock.style.display === 'none' ? 'block' : 'none';
            });

            addEventForm.addEventListener('submit', (ev) => {
                ev.preventDefault();
                const pts = getPatients();
                const patient = pts.find(pt => pt.id === id);
                if (!patient) return;

                const newEvent = {
                    id: generateId(),
                    date: document.getElementById('eventDate').value,
                    type: document.getElementById('eventType').value,
                    title: document.getElementById('eventTitle').value.trim(),
                    description: document.getElementById('eventDescription').value.trim(),
                    doctor: document.getElementById('eventDoctor').value.trim()
                };

                patient.events.push(newEvent);
                savePatients(pts);
                window.viewPatient(id); // re-render
            });
        }

        viewModal.classList.add('open');
    };

    // Render timeline
    function renderTimeline(p) {
        const events = (p.events || []).slice().sort((a, b) => new Date(b.date) - new Date(a.date));

        return `
            <hr class="patient-card__divider">
            <div class="timeline-header">
                <h3 class="patient-card__section-title">История наблюдения</h3>
                <button type="button" class="btn btn--small btn--primary" id="toggleEventForm">+ Добавить запись</button>
            </div>
            <div id="eventFormBlock" style="display:none;">
                <form id="addEventForm" class="event-form">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="eventDate">Дата *</label>
                            <input type="date" id="eventDate" class="input" required value="${new Date().toISOString().split('T')[0]}">
                        </div>
                        <div class="form-group">
                            <label for="eventType">Тип *</label>
                            <select id="eventType" class="input" required>
                                ${Object.entries(EVENT_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="eventTitle">Заголовок *</label>
                        <input type="text" id="eventTitle" class="input" required placeholder="Например: Контрольное ЭхоКГ">
                    </div>
                    <div class="form-group">
                        <label for="eventDescription">Описание</label>
                        <textarea id="eventDescription" class="input textarea" rows="2" placeholder="Результаты, заключение..."></textarea>
                    </div>
                    <div class="form-group">
                        <label for="eventDoctor">Врач</label>
                        <input type="text" id="eventDoctor" class="input" placeholder="ФИО врача">
                    </div>
                    <button type="submit" class="btn btn--primary btn--small">Сохранить запись</button>
                </form>
            </div>
            ${events.length > 0 ? `
                <div class="timeline">
                    ${events.map(ev => `
                        <div class="timeline__item">
                            <div class="timeline__dot"></div>
                            <div class="timeline__content">
                                <div class="timeline__header">
                                    <span class="timeline__date">${formatDate(ev.date)}</span>
                                    ${eventTypeBadge(ev.type)}
                                </div>
                                <div class="timeline__title">${escapeHtml(ev.title)}</div>
                                ${ev.description ? `<div class="timeline__desc">${escapeHtml(ev.description)}</div>` : ''}
                                ${ev.doctor ? `<div class="timeline__doctor">Врач: ${escapeHtml(ev.doctor)}</div>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : '<p style="color: var(--gray-400); margin-top: 12px;">Записей пока нет</p>'}
        `;
    }

    // Edit patient
    window.editPatient = function(id) {
        const patients = getPatients();
        const p = patients.find(pt => pt.id === id);
        if (!p) return;

        modalTitle.textContent = 'Редактировать пациента';
        document.getElementById('patientId').value = p.id;
        document.getElementById('lastName').value = p.lastName;
        document.getElementById('firstName').value = p.firstName;
        document.getElementById('middleName').value = p.middleName || '';
        document.getElementById('birthDate').value = p.birthDate;
        document.getElementById('gender').value = p.gender;
        document.getElementById('diagnosis').value = p.diagnosis;
        document.getElementById('diagnosisDetail').value = p.diagnosisDetail || '';
        document.getElementById('status').value = p.status;
        document.getElementById('parentName').value = p.parentName || '';
        document.getElementById('parentPhone').value = p.parentPhone || '';
        document.getElementById('notes').value = p.notes || '';
        document.getElementById('weight').value = p.weight || '';
        document.getElementById('height').value = p.height || '';
        document.getElementById('functionalClass').value = p.functionalClass || '';
        document.getElementById('severity').value = p.severity || '';
        document.getElementById('nextVisitDate').value = p.nextVisitDate || '';
        document.getElementById('medications').value = p.medications || '';

        // Reset operation block
        operationBlock.style.display = 'none';
        document.getElementById('opDate').value = '';
        document.getElementById('opType').value = '';
        document.getElementById('opName').value = '';
        document.getElementById('opHospital').value = '';
        document.getElementById('opSurgeon').value = '';
        document.getElementById('opOutcome').value = '';
        document.getElementById('opComplications').value = '';
        document.getElementById('opNotes').value = '';

        updateBSA();
        patientModal.classList.add('open');
    };

    // Delete patient
    window.deletePatient = function(id) {
        if (!confirm('Удалить пациента из реестра?')) return;
        let patients = getPatients();
        patients = patients.filter(p => p.id !== id);
        savePatients(patients);
        renderTable();
    };

    // Export CSV
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            const patients = getFilteredPatients();
            const headers = ['№', 'Фамилия', 'Имя', 'Отчество', 'Дата рождения', 'Возраст', 'Пол', 'Диагноз', 'Тяжесть', 'ФК', 'Статус', 'Вес (кг)', 'Рост (см)', 'Дата след. визита', 'Кол-во операций'];

            const rows = patients.map((p, i) => [
                i + 1,
                p.lastName, p.firstName, p.middleName || '',
                formatDate(p.birthDate),
                calculateAge(p.birthDate),
                p.gender,
                p.diagnosis,
                p.severity || '',
                p.functionalClass || '',
                p.status,
                p.weight || '',
                p.height || '',
                formatDate(p.nextVisitDate),
                (p.operations || []).length
            ]);

            const csvContent = '\uFEFF' + [headers, ...rows].map(row =>
                row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(';')
            ).join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'cardioreestr_export_' + new Date().toISOString().split('T')[0] + '.csv';
            link.click();
            URL.revokeObjectURL(url);
        });
    }

    // Filters
    searchInput.addEventListener('input', renderTable);
    filterDiagnosis.addEventListener('change', renderTable);
    filterAge.addEventListener('change', renderTable);
    filterStatus.addEventListener('change', renderTable);

    renderTable();

    // Auto-open patient from URL
    if (autoOpenId) {
        setTimeout(() => window.viewPatient(autoOpenId), 100);
    }
}

// ===== Dashboard (index.html) =====
function initDashboard() {
    const dashboardSection = document.getElementById('dashboardSection');
    if (!dashboardSection) return;

    loadDemoData();
    const patients = getPatients();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(today);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    const endOfMonth = new Date(today);
    endOfMonth.setDate(endOfMonth.getDate() + 30);

    const overdue = [];
    const thisWeek = [];
    const thisMonth = [];

    patients.forEach(p => {
        if (!p.nextVisitDate) return;
        const visitDate = new Date(p.nextVisitDate);
        visitDate.setHours(0, 0, 0, 0);

        if (visitDate < today) {
            const diffDays = Math.floor((today - visitDate) / (1000 * 60 * 60 * 24));
            overdue.push({ ...p, daysAgo: diffDays });
        } else if (visitDate <= endOfWeek) {
            const diffDays = Math.floor((visitDate - today) / (1000 * 60 * 60 * 24));
            thisWeek.push({ ...p, daysUntil: diffDays });
        } else if (visitDate <= endOfMonth) {
            const diffDays = Math.floor((visitDate - today) / (1000 * 60 * 60 * 24));
            thisMonth.push({ ...p, daysUntil: diffDays });
        }
    });

    if (overdue.length === 0 && thisWeek.length === 0 && thisMonth.length === 0) {
        dashboardSection.style.display = 'none';
        return;
    }

    function renderVisitRow(p, timeText, cls) {
        return `
            <div class="visit-row ${cls}">
                <div class="visit-row__info">
                    <strong>${escapeHtml(p.lastName)} ${escapeHtml(p.firstName)}</strong>
                    <span class="visit-row__diagnosis">${escapeHtml(p.diagnosis)}</span>
                </div>
                <div class="visit-row__time">${timeText}</div>
                <a href="registry.html?patient=${p.id}" class="btn btn--small btn--secondary">Просмотр</a>
            </div>
        `;
    }

    let html = '';

    if (overdue.length > 0) {
        html += `<div class="visit-group visit-group--overdue">
            <h4 class="visit-group__title">Просрочено (${overdue.length})</h4>
            ${overdue.sort((a, b) => b.daysAgo - a.daysAgo).map(p =>
                renderVisitRow(p, `${p.daysAgo} дн. назад`, 'visit-row--overdue')
            ).join('')}
        </div>`;
    }

    if (thisWeek.length > 0) {
        html += `<div class="visit-group visit-group--week">
            <h4 class="visit-group__title">На этой неделе (${thisWeek.length})</h4>
            ${thisWeek.sort((a, b) => a.daysUntil - b.daysUntil).map(p =>
                renderVisitRow(p, p.daysUntil === 0 ? 'Сегодня' : `через ${p.daysUntil} дн.`, 'visit-row--week')
            ).join('')}
        </div>`;
    }

    if (thisMonth.length > 0) {
        html += `<div class="visit-group">
            <h4 class="visit-group__title">В ближайший месяц (${thisMonth.length})</h4>
            ${thisMonth.sort((a, b) => a.daysUntil - b.daysUntil).map(p =>
                renderVisitRow(p, `через ${p.daysUntil} дн.`, '')
            ).join('')}
        </div>`;
    }

    dashboardSection.innerHTML = `
        <h2 class="section-title">Ближайшие визиты</h2>
        ${html}
    `;
}

// ===== Statistics Page Logic =====
function initStatistics() {
    const totalEl = document.getElementById('totalPatients');
    if (!totalEl) return;

    loadDemoData();
    const patients = getPatients();

    // Summary
    const total = patients.length;
    const active = patients.filter(p => p.status === 'На учёте (наблюдение)').length;
    const operated = patients.filter(p => p.status === 'Послеоперационное наблюдение').length;
    const waiting = patients.filter(p => p.status === 'Ожидает операции').length;
    const removed = patients.filter(p => p.status === 'Снят с учёта').length;

    totalEl.textContent = total;
    document.getElementById('activePatients').textContent = active;
    document.getElementById('operatedPatients').textContent = operated;
    document.getElementById('waitingPatients').textContent = waiting;
    document.getElementById('removedPatients').textContent = removed;

    // Diagnosis chart
    const diagCounts = {};
    patients.forEach(p => {
        diagCounts[p.diagnosis] = (diagCounts[p.diagnosis] || 0) + 1;
    });
    renderBarChart('diagnosisChart', diagCounts);

    // Age chart
    const ageGroups = { '0–1': 0, '1–3': 0, '3–7': 0, '7–12': 0, '12–18': 0 };
    patients.forEach(p => {
        const age = getAgeYears(p.birthDate);
        if (age < 1) ageGroups['0–1']++;
        else if (age < 3) ageGroups['1–3']++;
        else if (age < 7) ageGroups['3–7']++;
        else if (age < 12) ageGroups['7–12']++;
        else ageGroups['12–18']++;
    });
    renderBarChart('ageChart', ageGroups);

    // Gender chart
    const males = patients.filter(p => p.gender === 'М').length;
    const females = patients.filter(p => p.gender === 'Ж').length;
    const genderContainer = document.getElementById('genderChart');
    const mPct = total ? Math.round((males / total) * 100) : 0;
    const fPct = total ? 100 - mPct : 0;
    genderContainer.innerHTML = `
        <div class="gender-bar">
            <div class="gender-bar__male" style="width: ${mPct}%"></div>
            <div class="gender-bar__female" style="width: ${fPct}%"></div>
        </div>
        <div class="gender-legend">
            <div class="gender-legend__item">
                <div class="gender-legend__dot gender-legend__dot--male"></div>
                Мальчики: ${males} (${mPct}%)
            </div>
            <div class="gender-legend__item">
                <div class="gender-legend__dot gender-legend__dot--female"></div>
                Девочки: ${females} (${fPct}%)
            </div>
        </div>
    `;

    // Status chart
    const statusCounts = {
        'На учёте (наблюдение)': active,
        'Ожидает операции': waiting,
        'Послеоп. наблюдение': operated,
        'Снят с учёта': removed
    };
    renderBarChart('statusChart', statusCounts);

    // ===== NEW: Clinical Statistics =====

    // Severity chart
    const severityCounts = { 'лёгкий': 0, 'средней тяжести': 0, 'тяжёлый': 0 };
    patients.forEach(p => {
        if (p.severity && severityCounts[p.severity] !== undefined) {
            severityCounts[p.severity]++;
        }
    });
    renderBarChart('severityChart', {
        'Лёгкий': severityCounts['лёгкий'],
        'Средней тяжести': severityCounts['средней тяжести'],
        'Тяжёлый': severityCounts['тяжёлый']
    });

    // Functional class chart
    const fcCounts = { 'I': 0, 'II': 0, 'III': 0, 'IV': 0 };
    patients.forEach(p => {
        if (p.functionalClass && fcCounts[p.functionalClass] !== undefined) {
            fcCounts[p.functionalClass]++;
        }
    });
    renderBarChart('fcChart', {
        'ФК I': fcCounts['I'],
        'ФК II': fcCounts['II'],
        'ФК III': fcCounts['III'],
        'ФК IV': fcCounts['IV']
    });

    // Operative activity by year
    const opsByYear = {};
    patients.forEach(p => {
        (p.operations || []).forEach(op => {
            if (op.date) {
                const year = new Date(op.date).getFullYear();
                opsByYear[year] = (opsByYear[year] || 0) + 1;
            }
        });
    });
    const sortedYears = {};
    Object.keys(opsByYear).sort().forEach(y => { sortedYears[y] = opsByYear[y]; });
    renderBarChart('opsChart', Object.keys(sortedYears).length > 0 ? sortedYears : { 'Нет данных': 0 });

    // Operation outcomes
    const outcomeCounts = { 'Успешно': 0, 'Осложнения': 0, 'Требуется реоперация': 0 };
    patients.forEach(p => {
        (p.operations || []).forEach(op => {
            if (op.outcome && outcomeCounts[op.outcome] !== undefined) {
                outcomeCounts[op.outcome]++;
            }
        });
    });
    renderBarChart('outcomesChart', outcomeCounts);

    // Average age at operation by diagnosis
    const ageAtOpByDiag = {};
    patients.forEach(p => {
        (p.operations || []).forEach(op => {
            if (op.date) {
                const ageAtOp = getAgeAtDate(p.birthDate, op.date);
                if (!ageAtOpByDiag[p.diagnosis]) {
                    ageAtOpByDiag[p.diagnosis] = { sum: 0, count: 0 };
                }
                ageAtOpByDiag[p.diagnosis].sum += ageAtOp;
                ageAtOpByDiag[p.diagnosis].count++;
            }
        });
    });
    const avgAgeData = {};
    Object.entries(ageAtOpByDiag).forEach(([diag, data]) => {
        avgAgeData[diag] = +(data.sum / data.count).toFixed(1);
    });
    renderBarChart('avgAgeChart', Object.keys(avgAgeData).length > 0 ? avgAgeData : { 'Нет данных': 0 });
}

function renderBarChart(containerId, data) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const maxVal = Math.max(...Object.values(data), 1);

    container.innerHTML = Object.entries(data).map(([label, value]) => {
        const pct = (value / maxVal) * 100;
        return `
            <div class="chart-bar">
                <div class="chart-bar__label">${label}</div>
                <div class="chart-bar__track">
                    <div class="chart-bar__fill" style="width: ${pct}%"></div>
                </div>
                <div class="chart-bar__value">${value}</div>
            </div>
        `;
    }).join('');
}

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
    initDashboard();
    initRegistry();
    initStatistics();
});
