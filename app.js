const sampleData = {
  indices: [
    { name: "上证指数", code: "000001", price: 3268.42, change: 0.38, amount: "4210亿" },
    { name: "深证成指", code: "399001", price: 10326.18, change: 0.71, amount: "5368亿" },
    { name: "创业板指", code: "399006", price: 2078.65, change: -0.22, amount: "2180亿" }
  ],
  sectors: [
    { name: "机器人", hot: 88, change: 3.82, flow: 18.6, leader: "样例智造", days: "3日" },
    { name: "算力", hot: 84, change: 2.76, flow: 15.2, leader: "云算科技", days: "2日" },
    { name: "半导体", hot: 79, change: 1.92, flow: 9.8, leader: "芯海装备", days: "观察" },
    { name: "新能源车", hot: 64, change: 0.86, flow: 3.4, leader: "新能样例", days: "轮动" },
    { name: "黄金", hot: 61, change: -0.42, flow: -1.8, leader: "金岭矿业", days: "避险" }
  ],
  leaders: [
    { name: "样例智造", code: "300001", sector: "机器人", price: 28.36, change: 9.82, flow: 5.6, score: 88, type: "core", stage: "启动期", fundamental: 82, volumeRatio: 2.4, risk: 72 },
    { name: "云算科技", code: "688002", sector: "算力", price: 64.18, change: 6.31, flow: 4.9, score: 85, type: "trend", stage: "主升期", fundamental: 78, volumeRatio: 1.9, risk: 68 },
    { name: "芯海装备", code: "002003", sector: "半导体", price: 19.74, change: 2.18, flow: 2.1, score: 78, type: "middle", stage: "洗盘期", fundamental: 74, volumeRatio: 1.5, risk: 66 },
    { name: "低空样例", code: "300004", sector: "低空经济", price: 33.22, change: -1.28, flow: -0.6, score: 63, type: "trend", stage: "观察期", fundamental: 64, volumeRatio: 0.8, risk: 54 },
    { name: "工控样例", code: "002006", sector: "机器人", price: 16.58, change: 4.22, flow: 2.8, score: 81, type: "trend", stage: "启动期", fundamental: 80, volumeRatio: 1.7, risk: 70 }
  ],
  watchlist: [
    { name: "样例智造", code: "300001", price: 28.36, change: 9.82, flow: 5.6, stage: "启动" },
    { name: "云算科技", code: "688002", price: 64.18, change: 6.31, flow: 4.9, stage: "主升" },
    { name: "芯海装备", code: "002003", price: 19.74, change: 2.18, flow: 2.1, stage: "洗盘" },
    { name: "新能样例", code: "002005", price: 12.92, change: -1.36, flow: -0.8, stage: "退潮" }
  ],
  globalMarkets: [
    { name: "纳斯达克", change: 1.26, score: 82, effect: "利好科技成长" },
    { name: "费城半导体", change: 2.18, score: 86, effect: "利好芯片链" },
    { name: "英伟达", change: 3.42, score: 88, effect: "映射算力/液冷/光模块" },
    { name: "中概股", change: 0.74, score: 70, effect: "参考港股科技与消费" },
    { name: "美元/美债压力", change: -0.38, score: 58, effect: "成长股估值压力下降" }
  ]
};

let marketData = structuredClone(sampleData);
let selectedStock = marketData.leaders[0];
let sectorSort = "hot";
let leaderFilter = "all";
let pickLimit = 5;
let chartMode = "intraday";
let chartStock = marketData.leaders[0];
const journal = JSON.parse(localStorage.getItem("stock-journal") || "[]");

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function cssMove(value) {
  if (value > 0) return "rise";
  if (value < 0) return "fall";
  return "flat";
}

