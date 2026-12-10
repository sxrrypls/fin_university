"use strict";
const byId = id => document.getElementById(id);
const heatmap = [
  ["Административный", [
    [3, "Путь от брифа до соглашения может быть долгим", "Ввести шаблон брифа и ответственного координатора", "Медиана дней до согласования"],
    [2, "Графики команд и наставников могут расходиться", "Зафиксировать доступные окна консультаций", "Доля встреч, перенесённых за неделю"],
    [3, "Права на результаты могут обсуждаться после завершения", "Согласовывать условия использования перед стартом", "Доля проектов с согласованными правами на дату старта"]
  ]],
  ["Информационный", [
    [3, "Вузу трудно увидеть запрос, банку — найти команду", "Создать каталог задач и общую таксономию навыков", "Доля брифов, для которых нашли команды"],
    [3, "Данные могут оказаться недоступны или неполны", "Провести входной контроль и выдать обезличенный набор", "Доля задач с доступной и проверенной выборкой"],
    [2, "Кафедра может не получить сведения о внедрении", "Ввести карточку результата и отчёт партнёра", "Доля завершённых задач с обратной связью"]
  ]],
  ["Культурный", [
    [2, "Банк и вуз могут ожидать разных результатов", "Согласовать учебную цель и бизнес-задачу на старте", "Доля брифов с двумя согласованными целями"],
    [3, "Студенты могут бояться показывать промежуточные ошибки", "Ввести регулярный разбор экспериментов с наставником", "Доля команд, показавших промежуточный результат"],
    [2, "Учебная защита может стать последним контактом", "Приглашать партнёра на защиту и оформлять решение о пилоте", "Доля кейсов, рассмотренных партнёром для пилота"]
  ]]
];
const criteria = [
  ["Старт первого кейса за месяц", 35],
  ["Доступность для всей группы", 30],
  ["Готовность данных и инфраструктуры", 20],
  ["Возможность получить внешний эффект", 15]
];
const tracks = {
  a:{title:"А · «Цифровой шторм»", scores:[2,2,3,5],
    plus:"Быстрая обратная связь от первых покупателей. Сильные команды учатся превращать разработки в продукты.",
    minus:"Отбор по готовности идеи ограничивает участие первокурсников. На поиск клиента и наставника может уйти больше месяца.",
    rollout:"Запустить мини-акселератор для команд, уже завершивших учебный кейс и проверивших потребность пользователя."},
  b:{title:"Б · «Нейросеть территорий»", scores:[2,3,2,5],
    plus:"Региональный заказчик задаёт измеримый эффект, а результаты можно применить сразу в нескольких программах.",
    minus:"Пилот зависит от доступа к разнородным региональным данным. Для оценки влияния на регион требуется более длинный период.",
    rollout:"Начать с одного партнёра, одной открытой выборки и одной задачи, например сопоставления вакансий с содержанием модулей."},
  c:{title:"В · «Сингулярность кампуса»", scores:[5,5,4,3],
    plus:"Подбор и короткий учебный кейс доступны всей группе, даже если у студента пока нет стартапа или контакта в компании.",
    minus:"Нужны владельцы каталога, поддержка наставников и правила обмена данными. Рост числа заявок сам по себе не показывает качества работы.",
    rollout:"Связать результаты диагностики, запись на консультацию и первый проект в едином маршруте. Начать с одной группы и двух типовых кейсов."}
};
const skills = [
  {name:"SQL", start:3, module:"SQL · объединение таблиц и проверка полноты записей"},
  {name:"Python", start:2, module:"Python · обработка таблиц и воспроизводимый анализ"},
  {name:"Статистика", start:3, module:"Статистика · выборка и интерпретация разброса"}
];
const projects = {
  risk: {name:"Сбер · качество кредитных данных", required:[2,2,4], task:"Составить отчёт о пропусках и дубликатах в синтетической выборке."},
  data: {name:"ВТБ · загрузка банковских сервисов", required:[4,4,2], task:"Собрать почасовые агрегаты из учебного журнала событий."}
};
const demand = [
  {name:"Инженерия данных", trend:6, sensitivity:3, action:"разработка пайплайнов и контроль качества данных"},
  {name:"Валидация моделей", trend:5, sensitivity:8, action:"проверка устойчивости и объяснимости моделей"},
  {name:"Визуальная аналитика", trend:3, sensitivity:1, action:"проектирование интерактивных отчётов"}
];
const patentTopics = {
  graph:{name:"Графовый анализ риска", scope:"Графовые методы для поиска взаимосвязанных подозрительных операций.",
    trial:"На отложенной выборке сравнить долю верных сигналов при одинаковом числе предупреждений с действующим подходом."},
  syn:{name:"Синтетические данные", scope:"Финансовые учебные и тестовые наборы без раскрытия исходных записей.",
    trial:"Измерить долю задач, решаемых на синтетической выборке, и оценить риск восстановления исходных записей."},
  doc:{name:"Извлечение из документов", scope:"Извлечение реквизитов и таблиц из счетов и финансовой отчётности.",
    trial:"Измерить время проверки документа и частоту ручных исправлений на шаблонах, которых не было в обучении."}
};
const patentSnapshot = "2026-11-23";
// Встроенные публикации — ручная выборка. Для семейств с несколькими
// найденными записями хранится идентификатор и считается самая ранняя запись.
const seedPatents = [];
let patentRecords = [...seedPatents];
const pilotInputs = {};
const cases = {
  risk:[
    ["Составить профиль качества синтетической таблицы: типы, пропуски и дубликаты.", "Воспроизводимый отчёт с объяснением каждого показателя."],
    ["Собрать конвейер проверки правил качества.", "Набор автоматических тестов и обработка некорректных записей."],
    ["Проверить модель обнаружения сдвигов в распределениях на нескольких периодах.", "Сравнение с пороговым правилом и разбор ложных тревог."],
    ["Спроектировать пилот мониторинга и процедуру реакции на предупреждения.", "Согласованный план испытаний и оценка затрат."]
  ],
  data:[
    ["Построить почасовой профиль нагрузки на синтетическом журнале событий.", "Корректная агрегация и объяснение пиков."],
    ["Собрать пайплайн агрегации событий с проверкой повторной загрузки.", "Повторный прогон сохраняет те же итоги."],
    ["Проверить прогноз нагрузки по временным отрезкам.", "Сравнение ошибки с сезонной базовой моделью."],
    ["Спроектировать пилот планирования ресурсов для банковского сервиса.", "Метрики эффекта, критерии отката и отзыв партнёра."]
  ]
};
const events = {
  feedback:["Микрокурс · улучшение ИИ-тьютора",20,"Преподаватель подтвердил, что обезличенная обратная связь использована при обновлении модуля."],
  challenge:["Data Challenge · решение задачи партнёра",100,"Решение прошло контрольные тесты, результат принят партнёром."],
  mentor:["Наставничество · создание модуля",50,"Модуль принят преподавателем и использован первокурсниками."],
  anomaly:["Аномалия · ответственное сообщение",40,"Ответственное подразделение подтвердило уникальность и значимость сообщения."],
  market:["Рыночная ценность · первый клиент",150,"Акселератор подтвердил работающий MVP и факт первой оплаты."],
  export:["Экспорт знаний · открытый модуль",70,"Кафедра подтвердила, что модуль об истории российской финансовой инженерии использован другой образовательной платформой."]
};
const rewards = {
  "reward-mentor":["Консультация с наставником",60,"Индивидуальный разбор идеи или первого результата по проекту."],
  "reward-workshop":["Проектный практикум",90,"Дополнительная практическая сессия по подготовке данных и проверке решения."],
  "reward-lab":["Дополнительная сессия в лаборатории",120,"Дополнительное окно для командной работы над прототипом."]
};
// Одни и те же правила отображаются в «Этике ИИ» и применяются сервисами.
const ethicsRules = {
  mentorship:{value:"Преемственность традиций", where:"Публикация кейса", code:"caseReviewed", allow:({caseReviewed}) => caseReviewed,
    example:"Карточка кейса остаётся черновиком, пока преподаватель и наставник не проверят её."},
  attribution:{value:"Порядочность", where:"Публикация кейса и патентный реестр", code:"hasSources", allow:({hasSources}) => hasSources,
    example:"Кейс требует указания автора и источника данных. Мониторинг допускает в расчёт записи только с номером публикации, датой и семейством."},
  publicBenefit:{value:"Патриотизм", where:"Открытая публикация кейса", code:"hasPublicBenefitAndRights", allow:({hasPublicBenefitAndRights}) => hasPublicBenefitAndRights,
    example:"Открытая версия подходит для передачи другой российской образовательной площадке после подтверждения пользы и прав на повторное использование."},
  learningFirst:{value:"Приоритет духовного над материальным", where:"Подбор R&D", code:"evidenceScore + interestScore", weight:({evidenceScore, interestScore}) => evidenceScore + interestScore,
    example:"Алгоритм ранжирует проекты по подтверждённым навыкам и интересу. Кошелёк FinCoin не участвует в расчёте."},
  quality:{value:"Профессионализм", where:"Двухлетний прогноз", code:"previous > 0 && recent > 0", allow:({previous, recent}) => previous > 0 && recent > 0,
    example:"Если в одном из сравниваемых периодов нет семейства нужной темы, модель выводит «Данные не найдены» и не даёт числового прогноза."},
  novelty:{value:"Процесс созидания", where:"Коммерческий сценарий", code:"noveltyReview", allow:({noveltyReview}) => noveltyReview,
    example:"Тема может получить рекомендацию к платному пилоту только после проверки отличия от аналогов и условий использования результата."},
  consent:{value:"Партнёрство", where:"Подбор R&D", code:"consent && skillsVerified", allow:({consent, skillsVerified}) => consent && skillsVerified,
    example:"Карточка для наставника появляется после согласия студента и подтверждения навыков. В неё входят только имя, учебный контакт и навыки."},
  foresight:{value:"Проактивность", where:"Прогноз спроса на навыки", code:"independentSignals", allow:({independentSignals}) => independentSignals,
    example:"Алгоритм заранее подсвечивает приоритетный навык. Кафедре предлагает начать обсуждение после независимого подтверждения сигнала."},
  development:{value:"Постоянное развитие", where:"Цифровой двойник", code:"skillsVerified", allow:({skillsVerified}) => skillsVerified,
    example:"Самооценка не меняет подтверждённый профиль. После проверки работы система использует её результат и предлагает микромодуль для закрытия разрыва."},
  challenge:{value:"Первенство", where:"Цифровой двойник", code:"optedIn && maxGap <= 1 && skillsVerified", allow:({optedIn, maxGap, skillsVerified}) => optedIn && maxGap <= 1 && skillsVerified,
    example:"Усложнённый эксперимент предлагается по выбору студента, когда от требований проекта его отделяет максимум один уровень навыка."}
};

