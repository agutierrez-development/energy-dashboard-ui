import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings-page">
      <h2 class="page-title">Settings</h2>

      <div class="settings-card">
        <h3 class="card-title">Alert Threshold</h3>
        <p class="card-desc">
          Set the global energy consumption alert threshold.
          An alert will appear on the dashboard when a user's total consumption exceeds this value.
        </p>
        <div class="form-row">
          <div class="input-group">
            <input
              type="number"
              [(ngModel)]="threshold"
              placeholder="500"
              class="form-input"
              min="0"
              step="10"
            />
            <span class="input-suffix">kWh</span>
          </div>
          <button class="btn-primary" (click)="saveThreshold()" [disabled]="saving">
            {{ saving ? 'Saving...' : 'Save' }}
          </button>
        </div>
        <div class="success-msg" *ngIf="successMessage">{{ successMessage }}</div>
        <div class="error-msg" *ngIf="errorMessage">{{ errorMessage }}</div>
      </div>
    </div>
  `,
  styles: [`
    .settings-page {
      max-width: 640px;
    }

    .page-title {
      font-size: 22px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 24px;
    }

    .settings-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 24px;
    }

    .card-title {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 4px;
    }

    .card-desc {
      font-size: 13px;
      color: var(--text-secondary);
      margin: 0 0 16px;
      line-height: 1.5;
    }

    .form-row {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .input-group {
      display: flex;
      align-items: center;
      flex: 1;
    }

    .form-input {
      flex: 1;
      padding: 10px 14px;
      border: 1px solid var(--border-color);
      border-radius: 8px 0 0 8px;
      font-size: 14px;
      background: var(--input-bg);
      color: var(--text-primary);
      outline: none;
    }

    .form-input:focus {
      border-color: var(--brand-yellow);
    }

    .input-suffix {
      padding: 10px 14px;
      background: var(--border-color);
      border: 1px solid var(--border-color);
      border-left: none;
      border-radius: 0 8px 8px 0;
      font-size: 13px;
      font-weight: 500;
      color: var(--text-secondary);
    }

    .btn-primary {
      padding: 10px 24px;
      background: var(--brand-yellow);
      color: #1a1a1a;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
      font-family: inherit;
      white-space: nowrap;
    }

    .btn-primary:hover:not(:disabled) {
      background: #e6bc06;
    }

    .btn-primary:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .success-msg {
      margin-top: 12px;
      font-size: 13px;
      color: #16a34a;
      font-weight: 500;
    }

    .error-msg {
      margin-top: 12px;
      font-size: 13px;
      color: #dc2626;
      font-weight: 500;
    }
  `]
})
export class SettingsComponent implements OnInit {
  threshold: number = 500;
  saving = false;
  successMessage = '';
  errorMessage = '';

  constructor(private settingsService: SettingsService) {}

  ngOnInit(): void {
    this.settingsService.getThreshold().subscribe(setting => {
      this.threshold = setting.threshold;
    });
  }

  saveThreshold(): void {
    if (this.threshold < 0) return;
    this.saving = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.settingsService.updateThreshold(this.threshold).subscribe({
      next: (setting) => {
        this.saving = false;
        this.threshold = setting.threshold;
        this.successMessage = `Threshold updated to ${setting.threshold} kWh`;
        setTimeout(() => { this.successMessage = ''; }, 3000);
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Failed to update threshold. Please try again.';
        setTimeout(() => { this.errorMessage = ''; }, 3000);
      }
    });
  }
}
