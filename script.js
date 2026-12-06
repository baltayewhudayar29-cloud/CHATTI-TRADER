
/* CHATTI TRADER - Trading Analysis Engine */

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
  if (!Array.isArray(prices) || prices.length < 200) {
    return {
      signal: "NO SIGNAL",
      message: "At least 200 closing prices are required."
    };
  }

  if (!prices.every(price => Number.isFinite(price) && price > 0)) {
    return {
      signal: "NO SIGNAL",
      message: "Please enter valid positive prices."
    };
  }

  const ema50 = calculateEMA(prices, 50);
  const ema200 = calculateEMA(prices, 200);
  const rsi = calculateRSI(prices, 14);

  const lastPrice = prices[prices.length - 1];

  let signal = "NO SIGNAL";
  let explanation = "The indicators do not confirm a clear direction.";

  if (lastPrice > ema50 && ema50 > ema200 && rsi > 50 && rsi < 70) {
    signal = "BUY";
    explanation = "Uptrend confirmed by EMA and RSI.";
  } else if (
    lastPrice < ema50 &&
    ema50 < ema200 &&
    rsi < 50 &&
    rsi > 30
  ) {
    signal = "SELL";
    explanation = "Downtrend confirmed by EMA and RSI.";
  }

  return {
    signal,
    explanation,
    lastPrice,
    ema50,
    ema200,
    rsi
  };
}

/* Connect analysis to the application */

document.addEventListener("DOMContentLoaded", function () {
  const button = document.getElementById("analyzeBtn");
  const input = document.getElementById("priceInput");
  const result = document.getElementById("result");

  if (!button || !input || !result) {
    console.warn("CHATTI TRADER: Required HTML elements not found.");
    return;
  }

  button.addEventListener("click", function () {
    const prices = input.value
      .trim()
      .split(/[\s,;]+/)
      .filter(Boolean)
      .map(Number);

    const analysis = analyzePrices(prices);

    if (analysis.signal === "NO SIGNAL" && !analysis.ema50) {
      result.textContent = analysis.message;
      return;
    }

    result.innerHTML = `
      <h2 class="${analysis.signal === "BUY" ? "buy" :
        analysis.signal === "SELL" ? "sell" : "no-signal"}">
        ${analysis.signal}
      </h2>
      <p>${analysis.explanation}</p>
      <p>Last Price: ${analysis.lastPrice.toFixed(5)}</p>
      <p>EMA 50: ${analysis.ema50.toFixed(5)}</p>
      <p>EMA 200: ${analysis.ema200.toFixed(5)}</p>
      <p>RSI 14: ${analysis.rsi.toFixed(2)}</p>
    `;
  });
});
  