function showPage(page, focus = false) {
  document.querySelectorAll("main > section").forEach(section => {
    section.hidden = section.id !== page;
  });
  document.querySelectorAll("[data-page]").forEach(button => {
    button.setAttribute("aria-current", button.dataset.page === page ? "true" : "false");
  });
  if (focus) byId(page).focus({preventScroll:true});
}
document.querySelector("nav").addEventListener("click", ({target}) => {
  if (target.dataset.page) showPage(target.dataset.page, true);
});
showPage("diagnosis");

const phases = ["Вход", "Работа", "Внедрение"];
byId("heat").innerHTML = heatmap.map(([name, row], rowIndex) =>
  '<tr><th scope="row">' + name + '</th>' + row.map(([level], colIndex) =>
    '<td><button class="heat' + level + '" data-row="' + rowIndex + '" data-col="' + colIndex +
    '" aria-pressed="false" aria-label="' + name + ', ' + phases[colIndex] + ', риск ' + level + ' из 3">' +
    level + '</button></td>').join("") + '</tr>'
).join("");
function showHeat(button) {
  byId("heat").querySelectorAll("button").forEach(cell => cell.setAttribute("aria-pressed", String(cell === button)));
  const [name, row] = heatmap[Number(button.dataset.row)];
  const col = Number(button.dataset.col);
  const [, reason, action, metric] = row[col];
  byId("heatDetail").innerHTML = '<strong>' + name + ' · ' + phases[col] + '</strong><br>' +
    reason + '. ' + action + '. <br><strong>Проверка.</strong> ' + metric + '.';
}
byId("heat").addEventListener("click", ({target}) => {
  if (target.matches("button")) showHeat(target);
});

