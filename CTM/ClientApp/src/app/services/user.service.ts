import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from './auth';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'https://localhost:7008/api/users';

  constructor(private http: HttpClient) {}

  getEmployees(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/employees`);
  }

  getClients(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/clients`);
  }

  createEmployee(employee: any): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/employees`, employee);
  }

  updateProfile(userId: number, profile: any): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${userId}`, profile);
  }

  uploadAvatar(userId: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${this.apiUrl}/${userId}/avatar`, formData);
  }
}
