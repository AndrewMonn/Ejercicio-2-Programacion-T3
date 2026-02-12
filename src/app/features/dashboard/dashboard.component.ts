import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CryptoService } from '../../core/crypto.service';
import { CryptoPrice, CryptoStats, WorkerInputData, WorkerOutputData } from '../../core/models';
import { CryptoCardComponent } from '../components/crypto-card/crypto-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CryptoCardComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit, OnDestroy {
  private worker: Worker | null = null;
  private workerProcessing = new Map<string, boolean>();

  cryptoStats = signal<Map<string, CryptoStats>>(new Map());

  prices = computed(() => this.cryptoService.prices());

  constructor(public cryptoService: CryptoService) {}

  ngOnInit(): void {
    this.initWorker();
    this.startStatsCalculation();
  }

  ngOnDestroy(): void {
    if (this.worker) {
      this.worker.terminate();
    }
  }

  private initWorker(): void {
    if (typeof Worker !== 'undefined') {
      this.worker = new Worker(
        new URL('../../workers/stats.worker', import.meta.url),
        { type: 'module' }
      );

      this.worker.onmessage = ({ data }: MessageEvent<WorkerOutputData & { symbol: string }>) => {
        const currentStats = this.cryptoStats();
        const newStats = new Map(currentStats);

        newStats.set(data.symbol, {
          sma: data.sma,
          volatility: data.volatility
        });

        this.cryptoStats.set(newStats);
        this.workerProcessing.delete(data.symbol);
      };

      this.worker.onerror = (error) => {
        console.error('Worker error:', error);
      };
    }
  }

  private startStatsCalculation(): void {
    setInterval(() => {
      const prices = this.prices();

      prices.forEach(crypto => {
        if (this.workerProcessing.get(crypto.symbol)) return;

        if (crypto.history.length >= 2 && this.worker) {
          this.workerProcessing.set(crypto.symbol, true);

          const message: WorkerInputData & { symbol: string } = {
            symbol: crypto.symbol,
            history: crypto.history,
            period: 20
          };

          this.worker.postMessage(message);
        }
      });
    }, 2000);
  }

  getStats(symbol: string): CryptoStats | null {
    return this.cryptoStats().get(symbol) || null;
  }

  trackByCrypto(index: number, crypto: CryptoPrice): string {
    return crypto.symbol;
  }
}