const strategyKeys = Object.keys(tracks);
function strategyScore(key) {
  return criteria.reduce((sum, [,weight], index) => sum + weight * tracks[key].scores[index] / 5, 0);
}
byId("strategyMatrix").innerHTML = criteria.map(([name,weight],index) =>
  '<tr><th scope="row">' + name + '</th><td>' + weight + '%</td>' +
    strategyKeys.map(key => '<td>' + tracks[key].scores[index] + '/5</td>').join("") + '</tr>'
).join("") + '<tr><th scope="row">Взвешенный итог</th><td>100%</td>' +
  strategyKeys.map(key => '<td><strong>' + strategyScore(key) + '/100</strong></td>').join("") + '</tr>';
const winningStrategy = strategyKeys.reduce((best,key) => strategyScore(key) > strategyScore(best) ? key : best);
byId("strategyWinner").textContent = 'Выбор для пилота — ' + tracks[winningStrategy].title + ' (' + strategyScore(winningStrategy) +
  '/100). Решили вес быстрого входа и охват всей группы. Стартапы и региональные кейсы можно подключать после проверки основного маршрута.';
function showStrategy(key) {
  const {title, plus, minus, rollout} = tracks[key];
  byId("strategyButtons").querySelectorAll("button").forEach(button =>
    button.setAttribute("aria-current", String(button.dataset.strategy === key))
  );
  byId("strategyDetail").innerHTML = '<h3>' + title + '</h3><p><strong>Плюс.</strong> ' + plus +
    '</p><p><strong>Ограничение.</strong> ' + minus + '</p><p><strong>Реализация.</strong> ' + rollout + '</p>';
}
byId("strategyButtons").addEventListener("click", ({target}) => {
  if (target.dataset.strategy) showStrategy(target.dataset.strategy);
});

