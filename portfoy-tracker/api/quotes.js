const fetch = require("node-fetch");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");

  const symbols = [
    "XU100.IS",   // BIST 100
    "^GSPC",      // S&P 500
    "^IXIC",      // NASDAQ
    "GC=F",       // Gold
    "USDTRY=X",   // USD/TRY rate
  ];

  const ranges = ["1d", "1mo", "3mo", "1y"];
  const intervals = { "1d": "5m", "1mo": "1d", "3mo": "1d", "1y": "1wk" };

  const results = {};

  // Fetch all symbols × all ranges in parallel
  const tasks = [];
  for (const sym of symbols) {
    for (const range of ranges) {
      tasks.push(
        fetchChart(sym, range, intervals[range])
          .then((data) => {
            if (!results[sym]) results[sym] = {};
            results[sym][range] = data;
          })
          .catch(() => {
            if (!results[sym]) results[sym] = {};
            results[sym][range] = null;
          })
      );
    }
  }

  await Promise.allSettled(tasks);

  res.status(200).json({ ok: true, data: results, timestamp: Date.now() });
};

async function fetchChart(symbol, range, interval) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false`;

  const resp = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    },
    timeout: 8000,
  });

  if (!resp.ok) return null;

  const json = await resp.json();
  const result = json.chart?.result?.[0];
  if (!result) return null;

  const meta = result.meta;
  const closes =
    result.indicators?.quote?.[0]?.close?.filter((v) => v != null) || [];

  return {
    price: meta.regularMarketPrice,
    previousClose: meta.chartPreviousClose || meta.previousClose,
    currency: meta.currency,
    closes: closes.length > 60 ? sampleArray(closes, 30) : closes,
  };
}

function sampleArray(arr, targetLen) {
  if (arr.length <= targetLen) return arr;
  const step = (arr.length - 1) / (targetLen - 1);
  const result = [];
  for (let i = 0; i < targetLen - 1; i++) {
    result.push(arr[Math.round(i * step)]);
  }
  result.push(arr[arr.length - 1]);
  return result;
}
