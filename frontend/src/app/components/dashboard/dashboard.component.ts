import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WeatherService, WeatherData } from '../../services/weather.service';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  weather: WeatherData | null = null;
  isLoading = true;
  error = '';
  
  searchCity = 'London';
  private searchSubject = new Subject<string>();
  private searchSubscription!: Subscription;

  constructor(private weatherService: WeatherService) {}

  ngOnInit(): void {
    this.loadWeather(this.searchCity);

    // Setup debounce for search input
    this.searchSubscription = this.searchSubject
      .pipe(
        debounceTime(800),
        distinctUntilChanged()
      )
      .subscribe(city => {
        if (city.trim()) {
          this.loadWeather(city);
        }
      });
  }

  ngOnDestroy(): void {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value);
  }

  loadWeather(city: string): void {
    this.isLoading = true;
    this.error = '';

    this.weatherService.getWeather(city).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.weather = res.data;
        } else {
          this.error = res.message || 'Failed to load weather data';
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Failed to connect to weather service';
        this.isLoading = false;
      }
    });
  }
}
