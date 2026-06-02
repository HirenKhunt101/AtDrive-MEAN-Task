import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface WeatherData {
  city: string;
  temperature: number;
  feels_like: number;
  humidity: number;
  description: string;
  icon: string;
  wind_speed: number;
  pressure: number;
  isMock: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  private apiUrl = 'http://localhost:3000/api/weather';

  constructor(private http: HttpClient) {}

  /** Get weather data for a city */
  getWeather(city: string): Observable<any> {
    return this.http.get(`${this.apiUrl}?city=${encodeURIComponent(city)}`);
  }
}
