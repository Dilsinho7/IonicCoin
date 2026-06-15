import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { ExchangeRate, ConversionResult, SUPPORTED_CURRENCIES } from '../models/currency.model';

const STORAGE_KEY_RATES = 'ioniccoin_rates';
const STORAGE_KEY_HISTORY = 'ioniccoin_history';
const STORAGE_KEY_SETTINGS = 'ioniccoin_settings';

// Free API — no key needed for basic plan
const API_BASE = 'https://open.er-api.com/v6/latest';

@Injectable({
  providedIn: 'root'
})
export class CurrencyService {

  constructor(private http: HttpClient) {}

  // ─── Rates ──────────────────────────────────────────────────────────────────

  fetchRates(base: string = 'USD'): Observable<ExchangeRate> {
    return this.http.get<any>(`${API_BASE}/${base}`).pipe(
      map(res => ({
        base: res.base_code,
        date: res.time_last_update_utc,
        rates: res.rates,
        timestamp: Date.now()
      })),
      tap(rates => this.saveRatesToStorage(rates)),
      catchError(() => {
        const cached = this.getRatesFromStorage(base);
        if (cached) return of(cached);
        return throwError(() => new Error('Sem conexão e sem dados em cache.'));
      })
    );
  }

  private saveRatesToStorage(rates: ExchangeRate): void {
    try {
      const all = this.getAllCachedRates();
      all[rates.base] = rates;
      localStorage.setItem(STORAGE_KEY_RATES, JSON.stringify(all));
    } catch {}
  }

  private getAllCachedRates(): { [base: string]: ExchangeRate } {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_RATES) || '{}');
    } catch { return {}; }
  }

  getRatesFromStorage(base: string = 'USD'): ExchangeRate | null {
    return this.getAllCachedRates()[base] || null;
  }

  // ─── Conversion ─────────────────────────────────────────────────────────────

  convert(amount: number, from: string, to: string, rates: ExchangeRate): ConversionResult {
    let rate: number;
    if (from === rates.base) {
      rate = rates.rates[to];
    } else if (to === rates.base) {
      rate = 1 / rates.rates[from];
    } else {
      rate = rates.rates[to] / rates.rates[from];
    }
    const result: ConversionResult = {
      from,
      to,
      amount,
      result: parseFloat((amount * rate).toFixed(6)),
      rate: parseFloat(rate.toFixed(6)),
      date: new Date().toLocaleDateString('pt-BR'),
      timestamp: Date.now()
    };
    this.saveToHistory(result);
    return result;
  }

  // ─── History ─────────────────────────────────────────────────────────────────

  private saveToHistory(entry: ConversionResult): void {
    try {
      const history = this.getHistory();
      history.unshift(entry);
      const trimmed = history.slice(0, 50);
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(trimmed));
    } catch {}
  }

  getHistory(): ConversionResult[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_HISTORY) || '[]');
    } catch { return []; }
  }

  clearHistory(): void {
    localStorage.removeItem(STORAGE_KEY_HISTORY);
  }

  // ─── Settings ────────────────────────────────────────────────────────────────

  getSettings(): any {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_SETTINGS) || '{}');
    } catch { return {}; }
  }

  saveSettings(settings: any): void {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }

  // ─── Utilities ────────────────────────────────────────────────────────────────

  getCurrencyInfo(code: string) {
    return SUPPORTED_CURRENCIES.find(c => c.code === code);
  }

  isOnline(): boolean {
    return navigator.onLine;
  }

  getCacheAge(base: string): string | null {
    const cached = this.getRatesFromStorage(base);
    if (!cached) return null;
    const diff = Date.now() - cached.timestamp;
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} min atrás`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h atrás`;
    return `${Math.floor(hrs / 24)}d atrás`;
  }
}
