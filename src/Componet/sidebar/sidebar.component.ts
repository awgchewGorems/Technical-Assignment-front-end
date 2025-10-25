import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthServiceService, User } from '../../Service/auth-service.service';
import { filter } from 'rxjs/operators';

interface MenuItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent  implements  OnInit{
  isCollapsed = false;
  currentRoute = '';
    user: User = { username: '', role: { rolename: '' } } as any;
ngOnInit(): void {
  const storedUser = this.authService.currentUserValue;
    if (storedUser) {
      this.user = storedUser;
    }
}
  menuItems: MenuItem[] = [
    { path: "/main/dashboard", label: "Dashboard", icon: "📊" },
  
    { path: "/main/users", label: "Users", icon: "👤" },
    
  ];

 

  constructor(private router: Router, private authService: AuthServiceService) {
    // Track current route for active link highlighting
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.url;
      });
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }

  handleLogoClick() {
    this.router.navigate(['/main/profile']);
  }

  logout() {
    // Use the auth service logout which clears state and navigates to login
    console.log('Logging out...');
    this.authService.logout();
  }

  isActiveRoute(route: string): boolean {
    return this.currentRoute === route;
  }
}