byId("skills").innerHTML = skills.map(({name,start},index) =>
  '<label class="control"><span>' + name + ' · <output id="output' + index + '" for="skill' + index +
  '">' + start + '</output>/5</span><input id="skill' + index + '" type="range" min="0" max="5" value="' +
  start + '"></label>'
).join("");
let recommendedProject = null;
function updateMatch() {
  const current = skills.map((_,index) => Number(byId("skill" + index).value));
  current.forEach((level,index) => byId("output" + index).value = level);
  const skillsVerified = byId("skillEvidence").checked;
  const interest = byId("interest").value;
  byId("profileStatus").textContent = "";
  byId("partnerConsent").checked = false;
  if (!ethicsRules.development.allow({skillsVerified})) {
    recommendedProject = null;
    byId("match").textContent = "Постоянное развитие. Сначала сдайте диагностическую работу. Пока профиль не подтверждён, система предложит подготовительный микромодуль.";
    return;
  }
  const ranked = Object.entries(projects).map(([key, project]) => {
    const coverage = project.required.reduce((sum, need, index) => sum + Math.min(current[index] / need, 1), 0);
    const score = ethicsRules.learningFirst.weight({evidenceScore:80 * coverage / current.length, interestScore:interest === key ? 20 : 0});
    return {...project, key, score};
  }).sort((a,b) => b.score - a.score || Number(b.key === interest) - Number(a.key === interest));
  const [best, next] = ranked;
  recommendedProject = best;
  const gaps = best.required.map((need,index) => Math.max(need - current[index], 0));
  const maxGap = Math.max(...gaps);
  const module = maxGap > 0 ? skills[gaps.indexOf(maxGap)].module : "Вводный модуль проекта и встреча с наставником";
  const optedIn = byId("stretch").checked;
  const advanced = ethicsRules.challenge.allow({skillsVerified,maxGap,optedIn});
  byId("match").innerHTML = '<strong>' + best.name + ' · ' + Math.round(best.score) + '/100</strong>' +
    '<p class="meta">Стартовая работа. ' + best.task + '</p><p class="meta"><strong>Следующий шаг.</strong> ' + module +
    '.</p><p class="meta muted">Второй вариант · ' + next.name + ' · ' + Math.round(next.score) + '/100.</p>' +
    (optedIn ? '<p class="meta"><strong>Первенство.</strong> ' + (advanced ? "Можно выбрать эксперимент: проверить гипотезу на второй выборке и обсудить результат с наставником." : "Сначала закройте разрыв по навыкам, затем вернитесь к усложнённому маршруту.") + '</p>' : '');
}
byId("sendProfile").addEventListener("click", () => {
  const consent = byId("partnerConsent").checked;
  const skillsVerified = byId("skillEvidence").checked;
  byId("profileStatus").textContent = ethicsRules.consent.allow({consent,skillsVerified}) && recommendedProject
    ? "Партнёрство. Сформирована учебная карточка для проекта «" + recommendedProject.name + "»: имя, учебный контакт и подтверждённые навыки. Внешняя отправка не выполнялась."
    : "Партнёрство. Карточка закрыта. Требуются согласие студента и подтверждённые навыки.";
});
byId("partnerConsent").addEventListener("change", () => {
  byId("profileStatus").textContent = "";
});
function setTimeline(expanded) {
  byId("rdTimeline").hidden = !expanded;
  byId("showTimeline").setAttribute("aria-expanded", String(expanded));
  byId("showTimeline").textContent = expanded ? "Свернуть план месяца" : "Показать первый месяц";
}
byId("showTimeline").addEventListener("click", () => setTimeline(byId("rdTimeline").hidden));

