import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

// Minimal user shape used by the auth service. Expand fields as needed.
export interface User {
  token?: string;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class AuthServiceService {

 private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor(private http: HttpClient, private router: Router) {
    const storedUser = localStorage.getItem('currentUser');
  this.currentUserSubject = new BehaviorSubject<User | null>(storedUser ? JSON.parse(storedUser) as User : null);
    this.currentUser = this.currentUserSubject.asObservable();

    window.addEventListener('storage', (event) => {
      if (event.key === 'logout-event') {
        console.log('Logout event detected in another tab'); // Debugging log
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
      }
    });
  }

  login(username: string, password: string): Observable<User> {
    return this.http.post<User>('http://localhost:5114/api/Auth/login', { username, password }).pipe(
      map((user: User) => {
        // Store user details and JWT token in local storage
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
        return user;
      })
    );
  }

  logout(): void {
    console.log('AuthService logout called'); 
    localStorage.removeItem('currentUser');
    localStorage.setItem('logout-event', Date.now().toString());

    console.log('User session cleared from localStorage'); // Debugging log
  }

  isLoggedIn(): boolean {
    const currentUser = this.currentUserValue;
    return !!currentUser && !!currentUser.token; // Check if user and token exist
  }

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }
}
