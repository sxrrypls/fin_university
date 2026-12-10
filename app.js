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
// Одни и те же правила отображаются в «Этике ИИ» и применяются сервисами.
const ethicsRules = {
  mentorship:{value:"Преемственность традиций", where:"Публикация кейса", code:"caseReviewed", allow:({caseReviewed}) => caseReviewed,
    example:"Карточка кейса остаётся черновиком, пока преподаватель и наставник не проверят её."},
  attribution:{value:"Порядочность", where:"Публикация кейса и патентный реестр", code:"hasSources", allow:({hasSources}) => hasSources,
    example:"Кейс требует указания автора и источника данных. Мониторинг допускает в расчёт записи только с номером публикации, датой и семейством."},
  publicBenefit:{value:"Патриотизм", where:"Открытая публикация кейса", code:"hasPublicBenefitAndRights", allow:({hasPublicBenefitAndRights}) => hasPublicBenefitAndRights,
    example:"Открытая версия подходит для передачи другой российской образовательной площадке после подтверждения пользы и прав на повторное использование."},
  learningFirst:{value:"Приоритет духовного над материальным", where:"Подбор R&D", code:"evidenceScore + interestScore", weight:({evidenceScore, interestScore}) => evidenceScore + interestScore,
    example:"Алгоритм ранжирует проекты по подтверждённым навыкам и интересу. Баланс FinCoin не участвует в расчёте."},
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

const products = [
  {id:"cream", name:"Светлая футболка", description:"Светлая футболка с логотипом Финуниверситета.", price:25, image:"shirt-cream"},
  {id:"teal", name:"Бирюзовая футболка", description:"Бирюзовая футболка с логотипом Финуниверситета.", price:25, image:"shirt-teal"},
  {id:"tote", name:"Шоппер с манулом", description:"Хлопковый шоппер с принтом манула-космонавта.", price:15, image:"tote"},
  {id:"pallas", name:"Плюшевый манул", description:"Мягкая игрушка с вышитой улыбкой и логотипом на шарфе.", price:30, image:"pallas"},
  {id:"coffee", name:"Кофе", description:"Стакан кофе в университетской кофейне.", price:10, image:"coffee"}
];

const earnings = {
  feedback:{name:"Улучшение ИИ-тьютора", amount:20, evidence:"Преподаватель подтвердил, что обезличенный разбор ошибок в микрокурсе помог обновить программу для следующего потока."},
  challenge:{name:"Data Challenge", amount:100, evidence:"Решение задачи индустриального партнёра прошло валидацию кода и было принято по критериям конкурса."},
  mentor:{name:"Проактивное наставничество", amount:50, evidence:"Старшекурсник подготовил учебный модуль, который использовали первокурсники."},
  anomaly:{name:"Сообщение об аномалии", amount:40, evidence:"Ответственное подразделение приняло и подтвердило сообщение об ошибке через внутренний канал."},
  market:{name:"Создание рыночной ценности", amount:150, evidence:"Акселератор подтвердил, что из курсовой работы получился работающий MVP и поступила первая оплата от клиента."},
  export:{name:"Экспорт знаний", amount:70, evidence:"Подтверждено использование открытого модуля по истории российской финансовой инженерии на другой образовательной платформе страны."}
};
const ledgerKey = "finuniversity-4-transactions-v1";
const previousShopKey = "finuniversity-4-shop-v1";
const oldRewards = {"reward-mentor":60,"reward-workshop":90,"reward-lab":120};
const dateFormat = new Intl.DateTimeFormat("ru-RU",{dateStyle:"short",timeZone:"Europe/Moscow"});

function readStored(key) {
  try { return JSON.parse(localStorage.getItem(key) ?? "null"); }
  catch { return null; }
}

function isTransaction(row) {
  if (!row || typeof row !== "object") return false;
  const {kind,id,date,amount} = row;
  if (kind === "opening") return id === "initial" && date === null && Number.isSafeInteger(amount) && amount >= 0;
  if (date !== null && (!Number.isSafeInteger(date) || Number.isNaN(new Date(date).getTime()))) return false;
  if (kind === "earn") return Object.hasOwn(earnings,id);
  if (kind === "oldPurchase") return Object.hasOwn(oldRewards,id);
  return kind === "purchase" && products.some(product => product.id === id);
}

function transactionAmount({kind,id,amount}) {
  if (kind === "opening") return amount;
  if (kind === "earn") return earnings[id].amount;
  if (kind === "oldPurchase") return -oldRewards[id];
  return -products.find(product => product.id === id).price;
}

function readLedger() {
  const saved = readStored(ledgerKey);
  if (Array.isArray(saved) && saved.length && saved.every(isTransaction)) return saved;

  const shop = readStored(previousShopKey);
  const old = readStored("finuniversity-4-wallet-v1");
  const previous = Array.isArray(old) ? [...new Set(old)].filter(id => Object.hasOwn(earnings,id) || Object.hasOwn(oldRewards,id)) : [];
  const original = previous.map(id => ({kind:Object.hasOwn(earnings,id) ? "earn" : "oldPurchase",id,date:null}));
  const originalBalance = original.reduce((sum,row) => sum + transactionAmount(row),0);
  if (Number.isSafeInteger(shop) && shop >= 0 && (!original.length || shop !== originalBalance)) {
    return [{kind:"opening",id:"initial",date:null,amount:shop,migrated:true,credited:previous.filter(id => Object.hasOwn(earnings,id))}];
  }
  if (original.length && originalBalance >= 0) return original;
  return [{kind:"opening",id:"initial",date:null,amount:30}];
}

let fincoinLedger = readLedger();
let storageUnavailable = false;
function updateFinCoinStatus(message,action) {
  const apply = () => {
    if (!storageUnavailable) fincoinLedger = readLedger();
    const result = action();
    if (result.row) {
      fincoinLedger.push(result.row);
      try { localStorage.setItem(ledgerKey,JSON.stringify(fincoinLedger)); }
      catch { storageUnavailable = true; }
    }
    message.textContent = result.text;
    renderFinCoin();
  };
  if (navigator.locks) navigator.locks.request(ledgerKey,apply);
  else apply();
}

function getFinCoinBalance() {
  return fincoinLedger.reduce((sum,row) => sum + transactionAmount(row),0);
}

function describeTransaction(row) {
  if (row.kind === "earn") return [earnings[row.id].name,earnings[row.id].evidence];
  if (row.kind === "purchase") return [products.find(product => product.id === row.id).name,"Покупка в магазине FinCoin."];
  if (row.kind === "oldPurchase") return ["Покупка из прежнего каталога","Списание из предыдущей версии."];
  if (row.migrated) return ["Перенос остатка","В предыдущем магазине отдельно сохранялся только остаток."];
  return ["Старт демо","Пробные монеты для знакомства с магазином."];
}

function renderFinCoin() {
  byId("shopBalance").textContent = getFinCoinBalance() + " FinCoin";
  byId("fincoinHistory").innerHTML = fincoinLedger.slice().reverse().map(row => {
    const [name,reason] = describeTransaction(row);
    const date = row.date === null ? "—" : dateFormat.format(row.date);
    const amount = transactionAmount(row);
    const value = amount > 0 ? "+" + amount : amount < 0 ? "−" + Math.abs(amount) : "0";
    return '<tr><td>' + date + '</td><td><strong>' + name + '</strong><small>' + reason +
      '</small></td><td class="fincoin-amount' + (amount > 0 ? ' fincoin-amount--credit' : '') + '">' + value + '</td></tr>';
  }).join("");
}

byId("shopProducts").innerHTML = products.map(({id,name,description,price,image}) =>
  '<article class="card product-card"><div class="product-photo product-photo--' + image + '"><img src="./assets/shop/' + image +
  '.webp?v=fincoin-mark" width="640" height="640" loading="lazy" decoding="async" alt="' + name +
  '">' + (id !== "tote" ? '<img class="product-logo" src="./assets/shop/finu-mark.png?v=fincoin-mark" alt="Знак Финансового университета">' : '') +
  '</div><div class="product-body"><h3>' + name + '</h3><p class="meta muted">' + description +
  '</p><div class="product-action"><strong>' + price + ' FinCoin</strong><button class="primary" data-product="' +
  id + '" aria-label="Купить: ' + name + ' за ' + price + ' FinCoin">Купить</button></div>' +
  '<p class="product-message meta" data-message="' + id + '" role="status"></p></div></article>'
).join("");

byId("shopProducts").addEventListener("click", ({target}) => {
  const button = target.closest("button[data-product]");
  if (!button) return;
  const product = products.find(item => item.id === button.dataset.product);
  if (!product) return;
  const message = byId("shopProducts").querySelector('[data-message="' + product.id + '"]');
  updateFinCoinStatus(message, () => {
    const missing = product.price - getFinCoinBalance();
    if (missing > 0) return {text:"Не хватает " + missing + " FinCoin."};
    return {text:"Куплено. Списано " + product.price + " FinCoin.",
      row:{kind:"purchase",id:product.id,date:Date.now()}};
  });
});

const earnEvent = byId("earnEvent");
const earnApproved = byId("earnApproved");
const earnStatus = byId("earnStatus");
earnEvent.innerHTML = Object.entries(earnings).map(([id,{name,amount}]) =>
  '<option value="' + id + '">' + name + ' · +' + amount + ' FinCoin</option>'
).join("");
function showEarnEvidence() {
  byId("earnEvidence").textContent = earnings[earnEvent.value || "feedback"].evidence;
  earnApproved.checked = false;
  earnStatus.textContent = "";
}
earnEvent.addEventListener("change",showEarnEvidence);
byId("earnCredit").addEventListener("click", () => {
  const id = earnEvent.value;
  const approved = earnApproved.checked;
  if (!Object.hasOwn(earnings,id)) return;
  updateFinCoinStatus(earnStatus,() => {
    if (fincoinLedger.some(row => row.kind === "earn" && row.id === id ||
      row.kind === "opening" && Array.isArray(row.credited) && row.credited.includes(id))) {
      return {text:"Это начисление уже есть в истории."};
    }
    if (!approved) return {text:"Подтверди основание для начисления."};
    earnApproved.checked = false;
    return {text:"Начислено +" + earnings[id].amount + " FinCoin.",
      row:{kind:"earn",id,date:Date.now()}};
  });
});
window.addEventListener("storage", event => {
  if (event.key !== ledgerKey) return;
  fincoinLedger = readLedger();
  storageUnavailable = false;
  renderFinCoin();
});
showEarnEvidence();
renderFinCoin();

byId("ethicsRules").innerHTML = Object.entries(ethicsRules).map(([key,{value,where,code,example}]) =>
  '<details' + (key === "consent" ? ' open' : '') + '><summary>' + value +
  '</summary><p><strong>' + where + '.</strong> ' + example +
  '</p><p class="meta"><strong>Условие в коде.</strong> <code>' + code.replaceAll("&","&amp;").replaceAll("<","&lt;") +
  '</code></p></details>'
).join("");
byId("goTechnology").addEventListener("click", () => showPage("technology",true));

function setDefaults() {
  showHeat(byId("heat").querySelector("button"));
  skills.forEach(({start},index) => byId("skill" + index).value = start);
  ["interest","horizon","scenario","patent","brief","year"].forEach(id => byId(id).selectedIndex = 0);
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
}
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
