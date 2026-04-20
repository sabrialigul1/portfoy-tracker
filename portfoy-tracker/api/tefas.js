const fetch = require("node-fetch");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");

  const funds = ["TLY", "PHE", "GPY"];
  const results = {};

  const today = new Date();
  const startDate = new Date(today);
  startDate.setFullYear(startDate.getFullYear() - 1);

  const fmt = (d) =>
    `${d.getDate().toString().padStart(2, "0")}.${(d.getMonth() + 1)
      .toString()
      .padStart(2, "0")}.${d.getFullYear()}`;

  const tasks = funds.map(async (code) => {
    try {
      const data = await fetchTefasFund(code, fmt(startDate), fmt(today));
      results[code] = data;
    } catch (e) {
      results[code] = null;
    }
  });

  await Promise.allSettled(tasks);

  res.status(200).json({ ok: true, data: results, timestamp: Date.now() });
};

async function fetchTefasFund(code, startDate, endDate) {
  const url = "https://www.tefas.gov.tr/api/DB/BindHistoryInfo";
  const body = `fontip=YAT&fonkod=${code}&baession=${startDate}&fession=${endDate}`;

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      Origin: "https://www.tefas.gov.tr",
      Referer: "https://www.tefas.gov.tr/TarihselVeriler.aspx",
    },
    timeout: 10000,
    body,
  });

  if (!resp.ok) {
    // Fallback: try the fund detail page
    return await fetchTefasFallback(code);
  }

  const json = await resp.json();
  if (!json.data || json.data.length === 0) {
    return await fetchTefasFallback(code);
  }

  // Data comes newest first
  const entries = json.data;
  const prices = entries.map((e) => e.ToplamDeger).reverse();
  const currentPrice = prices[prices.length - 1];

  // Calculate period changes
  const gains = {};
  if (prices.length >= 2) {
    gains["1d"] = calcGain(prices, 1);
  }
  if (prices.length >= 22) {
    gains["1mo"] = calcGain(prices, 22);
  }
  if (prices.length >= 66) {
    gains["3mo"] = calcGain(prices, 66);
  }
  if (prices.length >= 252) {
    gains["1y"] = calcGain(prices, 252);
  } else if (prices.length > 66) {
    gains["1y"] = calcGain(prices, prices.length - 1);
  }

  return {
    price: currentPrice,
    currency: "TRY",
    gains,
    sparkline: sampleArray(prices, 30),
  };
}

function calcGain(prices, lookback) {
  const current = prices[prices.length - 1];
  const idx = Math.max(0, prices.length - 1 - lookback);
  const prev = prices[idx];
  if (!prev) return 0;
  return ((current - prev) / prev) * 100;
}

async function fetchTefasFallback(code) {
  // Try scraping basic info from fund page
  try {
    const url = `https://www.tefas.gov.tr/FonAnaliz.aspx?FonKod=${code}`;
    const resp = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      timeout: 8000,
    });
    const html = await resp.text();

    // Extract price from the page
    const priceMatch = html.match(
      /id="MainContent_PanelInfo"[\s\S]*?<span[^>]*>([\d.,]+)<\/span>/
    );
    const price = priceMatch
      ? parseFloat(priceMatch[1].replace(",", "."))
      : null;

    return {
      price,
      currency: "TRY",
      gains: {},
      sparkline: [],
    };
  } catch {
    return null;
  }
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
