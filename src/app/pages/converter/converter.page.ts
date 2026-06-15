import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, LoadingController } from '@ionic/angular';
import { CurrencyService } from '../../services/currency.service';
import { ExchangeRate, SUPPORTED_CURRENCIES, Currency } from '../../models/currency.model';

@Component({
  selector: 'app-converter',
  templateUrl: './converter.page.html',
  styleUrls: ['./converter.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class ConverterPage implements OnInit {
  currencies = SUPPORTED_CURRENCIES;
  fromCurrency = 'USD';
  toCurrency = 'BRL';
  amount: number | null = null;
  result: number | null = null;
  rate: number | null = null;
  rates: ExchangeRate | null = null;
  isLoading = false;
  isOffline = false;
  cacheAge: string | null = null;
  searchFrom = '';
  searchTo = '';
  filteredFrom: Currency[] = [];
  filteredTo: Currency[] = [];
  showFromList = false;
  showToList = false;
  lastUpdated = '';

  constructor(
    private currencyService: CurrencyService,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController
  ) {}

  ngOnInit() {
    this.filteredFrom = [...this.currencies];
    this.filteredTo = [...this.currencies];
    this.loadRates();
  }

  async loadRates(showLoading = true) {
    this.isOffline = !this.currencyService.isOnline();
    let loading: any;
    if (showLoading) {
      loading = await this.loadingCtrl.create({ message: 'Atualizando taxas...', spinner: 'crescent' });
      await loading.present();
    }
    this.isLoading = true;
    this.currencyService.fetchRates(this.fromCurrency).subscribe({
      next: (rates) => {
        this.rates = rates;
        this.cacheAge = this.currencyService.getCacheAge(this.fromCurrency);
        this.lastUpdated = new Date(rates.timestamp).toLocaleString('pt-BR');
        if (loading) loading.dismiss();
        this.isLoading = false;
        if (this.amount) this.doConvert();
      },
      error: async (err) => {
        if (loading) loading.dismiss();
        this.isLoading = false;
        const toast = await this.toastCtrl.create({
          message: err.message || 'Erro ao carregar taxas.',
          duration: 3000,
          color: 'danger',
          position: 'bottom'
        });
        toast.present();
      }
    });
  }

  doConvert() {
    if (!this.amount || !this.rates) return;
    const res = this.currencyService.convert(this.amount, this.fromCurrency, this.toCurrency, this.rates);
    this.result = res.result;
    this.rate = res.rate;
  }

  onAmountChange() {
    if (this.rates && this.amount) this.doConvert();
    else this.result = null;
  }

  swapCurrencies() {
    [this.fromCurrency, this.toCurrency] = [this.toCurrency, this.fromCurrency];
    this.searchFrom = '';
    this.searchTo = '';
    if (this.result && this.amount) {
      this.amount = this.result;
    }
    this.loadRates(false);
  }

  filterFrom(ev: any) {
    const q = ev.detail?.value?.toLowerCase() || '';
    this.filteredFrom = this.currencies.filter(c =>
      c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
    );
  }

  filterTo(ev: any) {
    const q = ev.detail?.value?.toLowerCase() || '';
    this.filteredTo = this.currencies.filter(c =>
      c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
    );
  }

  selectFrom(code: string) {
    this.fromCurrency = code;
    this.showFromList = false;
    this.searchFrom = '';
    this.filteredFrom = [...this.currencies];
    this.loadRates(false);
  }

  selectTo(code: string) {
    this.toCurrency = code;
    this.showToList = false;
    this.searchTo = '';
    this.filteredTo = [...this.currencies];
    if (this.amount && this.rates) this.doConvert();
  }

  getCurrencyInfo(code: string) {
    return this.currencyService.getCurrencyInfo(code);
  }

  formatNumber(value: number | null): string {
    if (value === null) return '';
    return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value);
  }
}
