import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { CurrencyService } from '../../services/currency.service';
import { ConversionResult } from '../../models/currency.model';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class HistoryPage implements OnInit {
  history: ConversionResult[] = [];

  constructor(
    private currencyService: CurrencyService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() { this.loadHistory(); }
  ionViewWillEnter() { this.loadHistory(); }

  loadHistory() {
    this.history = this.currencyService.getHistory();
  }

  async clearAll() {
    const alert = await this.alertCtrl.create({
      header: 'Limpar Histórico',
      message: 'Deseja apagar todo o histórico de conversões?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Apagar',
          handler: async () => {
            this.currencyService.clearHistory();
            this.history = [];
            const toast = await this.toastCtrl.create({
              message: 'Histórico apagado.',
              duration: 2000,
              color: 'success',
              position: 'bottom'
            });
            toast.present();
          }
        }
      ]
    });
    alert.present();
  }

  getCurrencyInfo(code: string) {
    return this.currencyService.getCurrencyInfo(code);
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value);
  }

  formatDate(ts: number): string {
    return new Date(ts).toLocaleString('pt-BR');
  }
}
