import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Auth } from '@angular/fire/auth';

export interface Viaje {
  _id?: string; // Identificador que devuelve MongoDB Atlas
  id?: string | number;
  user_id?: string;
  destino: string;
  fecha: string;
  dias: number | null;
  transporte: number | null;
  hospedaje: number | null;
  alimentacion: number | null;
  extras: number | null;
  costoVariable?: number;
  costoFijo?: number;
  costoTotal?: number;
  costoPorDia?: number;
}

@Injectable({ providedIn: 'root' })
export class ViajesService {
  private readonly BASE_URL = 'https://calculadora-viajes-backend.vercel.app/api/viajes';
  private readonly headers = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private http: HttpClient, private auth: Auth) {}

  private getUserId(): string {
    return this.auth.currentUser?.uid || '';
  }

  getAll(): Observable<Viaje[]> {
    const uid = this.getUserId();
    if (!uid) return of([]);

    const params = new HttpParams().set('uid', uid);
    return this.http.get<Viaje[]>(this.BASE_URL, { params });
  }

  create(viaje: Viaje): Observable<any> {
    const viajeConUser = { ...viaje, user_id: this.getUserId() };
    return this.http.post(this.BASE_URL, viajeConUser, { headers: this.headers });
  }

  update(viaje: Viaje): Observable<any> {
    const id = viaje._id || viaje.id;
    const viajeConUser = { ...viaje, user_id: this.getUserId() };
    return this.http.put(`${this.BASE_URL}/${id}`, viajeConUser, { headers: this.headers });
  }

  delete(id: string | number): Observable<any> {
    const uid = this.getUserId();
    return this.http.request('delete', `${this.BASE_URL}/${id}`, {
      headers: this.headers,
      body: { user_id: uid }
    });
  }
}