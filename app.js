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
const ethicsRules = {
  mentorship:{value:"Преемственность традиций", where:"Публикация кейса",
    example:"Карточка кейса остаётся черновиком, пока преподаватель и наставник не проверят её."},
  attribution:{value:"Порядочность", where:"Публикация кейса и патентный реестр", allow:({hasSources}) => hasSources,
    example:"Кейс требует указания автора и источника данных. Мониторинг допускает в расчёт записи только с номером публикации, датой и семейством."},
  publicBenefit:{value:"Патриотизм", where:"Открытая публикация кейса",
    example:"Открытая версия подходит для передачи другой российской образовательной площадке после подтверждения пользы и прав на повторное использование."},
  learningFirst:{value:"Приоритет духовного над материальным", where:"Подбор R&D",
    example:"Алгоритм ранжирует проекты по подтверждённым навыкам и интересу. Баланс FinCoin не участвует в расчёте."},
  quality:{value:"Профессионализм", where:"Двухлетний прогноз", allow:({previous, recent}) => previous > 0 && recent > 0,
    example:"Если в одном из сравниваемых периодов нет семейства нужной темы, модель выводит «Данные не найдены» и не даёт числового прогноза."},
  novelty:{value:"Процесс созидания", where:"Коммерческий сценарий",
    example:"Тема может получить рекомендацию к платному пилоту только после проверки отличия от аналогов и условий использования результата."},
  consent:{value:"Партнёрство", where:"Подбор R&D",
    example:"Карточка для наставника появляется после согласия студента и подтверждения навыков. В неё входят только имя, учебный контакт и навыки."},
  foresight:{value:"Проактивность", where:"Прогноз спроса на навыки",
    example:"Алгоритм заранее подсвечивает приоритетный навык. Кафедре предлагает начать обсуждение после независимого подтверждения сигнала."},
  development:{value:"Постоянное развитие", where:"Цифровой двойник",
    example:"Самооценка не меняет подтверждённый профиль. После проверки работы система использует её результат и предлагает микромодуль для закрытия разрыва."},
  challenge:{value:"Первенство", where:"Цифровой двойник",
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

const products = [
  {id:"cream", name:"Светлая футболка", description:"Светлая футболка с логотипом Финуниверситета.", price:100, image:"shirt-cream"},
  {id:"teal", name:"Бирюзовая футболка", description:"Бирюзовая футболка с логотипом Финуниверситета.", price:100, image:"shirt-teal"},
  {id:"tote", name:"Шоппер с манулом", description:"Хлопковый шоппер с принтом манула-космонавта.", price:60, image:"tote"},
  {id:"pallas", name:"Плюшевый манул", description:"Мягкая игрушка с вышитой улыбкой и логотипом на шарфе.", price:150, image:"pallas"},
  {id:"coffee", name:"Кофе", description:"Стакан кофе в университетской кофейне.", price:25, image:"coffee"}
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
// Older purchase rows predate the amount field and used the original shop prices.
const previousProductPrices = {cream:25,teal:25,tote:15,pallas:30,coffee:10};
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
  return kind === "purchase" && products.some(product => product.id === id) &&
    (amount === undefined ? Object.hasOwn(previousProductPrices,id) : Number.isSafeInteger(amount) && amount > 0);
}

function transactionAmount({kind,id,amount}) {
  if (kind === "opening") return amount;
  if (kind === "earn") return earnings[id].amount;
  if (kind === "oldPurchase") return -oldRewards[id];
  return -(amount ?? previousProductPrices[id]);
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
      row:{kind:"purchase",id:product.id,date:Date.now(),amount:product.price}};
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

byId("ethicsRules").innerHTML = Object.entries(ethicsRules).map(([key,{value,where,example}]) =>
  '<details' + (key === "consent" ? ' open' : '') + '><summary>' + value +
  '</summary><p><strong>' + where + '.</strong> ' + example +
  '</p></details>'
).join("");
byId("goTechnology").addEventListener("click", () => showPage("technology",true));

showHeat(byId("heat").querySelector("button"));

const patentTopics = {
  graph:{name:"Графовый анализ риска"},
  syn:{name:"Синтетические данные"},
  doc:{name:"Извлечение данных из документов"}
};
const patentSnapshot = "2026-11-23";

function stepYear(date, years) {
  const [y,m,d] = date.split("-").map(Number);
  const maxDay = new Date(Date.UTC(y + years,m,0)).getUTCDate();
  return String(y + years) + "-" + String(m).padStart(2,"0") + "-" + String(Math.min(d,maxDay)).padStart(2,"0");
}
function summarizePatents(patentRecords,asOf) {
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
function isValidPatent(record) {
  if (!record || typeof record !== "object") return false;
  const {topic,publication,family,date} = record;
  const hasSources = typeof publication === "string" && /^[A-Z]{2}[0-9]{5,16}[A-Z][0-9]?$/.test(publication) &&
    typeof family === "string" && /^[A-Z0-9/.,_-]{2,50}$/i.test(family) &&
    typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) &&
    new Date(date).toISOString().slice(0,10) === date && date <= new Date().toISOString().slice(0,10);
  return Object.hasOwn(patentTopics,topic) && ethicsRules.attribution.allow({hasSources});
}
async function renderTechnologyPatentSummary() {
  const output = byId("technologyPatentSummary");
  try {
    const response = await fetch("./data/patents.json");
    if (!response.ok) throw new Error("Патентная выборка недоступна");
    const records = (await response.json()).filter(isValidPatent);
    const ranked = summarizePatents(records,patentSnapshot);
    const bestPrediction = ranked[0].prediction;
    if (bestPrediction === null) {
      output.textContent = "Данных для сравнения тем пока недостаточно.";
      return;
    }
    const leaders = ranked.filter(item => item.prediction === bestPrediction)
      .map(item => patentTopics[item.key].name.toLowerCase());
    output.textContent = "По выборке на ноябрь 2026 года к концу 2028 года стоит проверить " +
      leaders.join(" и ") + ". Это оценка по патентной активности.";
  } catch {
    output.textContent = "Данные для прогноза не найдены.";
  }
}
renderTechnologyPatentSummary();
