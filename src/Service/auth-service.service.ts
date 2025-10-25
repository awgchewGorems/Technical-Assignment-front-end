import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../environments/environment.prod';
export interface Item {
  id: number;
  title: string;
  content: string;
  createdBy?: string;
  createdDate?: Date;
  creatorName?: string;
}

export interface CreateItemRequest {
  title: string;
  content: string;
  createdBy: any;
}

export interface UpdateItemRequest {
  title: string;
  content: string;
  id:any;
}
// Minimal user shape used by the auth service. Expand fields as needed.
export interface User {
  token?: string;
  userId?: any;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class AuthServiceService {
  private apiUrl=environment.apiUrl
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    let storedUser: string | null = null;

    if (isPlatformBrowser(this.platformId)) {
      storedUser = localStorage.getItem('currentUser');

      window.addEventListener('storage', (event) => {
        if (event.key === 'logout-event') {
          console.log('Logout event detected in another tab');
          this.currentUserSubject.next(null);
          this.router.navigate(['/login']);
        }
      });
    }

    this.currentUserSubject = new BehaviorSubject<User | null>(
      storedUser ? JSON.parse(storedUser) as User : null
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }

  login(username: string, password: string): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}Auth/login`, { username, password }).pipe(
      map((user: User) => {
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem('currentUser', JSON.stringify(user));
        }
        this.currentUserSubject.next(user);
        return user;
      })
    );
  }

  register(userData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}users/register`, userData);
  }
  logout(): void {
    console.log('AuthService logout called');
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('currentUser');
      localStorage.setItem('logout-event', Date.now().toString());
      console.log('User session cleared from localStorage');
    }
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    const currentUser = this.currentUserValue;
    return !!currentUser && !!currentUser.token;
  }

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }
    getItems(): Observable<Item[]> {
      debugger
      return this.http.get<Item[]>(`${this.apiUrl}items`);
  }

 getItem(userId: string): Observable<Item[]> {
  return this.http.get<Item[]>(`${this.apiUrl}items/${userId}`);
}

  createItem(item: CreateItemRequest): Observable<Item> {
      return this.http.post<Item>(`${this.apiUrl}items`, item);
  }

  updateItem(id: number, item: UpdateItemRequest): Observable<void> {
      return this.http.put<void>(`${this.apiUrl}items/${id}`, item);
  }

  deleteItem(id: number): Observable<void> {
      return this.http.delete<void>(`${this.apiUrl}items/${id}`);
  }

  fetchuser(){
    return this.http.get(`${this.apiUrl}users`);
  }
  fetchRoles(){
    return this.http.get(`${this.apiUrl}users/roles`);
  }
  updateUser(data:any){
    // NOTE: backend endpoint for updating a user should be adjusted if different; this posts to users/roles for role updates
    return this.http.put(`${this.apiUrl}Users/update`,data);
  }
  fetchUserRoles(){
    return this.http.get(`${this.apiUrl}users/roles`);
  }

  // User management endpoints
  deleteUser(userId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}users/delete/${userId}`);
  }

  // Role management / assignment
  createRole(roleData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}Role`, roleData);
  }

  updateRole(roleId: string, updatedData: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}users/roles/${roleId}`, updatedData);
  }

  deleteRole(roleId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}Role/${roleId}`);
  }

  assignUserRole(payload: { userId: string; roleId: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}UserRole`, payload);
  }

  removeUserRole(userRoleId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}users/roles/${userRoleId}`);
  }
}