function pct(value) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${Number(value).toFixed(2)}%`;
}

function scoreText(score) {
  if (score >= 82) return "主线";
  if (score >= 72) return "强势";
  if (score >= 60) return "轮动";
  return "降温";
}

function renderIndices() {
  $("#indexTape").innerHTML = marketData.indices.map((item) => `
    <article class="index-card">
      <span>${item.name}</span>
      <strong class="${cssMove(item.change)}">${Number(item.price).toFixed(2)}</strong>
      <small class="${cssMove(item.change)}">${pct(item.change)} · ${item.amount || "--"}</small>
    </article>
  `).join("");
}

function renderMarketSignal() {
  const marketScore = Math.round(marketData.indices.reduce((sum, item) => sum + (item.change > 0 ? 78 : 62), 0) / marketData.indices.length);
  const globalScore = Math.round(marketData.globalMarkets.reduce((sum, item) => sum + item.score, 0) / marketData.globalMarkets.length);
  const themeScore = Math.round(marketData.sectors.slice(0, 3).reduce((sum, item) => sum + item.hot, 0) / 3);
  const total = Math.round(marketScore * 0.35 + globalScore * 0.2 + themeScore * 0.45);
  $("#marketScore").textContent = marketScore;
  $("#globalScore").textContent = globalScore;
  $("#themeScore").textContent = themeScore;
  $("#marketMood").textContent = total >= 80 ? "强势" : total >= 70 ? "震荡偏强" : total >= 60 ? "震荡" : "偏弱";
  $("#signalNote").textContent = total >= 80
    ? "环境较好：优先看主线板块龙头，等待启动或回踩确认。"
    : total >= 70
      ? "只做主线板块龙头，启动期小仓试探，跌破条件就离场。"
      : "环境一般：降低仓位，等资金重新集中后再行动。";
}

function renderWatchList() {
  $("#watchList").innerHTML = marketData.watchlist.map((item) => `
    <button class="quote-row" data-code="${item.code}">
      <span>
        <span class="cell-main">${item.name}</span>
        <span class="cell-sub">${item.code}</span>
      </span>
      <span class="num ${cssMove(item.change)}">${Number(item.price).toFixed(2)}</span>
      <span class="num ${cssMove(item.change)}">${pct(item.change)}</span>
      <span>
        <span class="cell-main num ${item.flow >= 0 ? "rise" : "fall"}">${item.flow >= 0 ? "+" : ""}${item.flow}亿</span>
        <span class="cell-sub">${item.stage}</span>
      </span>
    </button>
  `).join("");

  $$("#watchList .quote-row").forEach((row) => {
    row.addEventListener("click", () => {
      selectedStock = marketData.leaders.find((item) => item.code === row.dataset.code) || selectedStock;
      showView("analyze");
      renderAnalysis();
    });
  });
}

function renderSectors() {
  const sorted = [...marketData.sectors].sort((a, b) => {
    if (sectorSort === "flow") return b.flow - a.flow;
    if (sectorSort === "change") return b.change - a.change;
    return b.hot - a.hot;
  });

  $("#sectorTable").innerHTML = sorted.map((item, index) => `
    <article class="rank-row">
      <span class="num">${index + 1}</span>
      <span>
        <span class="cell-main">${item.name}</span>
        <span class="cell-sub">龙头 ${item.leader} · ${item.days}</span>
      </span>
      <span class="num ${cssMove(item.change)}">${pct(item.change)}</span>
      <span>
        <span class="cell-main num ${item.flow >= 0 ? "rise" : "fall"}">${item.flow >= 0 ? "+" : ""}${item.flow}亿</span>
        <span class="cell-sub">${scoreText(item.hot)} ${item.hot}</span>
      </span>
    </article>
  `).join("");
}

function leaderTypeName(type) {
  return { core: "板块龙头", trend: "趋势龙头", middle: "中军股" }[type] || "强势股";
}

function sectorHotScore(sectorName) {
  return marketData.sectors.find((item) => item.name === sectorName)?.hot || 55;
}

function recommendationScore(stock) {
  const fundamental = stock.fundamental ?? 65;
  const fundFlow = Math.max(0, Math.min(100, 55 + Number(stock.flow || 0) * 6));
  const volume = Math.max(0, Math.min(100, 45 + Number(stock.volumeRatio || 1) * 18));
  const hot = sectorHotScore(stock.sector);
  const leader = stock.score || 60;
  const risk = stock.risk ?? 60;
  const penalty = stock.change < -2 || stock.flow < 0 || risk < 50 ? 12 : 0;
  return Math.round(
    fundamental * 0.22 +
    fundFlow * 0.22 +
    volume * 0.16 +
    hot * 0.18 +
    leader * 0.14 +
    risk * 0.08 -
    penalty
  );
}

function pickReasons(stock) {
  const reasons = [];
  if ((stock.fundamental ?? 0) >= 75) reasons.push("基本面较好");
  if (stock.flow > 0) reasons.push("资金净流入");
  if ((stock.volumeRatio ?? 1) >= 1.5) reasons.push("量能放大");
  if (sectorHotScore(stock.sector) >= 75) reasons.push("热点板块");
  if (stock.type === "core") reasons.push("板块龙头");
  if (["启动期", "主升期"].includes(stock.stage)) reasons.push(stock.stage);
  return reasons.slice(0, 5);
}

function getDailyPicks() {
  const source = marketData.picks?.length ? marketData.picks : marketData.leaders;
  return source
    .map((stock) => ({ ...stock, pickScore: stock.pickScore ?? recommendationScore(stock), reasons: stock.reasons || pickReasons(stock) }))
    .filter((stock) => stock.pickScore >= 68 && (stock.risk ?? 60) >= 50 && stock.flow >= 0)
    .sort((a, b) => b.pickScore - a.pickScore)
    .slice(0, pickLimit);
}

function findStock(codeOrName) {
  const allStocks = [
    ...(marketData.leaders || []),
    ...(marketData.picks || []),
    ...(marketData.watchlist || [])
  ];
  return allStocks.find((item) => item.code === codeOrName || item.code?.includes(codeOrName) || item.name?.includes(codeOrName));
}

function pickCard(stock, index) {
  return `
    <button class="pick-card" data-code="${stock.code}">
      <div class="pick-top">
        <span class="pick-rank">${index + 1}</span>
        <span>
          <span class="cell-main">${stock.name}</span>
          <span class="cell-sub">${stock.code} · ${stock.sector} · ${leaderTypeName(stock.type)}</span>
        </span>
        <span class="pick-score">${stock.pickScore}</span>
      </div>
      <div class="pick-reasons">
        ${stock.reasons.map((reason) => `<span>${reason}</span>`).join("")}
      </div>
      <p class="pick-risk">失效条件：跌破 20 日线、板块资金流出、放量冲高回落。</p>
    </button>
  `;
}

function renderDailyPicks() {
  const picks = getDailyPicks();
  $("#pickCount").textContent = `${picks.length}只`;
  $("#pickList").innerHTML = picks.map(pickCard).join("");
  $("#homePickList").innerHTML = picks.map(pickCard).join("");
  chartStock = findStock(chartStock?.code) || picks[0] || chartStock;
  $$(".pick-card").forEach((row) => {
    row.addEventListener("click", () => {
      chartStock = findStock(row.dataset.code) || chartStock;
      selectedStock = chartStock;
      renderChart();
    });
  });
  renderChart();
}

function fallbackIntraday(stock) {
  const base = Number(stock.price || 10) / (1 + Number(stock.change || 0) / 100);
  const points = [];
  const count = 48;
  for (let i = 0; i < count; i += 1) {
    const progress = i / (count - 1);
    const wave = Math.sin(progress * Math.PI * 3) * 0.004 + Math.cos(progress * Math.PI * 7) * 0.002;
    const drift = Number(stock.change || 0) / 100 * progress;
    points.push({ time: i, price: Number((base * (1 + drift + wave)).toFixed(2)) });
  }
  return points;
}

function fallbackKline(stock) {
  const close = Number(stock.price || 10);
  const change = Number(stock.change || 0) / 100;
  const start = close / (1 + change || 1);
  const rows = [];
  let last = start * 0.94;
  for (let i = 0; i < 30; i += 1) {
    const progress = i / 29;
    const trend = start + (close - start) * progress;
    const noise = Math.sin(i * 1.7) * close * 0.012;
    const open = last;
    const end = i === 29 ? close : trend + noise;
    const high = Math.max(open, end) * (1 + 0.012 + (i % 3) * 0.002);
    const low = Math.min(open, end) * (1 - 0.012 - (i % 2) * 0.002);
    rows.push({ date: `${i + 1}`, open, high, low, close: end });
    last = end;
  }
  return rows;
}

function drawGrid(ctx, width, height, padding) {
  ctx.strokeStyle = "#eeeeee";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const y = padding + ((height - padding * 2) / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
  }
}

function drawIntraday(ctx, stock, width, height, padding) {
  const data = stock.intraday?.length ? stock.intraday : fallbackIntraday(stock);
  const prices = data.map((item) => Number(item.price));
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = max - min || 1;
  const color = Number(stock.change || 0) >= 0 ? "#d93025" : "#168a4a";

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  data.forEach((item, index) => {
    const x = padding + ((width - padding * 2) / (data.length - 1 || 1)) * index;
    const y = height - padding - ((Number(item.price) - min) / span) * (height - padding * 2);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function drawKline(ctx, stock, width, height, padding) {
  const data = stock.kline?.length ? stock.kline : fallbackKline(stock);
  const highs = data.map((item) => Number(item.high));
  const lows = data.map((item) => Number(item.low));
  const min = Math.min(...lows);
  const max = Math.max(...highs);
  const span = max - min || 1;
  const plotWidth = width - padding * 2;
  const candleGap = plotWidth / data.length;
  const candleWidth = Math.max(4, candleGap * 0.56);

  data.forEach((item, index) => {
    const open = Number(item.open);
    const close = Number(item.close);
    const high = Number(item.high);
    const low = Number(item.low);
    const x = padding + candleGap * index + candleGap / 2;
    const yHigh = height - padding - ((high - min) / span) * (height - padding * 2);
    const yLow = height - padding - ((low - min) / span) * (height - padding * 2);
    const yOpen = height - padding - ((open - min) / span) * (height - padding * 2);
    const yClose = height - padding - ((close - min) / span) * (height - padding * 2);
    const color = close >= open ? "#d93025" : "#168a4a";

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, yHigh);
    ctx.lineTo(x, yLow);
    ctx.stroke();
    ctx.fillRect(x - candleWidth / 2, Math.min(yOpen, yClose), candleWidth, Math.max(2, Math.abs(yClose - yOpen)));
  });
}

function renderChart() {
  const canvas = $("#stockChart");
  if (!canvas || !chartStock) return;
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const padding = 28;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  drawGrid(ctx, width, height, padding);
  if (chartMode === "kline") drawKline(ctx, chartStock, width, height, padding);
  else drawIntraday(ctx, chartStock, width, height, padding);

  ctx.fillStyle = "#74777d";
  ctx.font = "22px Arial";
  ctx.fillText(chartMode === "kline" ? "K线" : "分时", padding, 30);
  $("#chartTitle").textContent = `${chartStock.name} ${chartMode === "kline" ? "K线图" : "分时图"}`;
  $("#chartSubTitle").textContent = `${chartStock.code || ""} · ${pct(chartStock.change || 0)}`;
}

function renderLeaders() {
  const rows = leaderFilter === "all" ? marketData.leaders : marketData.leaders.filter((item) => item.type === leaderFilter);
  $("#leaderBoard").innerHTML = rows.map((item) => `
    <button class="leader-row" data-code="${item.code}">
      <span>
        <span class="cell-main">${item.name}</span>
        <span class="cell-sub">${item.code} · ${item.sector} · ${leaderTypeName(item.type)}</span>
      </span>
      <span>
        <span class="cell-main num ${cssMove(item.change)}">${pct(item.change)}</span>
        <span class="cell-sub">${item.stage}</span>
      </span>
      <span>
        <span class="tag ${cssMove(item.change)}">${item.score}</span>
      </span>
    </button>
  `).join("");

  $$("#leaderBoard .leader-row").forEach((row) => {
    row.addEventListener("click", () => {
      selectedStock = marketData.leaders.find((item) => item.code === row.dataset.code) || selectedStock;
      showView("analyze");
      renderAnalysis();
    });
  });
}

function getFormScores() {
  return {
    basic: Number($("#basicScore").value),
    fund: Number($("#fundScore").value),
    tech: Number($("#techScore").value),
    theme: Number($("#topicScoreInput").value),
    risk: Number($("#riskScore").value)
  };
}

function getStage(total, scores) {
  if (scores.risk < 45) return "派发风险";
  if (total >= 84 && scores.fund >= 78 && scores.tech >= 78) return "主升期";
  if (total >= 76 && scores.fund >= 72 && scores.tech >= 72) return "启动期";
  if (scores.fund >= 70 && scores.tech < 72) return "洗盘期";
  if (scores.fund >= 62) return "吸筹期";
  return "观察期";
}

function decision(stage, total) {
  if (stage === "主升期") return "趋势仍在，可持有；回踩不破短期均线再考虑加仓。";
  if (stage === "启动期") return "出现机会，可小仓试探；跌破 20 日线或板块资金流出就离场。";
  if (stage === "洗盘期") return "等待确认，缩量回踩不破支撑才继续观察。";
  if (stage === "派发风险") return "风险偏高，先减仓或回避，等待资金重新进场。";
  if (total >= 65) return "加入观察池，等放量突破和板块共振。";
  return "暂不操作，资金、题材或技术条件不足。";
}

function renderAnalysis() {
  const scores = getFormScores();
  const total = Math.round(scores.basic * 0.18 + scores.fund * 0.24 + scores.tech * 0.18 + scores.theme * 0.25 + scores.risk * 0.15);
  const stage = getStage(total, scores);
  $("#stageLabel").textContent = stage;
  $("#stockCard").innerHTML = `
    <div class="stock-top">
      <div>
        <div class="stock-name">${selectedStock.name}</div>
        <div class="stock-meta">${selectedStock.code} · ${selectedStock.sector} · ${leaderTypeName(selectedStock.type)}</div>
      </div>
      <div>
        <div class="stock-price ${cssMove(selectedStock.change)}">${Number(selectedStock.price).toFixed(2)}</div>
        <div class="stock-meta ${cssMove(selectedStock.change)}">${pct(selectedStock.change)} · 资金 ${selectedStock.flow >= 0 ? "+" : ""}${selectedStock.flow}亿</div>
      </div>
    </div>
    <p class="decision">综合评分 ${total}：${decision(stage, total)}</p>
  `;
  $("#logicList").innerHTML = [
    `积极因素：板块热度、资金流入、技术形态共同决定评分。`,
    `买入条件：主线板块强于市场，个股放量突破，回踩不破关键均线。`,
    `失效条件：跌破 20 日线、板块资金连续流出、放量冲高回落。`,
    `仓位建议：首次信号最多试探仓，连续亏损后自动降低仓位。`
  ].map((item) => `<li>${item}</li>`).join("");
}

function renderGlobal() {
  $("#globalTable").innerHTML = marketData.globalMarkets.map((item, index) => `
    <article class="rank-row">
      <span class="num">${index + 1}</span>
      <span>
        <span class="cell-main">${item.name}</span>
        <span class="cell-sub">${item.effect}</span>
      </span>
      <span class="num ${cssMove(item.change)}">${pct(item.change)}</span>
      <span><span class="tag ${item.score >= 72 ? "rise" : "fall"}">${item.score}</span></span>
    </article>
  `).join("");
}

function renderJournal() {
  if (!journal.length) {
    $("#journalSummary").textContent = "还没有复盘记录。每次交易后记下买入理由和结果，系统会帮你看出亏损习惯。";
    $("#journalList").innerHTML = "";
    return;
  }

  const losses = journal.filter((item) => item.result === "亏损").length;
  const chase = journal.filter((item) => item.reason === "追高冲动").length;
  $("#journalSummary").textContent = `已记录 ${journal.length} 笔，亏损 ${losses} 笔，追高冲动 ${chase} 次。重点检查是否买在非主线、是否执行止损。`;
  $("#journalList").innerHTML = journal.map((item) => `
    <article class="journal-row">
      <span>
        <span class="cell-main">${item.stock}</span>
        <span class="cell-sub">${item.reason}</span>
      </span>
      <span class="tag ${item.result === "盈利" ? "rise" : item.result === "亏损" ? "fall" : ""}">${item.result}</span>
    </article>
  `).join("");
}

function renderAll() {
  renderIndices();
  renderMarketSignal();
  renderWatchList();
  renderSectors();
  renderLeaders();
  renderDailyPicks();
  renderAnalysis();
  renderGlobal();
  renderJournal();
}

function showView(view) {
  $$(".tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.view === view));
  $$(".view").forEach((item) => item.classList.toggle("active", item.id === `view-${view}`));
}

function normalizeRemoteData(data) {
  return {
    indices: data.indices || sampleData.indices,
    sectors: data.sectors || sampleData.sectors,
    leaders: data.leaders || sampleData.leaders,
    picks: data.picks || data.recommendations || null,
    watchlist: data.watchlist || data.stocks || sampleData.watchlist,
    globalMarkets: data.globalMarkets || sampleData.globalMarkets
  };
}

async function loadRemoteData() {
  const url = $("#apiUrl").value.trim() || localStorage.getItem("stock-api-url") || "market.json";
  if (!url) {
    $("#dataStatus").textContent = "样例行情 · 未配置真实数据源";
    return;
  }
  $("#dataStatus").textContent = "正在拉取真实行情...";
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    marketData = normalizeRemoteData(data);
    selectedStock = marketData.leaders[0] || selectedStock;
    localStorage.setItem("stock-api-url", url);
    $("#dataStatus").textContent = `真实行情 · ${new Date().toLocaleTimeString("zh-CN", { hour12: false })}`;
    renderAll();
  } catch (error) {
    $("#dataStatus").textContent = "行情源连接失败 · 已使用样例数据";
  }
}

function bindEvents() {
  $$(".tab").forEach((tab) => tab.addEventListener("click", () => showView(tab.dataset.view)));
  $("[data-sector-sort='hot']").parentElement.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-sector-sort]");
    if (!btn) return;
    sectorSort = btn.dataset.sectorSort;
    $$("[data-sector-sort]").forEach((item) => item.classList.toggle("active", item === btn));
    renderSectors();
  });
  $("[data-leader-filter='all']").parentElement.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-leader-filter]");
    if (!btn) return;
    leaderFilter = btn.dataset.leaderFilter;
    $$("[data-leader-filter]").forEach((item) => item.classList.toggle("active", item === btn));
    renderLeaders();
  });
  $(".pick-tools").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-pick-limit]");
    if (!btn) return;
    pickLimit = Number(btn.dataset.pickLimit);
    $$("[data-pick-limit]").forEach((item) => item.classList.toggle("active", item === btn));
    renderDailyPicks();
  });
  $(".chart-tabs").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-chart-mode]");
    if (!btn) return;
    chartMode = btn.dataset.chartMode;
    $$("[data-chart-mode]").forEach((item) => item.classList.toggle("active", item === btn));
    renderChart();
  });
  $$("#scoreForm input").forEach((input) => input.addEventListener("input", renderAnalysis));
  $("#refreshBtn").addEventListener("click", loadRemoteData);
  $("#saveApiBtn").addEventListener("click", loadRemoteData);
  $("#searchBtn").addEventListener("click", () => {
    const keyword = $("#searchInput").value.trim();
    const found = findStock(keyword);
    if (found) selectedStock = found;
    showView("analyze");
    renderAnalysis();
  });
  $("#journalForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const stock = $("#journalStock").value.trim();
    if (!stock) return;
    journal.unshift({ stock, reason: $("#journalReason").value, result: $("#journalResult").value });
    localStorage.setItem("stock-journal", JSON.stringify(journal));
    $("#journalStock").value = "";
    renderJournal();
  });
}

function init() {
  $("#apiUrl").value = localStorage.getItem("stock-api-url") || "";
  renderAll();
  bindEvents();
  loadRemoteData();
}

init();
