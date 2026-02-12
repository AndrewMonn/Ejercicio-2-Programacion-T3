export interface CryptoPrice {
  symbol: string;
  price: number;
  change24h: number;
  lastUpdate: number;
  history: number[];
}

export interface WorkerInputData {
  history: number[];
  period: number;
}

export interface WorkerOutputData {
  sma: number;
  volatility: number;
}

export interface AlertConfig {
  enabled: boolean;
  threshold: number;
}

export interface CryptoStats {
  sma: number;
  volatility: number;
}
