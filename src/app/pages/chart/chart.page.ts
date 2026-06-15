import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { CurrencyService } from '../../services/currency.service';
import { SUPPORTED_CURRENCIES } from '../../models/currency.model';

@Component({
  selector: 'app-chart',
  templateUrl: './chart.page.html',
  styleUrls: ['./chart.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class ChartPage implements OnInit, AfterViewInit {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  currencies = SUPPORTED_CURRENCIES;
  baseCurrency = 'USD';
  targetCurrency = 'BRL';
  currentRate: number | null = null;
  rateChange: number | null = null;
  isLoading = false;
  chartPoints: { label: string; value: number }[] = [];

  constructor(private currencyService: CurrencyService) {}

  ngOnInit() { this.loadData(); }
  ngAfterViewInit() { this.drawChart(); }

  ionViewWillEnter() { this.loadData(); }

  loadData() {
    this.isLoading = true;
    this.currencyService.fetchRates(this.baseCurrency).subscribe({
      next: (rates) => {
        this.isLoading = false;
        const rate = rates.rates[this.targetCurrency];
        this.currentRate = rate;
        this.generateSimulatedHistory(rate);
        setTimeout(() => this.drawChart(), 100);
      },
      error: () => {
        this.isLoading = false;
        const cached = this.currencyService.getRatesFromStorage(this.baseCurrency);
        if (cached) {
          const rate = cached.rates[this.targetCurrency];
          this.currentRate = rate;
          this.generateSimulatedHistory(rate);
          setTimeout(() => this.drawChart(), 100);
        }
      }
    });
  }

  generateSimulatedHistory(currentRate: number) {
    const points = [];
    const days = 30;
    let value = currentRate * (0.92 + Math.random() * 0.05);
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const label = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      value = value * (1 + (Math.random() - 0.48) * 0.025);
      points.push({ label, value: parseFloat(value.toFixed(4)) });
    }
    // Last point is actual current rate
    points[points.length - 1].value = currentRate;
    this.chartPoints = points;
    const first = points[0].value;
    const last = points[points.length - 1].value;
    this.rateChange = parseFloat(((last - first) / first * 100).toFixed(2));
  }

  drawChart() {
    if (!this.chartCanvas || this.chartPoints.length === 0) return;
    const canvas = this.chartCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    const pad = { top: 20, right: 16, bottom: 40, left: 50 };
    const cW = W - pad.left - pad.right;
    const cH = H - pad.top - pad.bottom;

    const values = this.chartPoints.map(p => p.value);
    const min = Math.min(...values) * 0.998;
    const max = Math.max(...values) * 1.002;

    ctx.clearRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = 'rgba(120,128,160,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (cH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + cW, y);
      ctx.stroke();
      const val = max - (max - min) * (i / 4);
      ctx.fillStyle = '#7880a0';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(3), pad.left - 6, y + 4);
    }

    // X-axis labels (every 5 days)
    ctx.fillStyle = '#7880a0';
    ctx.font = '9px system-ui';
    ctx.textAlign = 'center';
    this.chartPoints.forEach((p, i) => {
      if (i % 5 === 0) {
        const x = pad.left + (i / (this.chartPoints.length - 1)) * cW;
        ctx.fillText(p.label, x, H - pad.bottom + 16);
      }
    });

    const toX = (i: number) => pad.left + (i / (this.chartPoints.length - 1)) * cW;
    const toY = (v: number) => pad.top + (1 - (v - min) / (max - min)) * cH;

    // Gradient fill
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + cH);
    grad.addColorStop(0, 'rgba(108,99,255,0.35)');
    grad.addColorStop(1, 'rgba(108,99,255,0.01)');

    ctx.beginPath();
    ctx.moveTo(toX(0), toY(values[0]));
    for (let i = 1; i < values.length; i++) ctx.lineTo(toX(i), toY(values[i]));
    ctx.lineTo(toX(values.length - 1), pad.top + cH);
    ctx.lineTo(toX(0), pad.top + cH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(values[0]));
    for (let i = 1; i < values.length; i++) ctx.lineTo(toX(i), toY(values[i]));
    ctx.strokeStyle = '#6c63ff';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Last dot
    const lx = toX(values.length - 1);
    const ly = toY(values[values.length - 1]);
    ctx.beginPath();
    ctx.arc(lx, ly, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ff6584';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  onCurrencyChange() { this.loadData(); }

  formatNumber(v: number | null): string {
    if (v === null) return '--';
    return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 4 }).format(v);
  }

  getCurrencyInfo(code: string) { return this.currencyService.getCurrencyInfo(code); }
}
