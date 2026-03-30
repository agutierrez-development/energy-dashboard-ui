import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-icon">☀</div>
        <h1 class="brand-title">Solargy Dashboard</h1>
        <p class="brand-subtitle">powered by Shell Global</p>
      </div>

      <nav class="nav">
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">📊</span>
          <span>Dashboard</span>
        </a>
        <a routerLink="/profile-settings" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">👤</span>
          <span>Profile Settings</span>
        </a>
        <a routerLink="/settings" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">⚙</span>
          <span>Settings</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <button class="nav-item logout-btn" (click)="onLogout()">
          <span class="nav-icon">🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      min-width: 260px;
      background: var(--sidebar-bg);
      color: var(--sidebar-text);
      display: flex;
      flex-direction: column;
      height: 100vh;
      border-right: 1px solid var(--border-color);
    }

    .brand {
      padding: 24px 20px;
      border-bottom: 1px solid var(--sidebar-border);
      text-align: center;
    }

    .brand-icon {
      font-size: 36px;
      margin-bottom: 8px;
    }

    .brand-title {
      font-size: 18px;
      font-weight: 700;
      margin: 0;
      color: var(--brand-yellow);
    }

    .brand-subtitle {
      font-size: 12px;
      margin: 4px 0 0;
      opacity: 0.7;
      color: var(--sidebar-text);
    }

    .nav {
      flex: 1;
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 8px;
      text-decoration: none;
      color: var(--sidebar-text);
      font-size: 14px;
      font-weight: 500;
      transition: background 0.2s, color 0.2s;
      cursor: pointer;
      border: none;
      background: none;
      width: 100%;
      text-align: left;
    }

    .nav-item:hover {
      background: var(--sidebar-hover);
    }

    .nav-item.active {
      background: var(--brand-yellow);
      color: #1a1a1a;
      font-weight: 600;
    }

    .nav-icon {
      font-size: 18px;
      width: 24px;
      text-align: center;
    }

    .sidebar-footer {
      padding: 12px;
      border-top: 1px solid var(--sidebar-border);
    }

    .logout-btn {
      font-family: inherit;
      color: var(--sidebar-text);
    }

    .logout-btn:hover {
      background: var(--danger-bg) !important;
      color: var(--danger-text) !important;
    }
  `]
})
export class SidebarComponent {
  constructor(private authService: AuthService, private router: Router) {}

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
