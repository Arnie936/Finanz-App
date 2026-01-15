import YahooFinance from "yahoo-finance2";

const yahooFinance = new YahooFinance();

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  priceEUR: number;
  currency: string;
  change: number;
  changePercent: number;
}

// Cache für Wechselkurse (5 Minuten)
let exchangeRateCache: { rate: number; timestamp: number } | null = null;
const CACHE_DURATION = 5 * 60 * 1000;

export async function getEURUSDRate(): Promise<number> {
  // Cache prüfen
  if (exchangeRateCache && Date.now() - exchangeRateCache.timestamp < CACHE_DURATION) {
    return exchangeRateCache.rate;
  }

  try {
    const quote = await yahooFinance.quote("EURUSD=X");
    const rate = quote.regularMarketPrice ?? 1.0;
    exchangeRateCache = { rate, timestamp: Date.now() };
    return rate;
  } catch (error) {
    console.error("Fehler beim Abrufen des EUR/USD Kurses:", error);
    return exchangeRateCache?.rate ?? 1.0;
  }
}

export function convertToEUR(amountUSD: number, eurUsdRate: number): number {
  return amountUSD / eurUsdRate;
}

export async function getStockPrice(symbol: string, eurUsdRate?: number): Promise<StockQuote | null> {
  try {
    const quote = await yahooFinance.quote(symbol);
    const price = quote.regularMarketPrice ?? 0;
    const currency = quote.currency ?? "USD";

    // Wechselkurs holen falls nicht übergeben
    const rate = eurUsdRate ?? await getEURUSDRate();

    // Preis in EUR umrechnen (nur wenn USD)
    const priceEUR = currency === "USD" ? convertToEUR(price, rate) : price;

    return {
      symbol: quote.symbol,
      name: quote.shortName ?? quote.longName ?? symbol,
      price,
      priceEUR,
      currency,
      change: quote.regularMarketChange ?? 0,
      changePercent: quote.regularMarketChangePercent ?? 0,
    };
  } catch (error) {
    console.error(`Fehler beim Abrufen des Kurses für ${symbol}:`, error);
    return null;
  }
}

export async function getMultipleStockPrices(
  symbols: string[]
): Promise<Map<string, StockQuote>> {
  const results = new Map<string, StockQuote>();

  // Wechselkurs einmal holen für alle Abfragen
  const eurUsdRate = await getEURUSDRate();

  const promises = symbols.map(async (symbol) => {
    const quote = await getStockPrice(symbol, eurUsdRate);
    if (quote) {
      results.set(symbol, quote);
    }
  });

  await Promise.all(promises);
  return results;
}
