import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EnrollmentCapacityHttpService {
  private readonly httpClient = inject(HttpClient);

  // Ruta base oficial unificada para interactuar con la tabla/entidad career-parallels
  private readonly apiUrl = `${environment.API_URL}/career-parallels`;

  /**
   * Recupera la lista completa de configuraciones, ofertas y catálogos vinculados
   */
  findAll(): Observable<any> {
    return this.httpClient.get<any>(this.apiUrl);
  }

  /**
   * Obtiene el detalle de un registro específico de capacidad por su ID
   */
  findOne(id: string): Observable<any> {
    return this.httpClient.get<any>(`${this.apiUrl}/${id}`);
  }

  /**
   * Envía los datos mapeados para insertar o actualizar la capacidad en la base de datos
   */
  create(payload: any): Observable<any> {
    return this.httpClient.post<any>(this.apiUrl, payload);
  }

  /**
   * Actualiza parcialmente un registro existente por su ID único
   */
  update(id: string, payload: any): Observable<any> {
    return this.httpClient.patch<any>(`${this.apiUrl}/${id}`, payload);
  }

  /**
   * Elimina una configuración de capacidad/paralelo de la base de datos
   */
  remove(id: string): Observable<any> {
    return this.httpClient.delete<any>(`${this.apiUrl}/${id}`);
  }

  /**
   * Consulta la lista o conteo de estudiantes inscritos en este paralelo/capacidad
   */
  countStudents(id: string): Observable<any> {
    return this.httpClient.get<any>(`${this.apiUrl}/${id}/students`);
  }
}