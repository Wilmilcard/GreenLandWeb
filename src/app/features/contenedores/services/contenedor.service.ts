import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Contenedor, ContenedorRequest } from '../models/contenedor.model';

@Injectable({ providedIn: 'root' })
export class ContenedorService {
  private readonly resourceUrl = `${environment.apiUrl}/Contenedores`;

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<Contenedor[]> {
    return this.http.get<Contenedor[]>(this.resourceUrl);
  }

  getById(id: number): Observable<Contenedor> {
    return this.http.get<Contenedor>(`${this.resourceUrl}/${id}`);
  }

  create(request: ContenedorRequest): Observable<Contenedor> {
    return this.http.post<Contenedor>(this.resourceUrl, request);
  }

  update(id: number, request: ContenedorRequest): Observable<void> {
    return this.http.put<void>(`${this.resourceUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.resourceUrl}/${id}`);
  }
}
