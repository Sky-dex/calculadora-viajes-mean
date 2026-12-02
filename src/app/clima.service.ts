import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClimaService {
  private readonly apiKey = 'f05fd6b9cfb94aa0a8d21658263010';
  private readonly apiUrl = 'https://api.weatherapi.com/v1/current.json';

  constructor(private http: HttpClient) {}

  getClima(ciudad: string): Observable<any> {
    const url = `${this.apiUrl}?key=${this.apiKey}&q=${ciudad}&lang=es`;
    return this.http.get<any>(url);
  }
}