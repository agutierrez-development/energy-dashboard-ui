import { Component, OnInit, OnDestroy, ElementRef, ViewChild, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { EnergyService } from '../../services/energy.service';
import { User } from '../../models/user.model';
import { MonthlyOverview } from '../../models/energy.model';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="top-bar">
      <!-- Row 1: Welcome + User Search -->
      <div class="top-row">
        <div class="welcome">
          Welcome, <strong>{{ displayName }}</strong>
        </div>
        <div class="user-search">
          <div class="search-wrapper" #searchWrapper>
            <input
              type="text"
              class="search-input"
              placeholder="Search users..."
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange($event)"
              (focus)="showDropdown = true"
            />
            <div class="search-dropdown" *ngIf="showDropdown && searchResults.length > 0">
              <div
                class="search-item"
                *ngFor="let user of searchResults"
                (mousedown)="selectUser(user)"
              >
                <span class="search-item-name">{{ user.name }}</span>
                <span class="search-item-email">{{ user.email }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 2: Monthly Overview -->
      <div class="overview-row">
        <h3 class="overview-title">Monthly Overview in kW — {{ currentMonth }}</h3>
        <div class="overview-cards">
          <div class="overview-card generation">
            <span class="card-label">Energy Generation</span>
            <span class="card-value">{{ monthlyOverview?.totalGeneration?.toFixed(2) || '0.00' }} kWh</span>
          </div>
          <div class="overview-card consumption">
            <span class="card-label">Energy Consumption</span>
            <span class="card-value">{{ monthlyOverview?.totalConsumption?.toFixed(2) || '0.00' }} kWh</span>
          </div>
          <div class="overview-card export">
            <span class="card-label">Export to Grid</span>
            <span class="card-value">{{ monthlyOverview?.exportToGrid?.toFixed(2) || '0.00' }} kWh</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .top-bar {
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border-color);
    }

    .top-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid var(--border-color);
    }

    .welcome {
      font-size: 16px;
      color: var(--text-primary);
    }

    .user-search {
      position: relative;
    }

    .search-wrapper {
      position: relative;
    }

    .search-input {
      width: 280px;
      padding: 8px 14px;
      border: 1px solid var(--border-color);
      border-radius: 6px;
      font-size: 14px;
      background: var(--input-bg);
      color: var(--text-primary);
      outline: none;
      transition: border-color 0.2s;
    }

    .search-input:focus {
      border-color: var(--brand-yellow);
    }

    .search-dropdown {
      position: absolute;
      top: 100%;
      right: 0;
      width: 320px;
      max-height: 300px;
      overflow-y: auto;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.15);
      z-index: 100;
      margin-top: 4px;
    }

    .search-item {
      display: flex;
      flex-direction: column;
      padding: 10px 14px;
      cursor: pointer;
      transition: background 0.15s;
    }

    .search-item:hover {
      background: var(--hover-bg);
    }

    .search-item-name {
      font-weight: 500;
      font-size: 14px;
      color: var(--text-primary);
    }

    .search-item-email {
      font-size: 12px;
      color: var(--text-secondary);
      margin-top: 2px;
    }

    .overview-row {
      padding: 12px 24px 16px;
    }

    .overview-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-secondary);
      margin: 0 0 12px;
    }

    .overview-cards {
      display: flex;
      gap: 16px;
    }

    .overview-card {
      flex: 1;
      padding: 16px;
      border-radius: 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .overview-card.generation {
      background: var(--gen-card-bg);
      border-left: 4px solid var(--gen-color);
    }

    .overview-card.consumption {
      background: var(--con-card-bg);
      border-left: 4px solid var(--con-color);
    }

    .overview-card.export {
      background: var(--export-card-bg);
      border-left: 4px solid var(--export-color);
    }

    .card-label {
      font-size: 12px;
      font-weight: 500;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .card-value {
      font-size: 20px;
      font-weight: 700;
      color: var(--text-primary);
    }
  `]
})
export class TopBarComponent implements OnInit, OnDestroy {
  @ViewChild('searchWrapper', { static: true }) searchWrapperRef!: ElementRef;

  displayName = '';
  searchQuery = '';
  searchResults: User[] = [];
  showDropdown = false;
  monthlyOverview: MonthlyOverview | null = null;
  currentMonth = '';

  private searchSubject = new Subject<string>();
  private subscriptions: Subscription[] = [];

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private energyService: EnergyService
  ) {}

  ngOnInit(): void {
    // Set current month name
    const now = new Date();
    this.currentMonth = now.toLocaleString('default', { month: 'long', year: 'numeric' });

    // Subscribe to display name changes
    this.subscriptions.push(
      this.authService.displayName$.subscribe(name => {
        this.displayName = name;
      })
    );

    // Set up debounced search
    this.subscriptions.push(
      this.searchSubject.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(query => {
          if (query.length < 1) {
            return of([]);
          }
          return this.userService.searchUsers(query);
        })
      ).subscribe(results => {
        this.searchResults = results;
      })
    );

    // Subscribe to selected user changes to update monthly overview
    this.subscriptions.push(
      this.userService.selectedUser$.subscribe(user => {
        if (user) {
          this.loadMonthlyOverview(user.id);
        }
      })
    );

    // Load initial users and select first one
    this.userService.getUsers().subscribe(users => {
      if (users.length > 0 && !this.userService.getSelectedUser()) {
        this.userService.selectUser(users[0]);
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.searchWrapperRef && !this.searchWrapperRef.nativeElement.contains(event.target)) {
      this.showDropdown = false;
    }
  }

  onSearchChange(query: string): void {
    this.showDropdown = true;
    this.searchSubject.next(query);
  }

  selectUser(user: User): void {
    this.userService.selectUser(user);
    this.searchQuery = user.name;
    this.showDropdown = false;
    this.searchResults = [];
  }

  private loadMonthlyOverview(userId: number): void {
    this.energyService.getEnergyData(userId, 'month').subscribe(response => {
      this.monthlyOverview = response.monthlyOverview;
    });
  }
}
