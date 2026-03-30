import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Chart, registerables } from 'chart.js';
import { UserService } from '../../services/user.service';
import { EnergyService } from '../../services/energy.service';
import { SettingsService } from '../../services/settings.service';
import { User } from '../../models/user.model';
import { EnergyResponse } from '../../models/energy.model';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard">
      <!-- Alert Banner -->
      <div class="alert-banner" *ngIf="showAlert">
        ⚠️ Alert: Total energy consumption ({{ energyData?.totalConsumption?.toFixed(2) }} kWh)
        exceeds the threshold of {{ threshold }} kWh!
      </div>

      <!-- Header -->
      <div class="dashboard-header">
        <div class="viewing-label">
          Viewing: <strong>{{ selectedUser?.name || 'No user selected' }}</strong>
        </div>
        <div class="period-select">
          <label for="period">Period:</label>
          <select id="period" [(ngModel)]="selectedPeriod" (ngModelChange)="onPeriodChange()">
            <option value="week">Current Week</option>
            <option value="month">Current Month</option>
            <option value="year">Current Year</option>
          </select>
        </div>
      </div>

      <!-- Main Content -->
      <div class="dashboard-content">
        <!-- Chart -->
        <div class="chart-panel">
          <canvas #chartCanvas></canvas>
        </div>

        <!-- Stats Panel -->
        <div class="stats-panel">
          <div class="stat-card">
            <span class="stat-label">Total Generation</span>
            <span class="stat-value gen">{{ energyData?.totalGeneration?.toFixed(2) || '0.00' }} kWh</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Total Consumption</span>
            <span class="stat-value con">{{ energyData?.totalConsumption?.toFixed(2) || '0.00' }} kWh</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-card">
            <span class="stat-label">Daily Min Generation</span>
            <span class="stat-value">{{ energyData?.minDailyGeneration?.toFixed(2) || '0.00' }} kWh</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Daily Max Generation</span>
            <span class="stat-value">{{ energyData?.maxDailyGeneration?.toFixed(2) || '0.00' }} kWh</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-card">
            <span class="stat-label">Daily Min Consumption</span>
            <span class="stat-value">{{ energyData?.minDailyConsumption?.toFixed(2) || '0.00' }} kWh</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Daily Max Consumption</span>
            <span class="stat-value">{{ energyData?.maxDailyConsumption?.toFixed(2) || '0.00' }} kWh</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .alert-banner {
      background: #fef2f2;
      color: #dc2626;
      border: 1px solid #fecaca;
      border-radius: 10px;
      padding: 14px 20px;
      font-size: 14px;
      font-weight: 500;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .viewing-label {
      font-size: 16px;
      color: var(--text-primary);
    }

    .period-select {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .period-select label {
      font-size: 13px;
      font-weight: 500;
      color: var(--text-secondary);
    }

    .period-select select {
      padding: 8px 12px;
      border: 1px solid var(--border-color);
      border-radius: 6px;
      font-size: 14px;
      background: var(--input-bg);
      color: var(--text-primary);
      cursor: pointer;
      outline: none;
    }

    .dashboard-content {
      display: flex;
      gap: 24px;
    }

    .chart-panel {
      flex: 1;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 20px;
      min-height: 400px;
    }

    .stats-panel {
      width: 260px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .stat-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 10px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .stat-label {
      font-size: 11px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-secondary);
    }

    .stat-value {
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
    }

    .stat-value.gen {
      color: var(--gen-color);
    }

    .stat-value.con {
      color: var(--con-color);
    }

    .stat-divider {
      height: 1px;
      background: var(--border-color);
      margin: 4px 0;
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  selectedUser: User | null = null;
  selectedPeriod = 'month';
  energyData: EnergyResponse | null = null;
  threshold = 500;
  showAlert = false;
  private chart: Chart | null = null;
  private subscriptions: Subscription[] = [];

  constructor(
    private userService: UserService,
    private energyService: EnergyService,
    private settingsService: SettingsService
  ) {}

  ngOnInit(): void {
    // Load threshold
    this.settingsService.getThreshold().subscribe();
    this.subscriptions.push(
      this.settingsService.threshold$.subscribe(t => {
        this.threshold = t;
        this.checkAlert();
      })
    );

    // Subscribe to user selection
    this.subscriptions.push(
      this.userService.selectedUser$.subscribe(user => {
        if (user) {
          this.selectedUser = user;
          this.loadData();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
    this.chart?.destroy();
  }

  onPeriodChange(): void {
    this.loadData();
  }

  private loadData(): void {
    if (!this.selectedUser) return;

    this.energyService.getEnergyData(this.selectedUser.id, this.selectedPeriod).subscribe(data => {
      this.energyData = data;
      this.checkAlert();
      this.updateChart(data);
    });
  }

  private checkAlert(): void {
    this.showAlert = !!(this.energyData && this.energyData.totalConsumption > this.threshold);
  }

  private updateChart(data: EnergyResponse): void {
    const labels = data.dataPoints.map(dp => dp.date);
    const genData = data.dataPoints.map(dp => dp.generation);
    const conData = data.dataPoints.map(dp => dp.consumption);

    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    // Read CSS variable for text color
    const textColor = getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || '#666';
    const borderColor = getComputedStyle(document.body).getPropertyValue('--border-color').trim() || '#e5e7eb';

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Generation (kWh)',
            data: genData,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.3,
            pointRadius: labels.length > 60 ? 0 : 3,
            pointHoverRadius: 5
          },
          {
            label: 'Consumption (kWh)',
            data: conData,
            borderColor: '#ec4899',
            backgroundColor: 'rgba(236, 72, 153, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.3,
            pointRadius: labels.length > 60 ? 0 : 3,
            pointHoverRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: 'index'
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: textColor,
              usePointStyle: true,
              padding: 20
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0,0,0,0.8)',
            padding: 12,
            titleFont: { size: 13 },
            bodyFont: { size: 12 }
          }
        },
        scales: {
          x: {
            ticks: {
              color: textColor,
              maxTicksLimit: 12,
              maxRotation: 45
            },
            grid: { color: borderColor }
          },
          y: {
            ticks: { color: textColor },
            grid: { color: borderColor },
            beginAtZero: true
          }
        }
      }
    });
  }
}
