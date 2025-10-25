import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthServiceService, User } from '../../Service/auth-service.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  constructor(private service: AuthServiceService) {}

  user: User = { username: '', role: { rolename: '' } } as any;

  ngOnInit(): void {
    // Use the synchronous getter if available, and subscribe to changes.
    const storedUser = this.service.currentUserValue;
    debugger
    if (storedUser) {
      this.user = storedUser;
    }

    // Keep navbar in sync with auth state
    this.service.currentUser.subscribe(u => {
      if (u) this.user = u;
      else this.user = { username: '', role: { rolename: '' } } as any;
    });
  }

  // If you have an actual auth service, inject it like this:
  // constructor(private authService: AuthService) {}
  
  // And get user from the service:
  // user = this.authService.user;
}