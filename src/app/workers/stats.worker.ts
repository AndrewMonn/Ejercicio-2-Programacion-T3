/// <reference lib="webworker" />

interface WorkerInputData {
  history: number[];
  period: number;
}

interface WorkerOutputData {
  sma: number;
  volatility: number;
}

addEventListener('message', ({ data }: MessageEvent<WorkerInputData>) => {
  const { history, period } = data;

  const sma = calculateSMA(history, period);
  const volatility = calculateVolatility(history);

  const result: WorkerOutputData = { sma, volatility };
  postMessage(result);
});

function calculateSMA(prices: number[], period: number): number {
  if (!prices || prices.length === 0) return 0;

  const effectivePeriod = Math.min(period, prices.length);
  const slice = prices.slice(-effectivePeriod);
  const sum = slice.reduce((acc, price) => acc + price, 0);

  return sum / effectivePeriod;
}

function calculateVolatility(prices: number[]): number {
  if (!prices || prices.length < 2) return 0;

  const mean = prices.reduce((acc, price) => acc + price, 0) / prices.length;
  const squaredDiffs = prices.map(price => Math.pow(price - mean, 2));
  const variance = squaredDiffs.reduce((acc, diff) => acc + diff, 0) / prices.length;
  const stdDev = Math.sqrt(variance);

  return (stdDev / mean) * 100;
}