function updateForecast() {
  const horizon = Number(byId("horizon").value);
  const scenario = {base:0,up:1,down:-1}[byId("scenario").value];
  const rows = demand.map(item => ({
    ...item, score: 100 + horizon * (item.trend + scenario * item.sensitivity)
  })).sort((a,b) => b.score - a.score);
  byId("forecast").innerHTML = '<p class="meta muted">Учебный индекс (сегодня = 100). Формула: 100 + горизонт × годовое изменение по сценарию.</p>' +
    rows.map(row => '<div class="bar-row"><span>' + row.name + '</span><div class="track" aria-hidden="true"><span style="width:' +
      (row.score / 1.7) + '%"></span></div><strong>' + row.score + '</strong></div>').join("") +
    '<p class="callout"><strong>Приоритет в сценарии.</strong> Вынести на обсуждение модуль «' + rows[0].action + '».</p>';
  const independentSignals = byId("industryEvidence").checked;
  byId("forecastPolicy").textContent = ethicsRules.foresight.allow({independentSignals})
    ? "Проактивность. Сигнал подтверждён. Предложение об обновлении модуля можно направить кафедре для рассмотрения."
    : "Проактивность. Сохраняем сигнал для наблюдения. Для предложения кафедре нужно подтверждение партнёров и независимого источника.";
}
function stepYear(date, years) {
  const [y,m,d] = date.split("-").map(Number);
  const maxDay = new Date(Date.UTC(y + years,m,0)).getUTCDate();
  return String(y + years) + "-" + String(m).padStart(2,"0") + "-" + String(Math.min(d,maxDay)).padStart(2,"0");
}
function summarizePatents(asOf) {
  const boundary = stepYear(asOf,-1);
  const startDate = stepYear(asOf,-2);
  const families = new Map();
  patentRecords.forEach(record => {
    const previous = families.get(record.family);
    if (!previous || record.date < previous.date) families.set(record.family,record);
  });
  return Object.keys(patentTopics).map(key => {
    let previous = 0;
    let recent = 0;
    families.forEach(({topic,date}) => {
      if (topic !== key || date > asOf || date <= startDate) return;
      if (date > boundary) recent += 1;
      else previous += 1;
    });
    // Линейная экстраполяция годового темпа, нижняя граница равна нулю.
    const prediction = ethicsRules.quality.allow({previous,recent})
      ? Math.max(0, recent + 2 * (recent - previous)) : null;
    return {key,previous,recent,prediction};
  }).sort((a,b) => (b.prediction ?? -1) - (a.prediction ?? -1) || b.recent - a.recent);
}
function updatePatent() {
  const key = byId("patent").value;
  const topic = patentTopics[key];
  const asOf = patentRecords.reduce((date, record) => record.date > date ? record.date : date, patentSnapshot);
  const ranked = summarizePatents(asOf);
  const selected = ranked.find(item => item.key === key);
  const latest = patentRecords.reduce((date, record) => record.date > date ? record.date : date, "");
  const numberOfFamilies = new Set(patentRecords.map(record => record.family)).size;
  byId("patentCoverage").textContent = !patentRecords.length ? "Патентный реестр пока пуст." : "Срез расчёта " + asOf + ". Самая свежая запись в реестре " + latest + ". Источники: " +
    [...new Set(patentRecords.map(record => record.publication.slice(0,2)))].sort().join(", ") + ". Публикаций: " +
    patentRecords.length + ", семейств: " + numberOfFamilies + ". Выборка тематическая, полнота мирового покрытия не подтверждена.";
  byId("patentRank").innerHTML = ranked.map(row =>
    '<tr><th scope="row">' + patentTopics[row.key].name + '</th><td>' + row.previous +
    '</td><td>' + row.recent + '</td><td><strong>' + (row.prediction ?? "Данные не найдены") + '</strong></td></tr>'
  ).join("");
  const top = ranked[0];
  const leads = top.prediction !== null && ranked.filter(row => row.prediction === top.prediction).length === 1;
  const horizon = stepYear(asOf,2);
  byId("patentLeader").textContent = leads ? "Первый кандидат для исследования к " + horizon + " по активности в выборке — «" + patentTopics[top.key].name + "»."
    : "Однозначный лидер по этой выборке не определён.";
  const outcome = selected.prediction === null ? "Данные не найдены. Для расчёта нужны записи за оба периода."
    : 'К ' + horizon + ' сценарий даёт ' + selected.prediction + ' семейств в годовом окне. ' +
      (leads && top.key === key ? 'Это самый высокий прогноз в выборке.' : 'Сравните с другими темами в таблице.');
  byId("patentResult").innerHTML = '<p><strong>' + topic.name + '.</strong> ' + topic.scope +
    '</p><p><strong>Сценарий актуальности.</strong> ' + outcome +
    '</p><p class="meta"><strong>Проверка на пилоте.</strong> ' + topic.trial +
    '</p><p class="meta muted">Формула: последние 12 месяцев + 2 × изменение к предыдущим 12 месяцам, минимум 0. Это сценарная оценка, точность на внешних данных не измерена.</p>';
  const records = patentRecords.filter(record => record.topic === key).sort((a,b) => b.date.localeCompare(a.date));
  byId("patentRecords").innerHTML = '<ul>' + records.slice(0,20).map(({publication,date}) =>
    '<li><a href="https://patents.google.com/patent/' + publication + '/en" target="_blank" rel="noopener">' + publication + '</a> · ' + date + '</li>'
  ).join("") + '</ul>' + (records.length > 20 ? '<p>Показаны последние 20 публикаций. Полный набор доступен для скачивания.</p>' : '');
  updateMarket();
}
function isValidPatent(record) {
  if (!record || typeof record !== "object") return false;
  const {topic,publication,family,date} = record;
  const hasSources = typeof publication === "string" && /^[A-Z]{2}[0-9]{5,16}[A-Z][0-9]?$/.test(publication) &&
    typeof family === "string" && /^[A-Z0-9/.,_-]{2,50}$/i.test(family) &&
    typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) &&
    new Date(date).toISOString().slice(0,10) === date && date <= new Date().toISOString().slice(0,10);
  return Object.hasOwn(patentTopics,topic) && ethicsRules.attribution.allow({hasSources});
}
byId("patentFile").addEventListener("change", async ({target}) => {
  const file = target.files[0];
  if (!file) return;
  const output = byId("patentImportStatus");
  try {
    if (file.size > 2500000) throw new Error("size");
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data) || !data.length || !data.every(isValidPatent)) throw new Error("format");
    const merged = new Map(patentRecords.map(record => [record.publication,record]));
    const themes = new Map(patentRecords.map(record => [record.family.toUpperCase(),record.topic]));
    for (const record of data) {
      const {topic,publication,date} = record;
      const family = record.family.toUpperCase();
      const existing = merged.get(publication);
      if (existing && (existing.topic !== topic || existing.family.toUpperCase() !== family || existing.date !== date) ||
          themes.has(family) && themes.get(family) !== topic) throw new Error("conflict");
      themes.set(family,topic);
      merged.set(publication,{topic,publication,family,date});
    }
    const added = merged.size - patentRecords.length;
    patentRecords = [...merged.values()];
    updatePatent();
    output.textContent = "Добавлено публикаций: " + added + ". Повторные записи не увеличивают счёт.";
  } catch (error) {
    output.textContent = error.message === "conflict" ? "Импорт не добавлен: публикация или семейство уже отнесены к другой теме либо отличаются метаданные."
      : "Импорт не добавлен. Проверьте формат JSON, поля и даты. Максимум 2,5 МБ.";
  }
  target.value = "";
});
byId("exportPatents").addEventListener("click", () => {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([JSON.stringify(patentRecords,null,2)],{type:"application/json"}));
  link.href = url;
  link.download = "finuniversity-patents.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
});
const marketIds = ["buyer","pilotBudget","pilotCost","novelty"];
function readPilotInputs() {
  return {
    buyer:byId("buyer").checked,
    pilotBudget:byId("pilotBudget").value,
    pilotCost:byId("pilotCost").value,
    novelty:byId("novelty").checked
  };
}
function loadPilotInputs() {
  const saved = pilotInputs[byId("patent").value];
  byId("buyer").checked = saved?.buyer ?? false;
  byId("pilotBudget").value = saved?.pilotBudget ?? "";
  byId("pilotCost").value = saved?.pilotCost ?? "";
  byId("novelty").checked = saved?.novelty ?? false;
}
function updateMarket() {
  const {buyer,pilotBudget,pilotCost,novelty} = readPilotInputs();
  const pricesEntered = pilotBudget !== "" && pilotCost !== "" && [pilotBudget,pilotCost].every(value => Number.isFinite(Number(value)) && Number(value) >= 0);
  const net = pricesEntered ? Number(pilotBudget) - Number(pilotCost) : null;
  const distinct = ethicsRules.novelty.allow({noveltyReview:novelty});
  const canPilot = buyer && distinct && net > 0;
  const missing = [!buyer && "подтверждение от заказчика", net === null && "оценка выручки и затрат",
    net !== null && net <= 0 && "положительный финансовый результат", !distinct && "проверка новизны и прав"].filter(Boolean);
  const economics = net === null ? "" : " Выручка минус затраты за 24 месяца: " + new Intl.NumberFormat("ru-RU",{maximumFractionDigits:2}).format(net) + " тыс. ₽.";
  byId("marketResult").textContent = (canPilot ? "Сценарий коммерциализации на 24 месяца положительный. Следующий шаг — платный пилот и проверка фактического спроса и экономики."
    : "Коммерческий успех пока не подтверждён. Нужно: " + missing.join(", ") + ".") + economics;
}
marketIds.forEach(id => byId(id).addEventListener("input", () => {
  pilotInputs[byId("patent").value] = readPilotInputs();
  updateMarket();
}));
function updateCase() {
  const [task, criteria] = cases[byId("brief").value][Number(byId("year").value) - 1];
  byId("courseCase").innerHTML = '<p><strong>Задание.</strong> ' + task +
    '</p><p><strong>Критерий приёмки.</strong> ' + criteria + '</p>';
}
byId("skills").addEventListener("input", updateMatch);
["interest","skillEvidence","stretch"].forEach(id => byId(id).addEventListener("change", updateMatch));
["horizon","scenario","industryEvidence"].forEach(id => byId(id).addEventListener("change", updateForecast));
byId("patent").addEventListener("change", () => {
  loadPilotInputs();
  updatePatent();
});
["brief","year"].forEach(id => byId(id).addEventListener("change", () => {
  ["caseSources","caseReviewed","casePublic"].forEach(field => byId(field).checked = false);
  byId("caseStatus").textContent = "";
  updateCase();
}));
["caseSources","caseReviewed","casePublic"].forEach(id => byId(id).addEventListener("change", () => {
  byId("caseStatus").textContent = "";
}));
byId("prepareCase").addEventListener("click", () => {
  const hasSources = byId("caseSources").checked;
  const caseReviewed = byId("caseReviewed").checked;
  const hasPublicBenefitAndRights = byId("casePublic").checked;
  const output = byId("caseStatus");
  if (!ethicsRules.attribution.allow({hasSources}) || !ethicsRules.mentorship.allow({caseReviewed})) {
    output.textContent = "Кейс остался черновиком. Для публикации нужны автор, источники и согласование с преподавателем и наставником.";
    return;
  }
  output.textContent = ethicsRules.publicBenefit.allow({hasPublicBenefitAndRights})
    ? "Кейс готов для открытой публикации и повторного использования образовательной площадкой."
    : "Кейс готов для учебной группы. Открытая публикация ждёт подтверждения пользы и прав.";
});

