
const messages = {
  ru: {
    short: "Нужно минимум 200 цен закрытия.",
    invalid: "Проверь цены. Все значения должны быть положительными числами.",
    buy: "ВОЗМОЖНЫЙ СИГНАЛ BUY",
    sell: "ВОЗМОЖНЫЙ СИГНАЛ SELL",
    none: "НЕТ СИГНАЛА",
    up: "Восходящий тренд подтверждается EMA и RSI.",
    down: "Нисходящий тренд подтверждается EMA и RSI.",
    neutral: "Индикаторы пока не подтверждают чёткое направление.",
    last: "Последняя цена",
    ema50: "EMA 50",
    ema200: "EMA 200",
    rsi: "RSI 14"
  },
  tk: {
    short: "Iň azyndan 200 sany ýapylma bahasy gerek.",
    invalid: "Bahalary barla. Ähli sanlar noldan uly bolmaly.",
    buy: "MÜMKIN BOLAN BUY SIGNALY",
    sell: "MÜMKIN BOLAN SELL SIGNALY",
    none: "SIGNAL ÝOK",
    up: "EMA we RSI ýokarlanýan trendi tassyklaýar.",
    down: "EMA we RSI peselýän trendi tassyklaýar.",
    neutral: "Indikatorlar entek anyk ugry görkezmeýär.",
    last: "Soňky baha",
    ema50: "EMA 50",
    ema200: "EMA 200",
    rsi: "RSI 14"
  },
  en: {
    short: "At least 200 closing prices are required.",
    invalid: "Check prices. All values must be positive numbers.",
    buy: "POSSIBLE BUY SIGNAL",
    sell: "POSSIBLE SELL SIGNAL",
    none: "NO SIGNAL",
    up: "EMA and RSI indicate an upward trend.",
    down: "EMA and RSI indicate a downward trend.",
    neutral: "The indicators do not confirm a clear direction.",
    last: "Last Price",
    ema50: "EMA 50",
    ema200: "EMA 200",
    rsi: "RSI 14"
  }
};

function calculateEMA(prices, period) {
  if (prices.length < period) return null;

  const multiplier = 2 / (period + 1);
  let ema = prices.slice(0, period)
    .reduce((sum, price) => sum + price, 0) / period;

  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema;
  }

  return ema;
}

function calculateRSI(prices, period = 14) {
  if (prices.length <= period) return null;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }

  let averageGain = gains / period;
  let averageLoss = losses / period;

  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];

    averageGain =
      (averageGain * (period - 1) + Math.max(change, 0)) / period;

    averageLoss =
      (averageLoss * (period - 1) + Math.max(-change, 0)) / period;
  }

  if (averageLoss === 0) return 100;

  const rs = averageGain / averageLoss;
  return 100 - 100 / (1 + rs);
}

function analyzePrices(prices) {
  if (prices.length < 200) {
    return { error: "short" };
  }

  if (!prices.every(price => Number.isFinite(price) && price > 0)) {
    return { error: "invalid" };
  }

  const ema50 = calculateEMA(prices, 50);
  const ema200 = calculateEMA(prices, 200);
  const rsi = calculateRSI(prices, 14);
  const lastPrice = prices[prices.length - 1];

  let signal = "NO SIGNAL";
  let explanation = "neutral";

  if (lastPrice > ema50 && ema50 > ema200 && rsi > 50 && rsi < 70) {
    signal = "BUY";
    explanation = "up";
  } else if (
    lastPrice < ema50 &&
    ema50 < ema200 &&
    rsi < 50 &&
    rsi > 30
  ) {
    signal = "SELL";
    explanation = "down";
  }

  return { signal, explanation, lastPrice, ema50, ema200, rsi };
}

document.addEventListener("DOMContentLoaded", function () {
  const button = document.getElementById("analyzeBtn");
  const input = document.getElementById("priceInput");
  const result = document.getElementById("result");
  const languageSelect = document.getElementById("language");

  if (!button || !input || !result) return;

  let lastAnalysis = null;

  function getLanguage() {
    const selected = languageSelect
      ? languageSelect.value
      : localStorage.getItem("chattiLanguage");

    return messages[selected] ? selected : "ru";
  }

  function showResult(analysis) {
    const lang = messages[getLanguage()];

    if (analysis.error) {
      result.textContent = lang[analysis.error];
      return;
    }

    const title =
      analysis.signal === "BUY" ? lang.buy :
      analysis.signal === "SELL" ? lang.sell :
      lang.none;

    const colorClass =
      analysis.signal === "BUY" ? "buy" :
      analysis.signal === "SELL" ? "sell" :
      "no-signal";

    result.innerHTML = `
      <h2 class="${colorClass}">${title}</h2>
      <p>${lang[analysis.explanation]}</p>
      <p>${lang.last}: ${analysis.lastPrice.toFixed(5)}</p>
      <p>${lang.ema50}: ${analysis.ema50.toFixed(5)}</p>
      <p>${lang.ema200}: ${analysis.ema200.toFixed(5)}</p>
      <p>${lang.rsi}: ${analysis.rsi.toFixed(2)}</p>
    `;
  }

  button.addEventListener("click", function () {
    const prices = input.value.trim()
      .split(/[\s,;]+/)
      .filter(Boolean)
      .map(Number);

    lastAnalysis = analyzePrices(prices);
    showResult(lastAnalysis);
  });

  if (languageSelect) {
    languageSelect.addEventListener("change", function () {
      if (lastAnalysis) showResult(lastAnalysis);
    });
  }
});
