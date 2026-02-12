import { Injectable, signal, effect } from '@angular/core';
import { CryptoPrice } from './models';

@Injectable({
  providedIn: 'root'
})
export class CryptoService {
  private readonly BINANCE_WS = 'wss://stream.binance.com:9443/ws';
  private readonly SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'ADAUSDT', 'DOGEUSDT'];
  private readonly MAX_HISTORY = 50;

  private ws: WebSocket | null = null;
  private fallbackInterval: any = null;
  private usingFallback = false;

  prices = signal<CryptoPrice[]>(this.initializePrices());

  constructor() {
    this.connectWebSocket();
  }

  private initializePrices(): CryptoPrice[] {
    const baseValues: Record<string, number> = {
      'BTCUSDT': 45000,
      'ETHUSDT': 2500,
      'BNBUSDT': 320,
      'SOLUSDT': 105,
      'ADAUSDT': 0.52,
      'DOGEUSDT': 0.15
    };

    return this.SYMBOLS.map(symbol => ({
      symbol,
      price: baseValues[symbol] || 100,
      change24h: (Math.random() - 0.5) * 10,
      lastUpdate: Date.now(),
      history: [baseValues[symbol] || 100]
    }));
  }

  private connectWebSocket(): void {
    try {
      const streams = this.SYMBOLS.map(s => `${s.toLowerCase()}@trade`).join('/');
      this.ws = new WebSocket(`${this.BINANCE_WS}/${streams}`);

      this.ws.onopen = () => {
        console.log('✅ Connected to Binance WebSocket');
        this.usingFallback = false;
        if (this.fallbackInterval) {
          clearInterval(this.fallbackInterval);
          this.fallbackInterval = null;
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.e === 'trade') {
            this.updatePrice(data.s, parseFloat(data.p));
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onerror = () => {
        console.warn('⚠️ WebSocket error, switching to fallback...');
        this.startFallback();
      };

      this.ws.onclose = () => {
        console.warn('⚠️ WebSocket closed, switching to fallback...');
        this.startFallback();
      };

      setTimeout(() => {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
          console.warn('⚠️ WebSocket connection timeout, using fallback...');
          this.startFallback();
        }
      }, 5000);

    } catch (error) {
      console.error('❌ Failed to connect WebSocket:', error);
      this.startFallback();
    }
  }

  private startFallback(): void {
    if (this.usingFallback) return;

    this.usingFallback = true;
    console.log('🔄 Using simulated data...');

    if (this.ws) {
      try {
        this.ws.close();
      } catch (e) {}
      this.ws = null;
    }

    this.fallbackInterval = setInterval(() => {
      const currentPrices = this.prices();
      const updated = currentPrices.map(crypto => {
        const volatility = 0.001;
        const change = (Math.random() - 0.5) * 2 * volatility;
        const newPrice = crypto.price * (1 + change);

        return {
          ...crypto,
          price: newPrice,
          change24h: crypto.change24h + change * 100,
          lastUpdate: Date.now(),
          history: [...crypto.history.slice(-this.MAX_HISTORY + 1), newPrice]
        };
      });

      this.prices.set(updated);
    }, 1000);
  }

  private updatePrice(symbol: string, newPrice: number): void {
    const currentPrices = this.prices();
    const index = currentPrices.findIndex(c => c.symbol === symbol);

    if (index === -1) return;

    const crypto = currentPrices[index];
    const oldPrice = crypto.price;
    const priceChange = ((newPrice - oldPrice) / oldPrice) * 100;

    const updated = [...currentPrices];
    updated[index] = {
      ...crypto,
      price: newPrice,
      change24h: crypto.change24h + priceChange * 0.1,
      lastUpdate: Date.now(),
      history: [...crypto.history.slice(-this.MAX_HISTORY + 1), newPrice]
    };

    this.prices.set(updated);
  }

  ngOnDestroy(): void {
    if (this.ws) {
      this.ws.close();
    }
    if (this.fallbackInterval) {
      clearInterval(this.fallbackInterval);
    }
  }
}