const storageKey = "finuniversity-4-wallet-v1";
const transactions = {...events, ...Object.fromEntries(Object.entries(rewards).map(([key, [name, cost, reason]]) =>
  [key, [name, -cost, reason]]
))};
function readTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (Array.isArray(saved)) return [...new Set(saved.filter(key => Object.hasOwn(transactions,key)))];
  } catch {}
  return null;
}
let ledger = readTransactions() ?? [];
function updateLedger(change) {
  const apply = () => {
    ledger = readTransactions() ?? ledger;
    if (change()) {
      try { localStorage.setItem(storageKey, JSON.stringify(ledger)); } catch {}
    }
    updateWallet();
  };
  if (navigator.locks) {
    navigator.locks.request(storageKey, apply).catch(apply);
  } else {
    apply();
  }
}
function getBalance() {
  return ledger.reduce((sum,key) => sum + transactions[key][1],0);
}
window.addEventListener("storage", event => {
  if (event.key === storageKey) {
    ledger = readTransactions() ?? [];
    updateWallet();
  }
});
byId("event").innerHTML = Object.entries(events).map(([id,[name,score]]) =>
  '<option value="' + id + '">' + name + ' (+' + score + ')</option>').join("");
byId("reward").innerHTML = Object.entries(rewards).map(([id,[name,cost]]) =>
  '<option value="' + id + '">' + name + ' · ' + cost + ' FinCoin</option>').join("");
