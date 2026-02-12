import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CryptoPrice, CryptoStats, AlertConfig } from '../../../core/models';
import { HighlightChangeDirective } from '../../../shared/directives/highlight-change.directive';

@Component({
  selector: 'app-crypto-card',
  standalone: true,
  imports: [CommonModule, FormsModule, HighlightChangeDirective],
  templateUrl: './crypto-card.component.html',
  styleUrls: ['./crypto-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CryptoCardComponent {
  @Input({ required: true }) crypto!: CryptoPrice;
  @Input() stats: CryptoStats | null = null;

  readonly NAME_MAP: Record<string, string> = {
    'BTCUSDT': 'Bitcoin',
    'ETHUSDT': 'Ethereum',
    'BNBUSDT': 'Binance Coin',
    'SOLUSDT': 'Solana',
    'ADAUSDT': 'Cardano',
    'DOGEUSDT': 'Dogecoin'
  };

  alertThreshold = signal<number>(0);
  alertActive = signal<boolean>(false);

  onAlertChange(value: string): void {
    const threshold = parseFloat(value);
    if (!isNaN(threshold) && threshold > 0) {
      this.alertThreshold.set(threshold);
      this.alertActive.set(true);
    } else {
      this.alertActive.set(false);
    }
  }

  isAlertTriggered(): boolean {
    if (!this.alertActive()) return false;
    const threshold = this.alertThreshold();
    return this.crypto.price >= threshold;
  }

  formatPrice(price: number): string {
    if (price >= 1000) {
      return price.toFixed(2);
    } else if (price >= 1) {
      return price.toFixed(3);
    } else {
      return price.toFixed(4);
    }
  }

  formatChange(change: number): string {
    return change >= 0 ? `+${change.toFixed(2)}%` : `${change.toFixed(2)}%`;
  }

  getChangeClass(change: number): string {
    return change >= 0 ? 'positive' : 'negative';
  }

  getName(symbol: string): string {
    return this.NAME_MAP[symbol] || symbol;
  }
}
