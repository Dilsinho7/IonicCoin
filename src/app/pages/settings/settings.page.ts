import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { CurrencyService } from '../../services/currency.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class SettingsPage implements OnInit {
  updateFrequency = 'always';
  enableNotifications = false;
  defaultFrom = 'USD';
  defaultTo = 'BRL';
  darkMode = true;

  constructor(
    private currencyService: CurrencyService,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() { this.loadSettings(); }

  loadSettings() {
    const s = this.currencyService.getSettings();
    this.updateFrequency = s.updateFrequency || 'always';
    this.enableNotifications = s.enableNotifications || false;
    this.defaultFrom = s.defaultFrom || 'USD';
    this.defaultTo = s.defaultTo || 'BRL';
    this.darkMode = s.darkMode !== undefined ? s.darkMode : true;
  }

  async saveSettings() {
    this.currencyService.saveSettings({
      updateFrequency: this.updateFrequency,
      enableNotifications: this.enableNotifications,
      defaultFrom: this.defaultFrom,
      defaultTo: this.defaultTo,
      darkMode: this.darkMode
    });
    const toast = await this.toastCtrl.create({
      message: 'Configurações salvas!',
      duration: 2000,
      color: 'success',
      position: 'bottom'
    });
    toast.present();
  }

  clearCache() {
    localStorage.removeItem('ioniccoin_rates');
    this.toastCtrl.create({ message: 'Cache limpo.', duration: 2000, color: 'warning', position: 'bottom' })
      .then(t => t.present());
  }

  getAppVersion() { return '1.0.0'; }
}