function updateWallet() {
  byId("eventRule").textContent = events[byId("event").value][2];
  byId("rewardDetail").textContent = rewards[byId("reward").value][2];
  byId("balance").textContent = getBalance() + " FinCoin";
  const purchases = ledger.filter(key => Object.hasOwn(rewards,key));
  byId("purchases").innerHTML = purchases.length ? purchases.map(key => {
    const [name, cost] = rewards[key];
    return '<li>' + name + ' · ' + cost + ' FinCoin</li>';
  }).join("") : '<li class="muted">Покупок пока нет.</li>';
  byId("transactions").innerHTML = ledger.length ? ledger.slice().reverse().map(key => {
    const [name, points, reason] = transactions[key];
    const type = points > 0 ? "Начисление" : "Покупка";
    const amount = (points > 0 ? "+" : "−") + Math.abs(points);
    return '<tr><th scope="row">' + name + '</th><td>' + type + '. ' + reason + '</td><td>' + amount + '</td></tr>';
  }).join("") : '<tr><td colspan="3" class="muted">История пуста. Выберите вклад и подтвердите его проверку.</td></tr>';
}
byId("event").addEventListener("change", () => {
  byId("approved").checked = false;
  byId("walletStatus").textContent = "";
  updateWallet();
});
byId("credit").addEventListener("click", () => {
  const status = byId("walletStatus");
  const key = byId("event").value;
  const approved = byId("approved").checked;
  updateLedger(() => {
    if (ledger.includes(key)) {
      status.textContent = "Этот вклад уже учтён.";
      return false;
    }
    if (!approved) {
      status.textContent = "Требуется подтверждение проверки.";
      return false;
    }
    ledger.push(key);
    status.textContent = "Начислено +" + events[key][1] + " FinCoin.";
    byId("approved").checked = false;
    return true;
  });
});
byId("reward").addEventListener("change", () => {
  byId("rewardStatus").textContent = "";
  updateWallet();
});
byId("redeem").addEventListener("click", () => {
  const key = byId("reward").value;
  const [name, cost] = rewards[key];
  const status = byId("rewardStatus");
  updateLedger(() => {
    if (ledger.includes(key)) {
      status.textContent = "Эта возможность уже оформлена.";
      return false;
    }
    if (getBalance() < cost) {
      status.textContent = "Не хватает " + (cost - getBalance()) + " FinCoin.";
      return false;
    }
    ledger.push(key);
    status.textContent = "Оформлено: «" + name + "». Списано " + cost + " FinCoin.";
    return true;
  });
});

