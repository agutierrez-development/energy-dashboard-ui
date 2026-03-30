import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings-page">
      <h2 class="page-title">Profile Settings</h2>

      <!-- Display Name -->
      <div class="settings-card">
        <h3 class="card-title">Display Name</h3>
        <p class="card-desc">Update your admin display name. This will appear in the welcome message.</p>
        <div class="form-row">
          <input
            type="text"
            [(ngModel)]="displayName"
            placeholder="Enter display name"
            class="form-input"
          />
          <button class="btn-primary" (click)="saveDisplayName()" [disabled]="savingName">
            {{ savingName ? 'Saving...' : 'Save' }}
          </button>
        </div>
        <div class="success-msg" *ngIf="nameSuccess">Display name updated successfully!</div>
      </div>

      <!-- Theme Toggle -->
      <div class="settings-card">
        <h3 class="card-title">Theme</h3>
        <p class="card-desc">Choose between light and dark theme. Your preference is saved locally.</p>
        <div class="theme-toggle">
          <span class="theme-label">Light</span>
          <label class="switch">
            <input type="checkbox" [checked]="isDark" (change)="toggleTheme()" />
            <span class="slider"></span>
          </label>
          <span class="theme-label">Dark</span>
        </div>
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
      margin-bottom: 20px;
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
    }

    .form-row {
      display: flex;
      gap: 12px;
    }

    .form-input {
      flex: 1;
      padding: 10px 14px;
      border: 1px solid var(--border-color);
      border-radius: 8px;
      font-size: 14px;
      background: var(--input-bg);
      color: var(--text-primary);
      outline: none;
    }

    .form-input:focus {
      border-color: var(--brand-yellow);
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

    .theme-toggle {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .theme-label {
      font-size: 14px;
      color: var(--text-primary);
      font-weight: 500;
    }

    .switch {
      position: relative;
      display: inline-block;
      width: 48px;
      height: 26px;
    }

    .switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    .slider {
      position: absolute;
      cursor: pointer;
      top: 0; left: 0; right: 0; bottom: 0;
      background-color: #ccc;
      transition: 0.3s;
      border-radius: 26px;
    }

    .slider:before {
      position: absolute;
      content: "";
      height: 20px;
      width: 20px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      transition: 0.3s;
      border-radius: 50%;
    }

    input:checked + .slider {
      background-color: #404040;
    }

    input:checked + .slider:before {
      transform: translateX(22px);
    }
  `]
})
export class ProfileSettingsComponent implements OnInit {
  displayName = '';
  savingName = false;
  nameSuccess = false;
  isDark = false;

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.isDark = this.themeService.isDark();

    this.adminService.getDisplayName().subscribe(setting => {
      this.displayName = setting.displayName;
    });
  }

  saveDisplayName(): void {
    if (!this.displayName.trim()) return;
    this.savingName = true;
    this.nameSuccess = false;

    this.adminService.updateDisplayName(this.displayName.trim()).subscribe({
      next: (setting) => {
        this.savingName = false;
        this.nameSuccess = true;
        this.authService.updateDisplayName(setting.displayName);
        setTimeout(() => { this.nameSuccess = false; }, 3000);
      },
      error: () => {
        this.savingName = false;
      }
    });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
    this.isDark = this.themeService.isDark();
  }
}