byId("ethicsRules").innerHTML = Object.entries(ethicsRules).map(([key,{value,where,code,example}]) =>
  '<details' + (key === "consent" ? ' open' : '') + '><summary>' + value +
  '</summary><p><strong>' + where + '.</strong> ' + example +
  '</p><p class="meta"><strong>Условие в коде.</strong> <code>' + code.replaceAll("&","&amp;").replaceAll("<","&lt;") +
  '</code></p></details>'
).join("");
byId("goTechnology").addEventListener("click", () => showPage("technology",true));

function setDefaults() {
  showHeat(byId("heat").querySelector("button"));
  showStrategy(winningStrategy);
  skills.forEach(({start},index) => byId("skill" + index).value = start);
  ["interest","horizon","scenario","patent","brief","year","event","reward"].forEach(id => byId(id).selectedIndex = 0);
  ["industryEvidence","stretch","partnerConsent","caseSources","caseReviewed","casePublic"].forEach(id => byId(id).checked = false);
  byId("skillEvidence").checked = true;
  Object.keys(pilotInputs).forEach(key => delete pilotInputs[key]);
  patentRecords = [...seedPatents];
  loadPilotInputs();
  byId("patentImportStatus").textContent = "";
  byId("caseStatus").textContent = "";
  setTimeline(false);
  updateMatch();
  updateForecast();
  updatePatent();
  updateCase();
  byId("approved").checked = false;
  byId("walletStatus").textContent = "";
  byId("rewardStatus").textContent = "";
  updateWallet();
}
byId("resetDemo").addEventListener("click", () => {
  updateLedger(() => {
    ledger = [];
    setDefaults();
    byId("resetStatus").textContent = "Все сценарии возвращены к исходным значениям.";
    return true;
  });
});
setDefaults();
byId("patentFile").disabled = true;
fetch("./data/patents.json").then(response => {
  if (!response.ok) throw new Error("Патентный реестр недоступен");
  return response.json();
}).then(records => {
  if (!Array.isArray(records) || !records.length || !records.every(isValidPatent)) {
    throw new Error("Некорректный формат патентного реестра");
  }
  seedPatents.push(...records);
  patentRecords = [...seedPatents];
  updatePatent();
}).catch(() => {
  byId("patentImportStatus").textContent = "Не удалось загрузить базовый реестр. Откройте сайт через HTTP или импортируйте JSON.";
}).finally(() => {
  byId("patentFile").disabled = false;
});
