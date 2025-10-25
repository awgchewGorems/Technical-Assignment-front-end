import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthServiceService } from '../../Service/auth-service.service';

interface User {
  _id: string;
  FName: string;
  MName: string;
  LName: string;
  Email: string;
  Address: string;
  UserName: string;
  // normalized id field from backend
  RoleId?: string;
  UserId:any;
}

interface Role {
  _id: string;
  RoleName: string;
  Description: string;
  IsActive: boolean;
  CreatedAt: string;
}

interface UserRole {
  _id: string;
  FName: string;
  LName: string;
  Email: string;
  RoleName: string;
  Description: string;
  IsActive: boolean;
}

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css']
})
export class UserComponent implements OnInit {
  activeTab: 'users' | 'roles' | 'userroles' = 'users';
  users: User[] = [];
  roles: Role[] = [];
  userRoles: UserRole[] = [];
  selectedUser: User | null = null;
  showUserPopup = false;
  showEditUserPopup = false;
  showRoleForm = false;
  showUserRoleForm = false;
  loading = false;
  userDetails: any = null;

  // Form states
  roleForm = {
    rolename: '',
    description: ''
  };

  userRoleForm = {
    userId: '',
    roleId: ''
  };

 editUserForm: {
  FName: string;
  MName: string;
  LName: string;
  Email: string;
  Address: string;
  UserName: string;
  RoleId: string;
  UserId: string;  // <-- add this
} = {
  FName: '',
  MName: '',
  LName: '',
  Email: '',
  Address: '',
  UserName: '',
  RoleId: '',
  UserId: ''       // <-- initialize it
};


  constructor(private router: Router, private authservice: AuthServiceService) {}

  ngOnInit() {
    this.fetchUsers();
    this.fetchRoles();
    this.fetchUserRoles();
  }

  async fetchUsers() {
    try {
      this.authservice.fetchuser().subscribe((data: any) => {
        this.users = data;
        debugger
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      alert('Error fetching users');
    }
  }

  async fetchRoles() {
    try {
      this.authservice.fetchRoles().subscribe((data: any) => {
        this.roles = data;
      });
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  }

  async fetchUserRoles() {
    try {
      this.authservice.fetchUserRoles().subscribe((data: any) => {
        this.userRoles = data;
      });
    } catch (error) {
      console.error('Error fetching user roles:', error);
    }
  }

  // User handlers
  async handleUserClick(user: User) {
    this.selectedUser = user;
    this.userDetails = user;
    this.showUserPopup = true;
  }

  openEditUserPopup(user: User) {
  this.selectedUser = user;
  this.editUserForm = {
    FName: user.FName,
    MName: user.MName || '',
    LName: user.LName,
    Email: user.Email,
    Address: user.Address || '',
    UserName: user.UserName,
    RoleId: user.RoleId || '',
    UserId: user.UserId || ''  // <-- make sure this exists in your User object
  };
  this.showEditUserPopup = true;
}


  closeEditUserPopup() {
    this.showEditUserPopup = false;
    this.selectedUser = null;
    this.editUserForm = {
      FName: '',
      MName: '',
      LName: '',
      Email: '',
      Address: '',
      UserName: '',
      RoleId: '',
      UserId: ''
    };
  }

  handleEditMyProfile() {
    this.router.navigate(['/main/profile']);
  }

  async handleUserUpdate(event: Event) {
    event.preventDefault();
    this.loading = true;
    
    try {
      const updateData = {
  FName: this.editUserForm.FName,
  MName: this.editUserForm.MName,
  LName: this.editUserForm.LName,
  Email: this.editUserForm.Email,
  Address: this.editUserForm.Address,
  UserName: this.editUserForm.UserName,
  UserId: this.editUserForm.UserId  // <-- pass UserId
};


      // Update user basic info
      this.authservice.updateUser(updateData).subscribe(
        (response: any) => {
          // If role is selected, assign role to user
          if (this.editUserForm.RoleId) {
            this.assignRoleToUser(this.selectedUser!._id, this.editUserForm.RoleId);
          } else {
            this.fetchUsers();
            this.closeEditUserPopup();
            alert('User updated successfully!');
          }
        },
        (error: any) => {
          alert('Error updating user');
        }
      );
    } catch (error) {
      alert('Error updating user');
    } finally {
      this.loading = false;
    }
  }

  async assignRoleToUser(userId: string, roleId: string) {
    try {
      const userRoleData = {
        userId: userId,
        roleId: roleId
      };
      
      this.authservice.assignUserRole(userRoleData).subscribe(
        (response: any) => {
          this.fetchUsers();
          this.fetchUserRoles();
          this.closeEditUserPopup();
          alert('User updated and role assigned successfully!');
        },
        (error: any) => {
          alert('User updated but failed to assign role');
        }
      );
    } catch (error) {
      alert('User updated but failed to assign role');
    }
  }

  async handleDeleteUser(userId: string) {

    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        this.authservice.deleteUser(userId).subscribe(
          (response: any) => {
            this.fetchUsers();
            alert('User deleted successfully!');
          },
          (error: any) => {
            alert('Error deleting user');
          }
        );
      } catch (error) {
        alert('Error deleting user');
      }
    }
  }

  // Role handlers
  async handleRoleSubmit(event: Event) {
    event.preventDefault();
    this.loading = true;
    try {
      const roleData = {
        RoleName: this.roleForm.rolename,
        Description: this.roleForm.description
      };
      
      this.authservice.createRole(roleData).subscribe(
        (response: any) => {
          this.roleForm = { rolename: '', description: '' };
          this.showRoleForm = false;
          this.fetchRoles();
          alert('Role created successfully!');
        },
        (error: any) => {
          alert('Error creating role');
        }
      );
    } catch (error) {
      alert('Error creating role');
    } finally {
      this.loading = false;
    }
  }

  async handleRoleUpdate(roleId: string, updatedData: any) {
    try {
      this.authservice.updateRole(roleId, updatedData).subscribe(
        (response: any) => {
          this.fetchRoles();
          alert('Role updated successfully!');
        },
        (error: any) => {
          alert('Error updating role');
        }
      );
    } catch (error) {
      alert('Error updating role');
    }
  }

  async handleRoleDelete(roleId: string) {
    if (confirm('Are you sure you want to delete this role?')) {
      try {
        this.authservice.deleteRole(roleId).subscribe(
          (response: any) => {
            this.fetchRoles();
            alert('Role deleted successfully!');
          },
          (error: any) => {
            alert('Error deleting role');
          }
        );
      } catch (error) {
        alert('Error deleting role');
      }
    }
  }

  // User Role handlers
  async handleUserRoleSubmit(event: Event) {
    event.preventDefault();
    this.loading = true;
    try {
      this.authservice.assignUserRole(this.userRoleForm).subscribe(
        (response: any) => {
          this.userRoleForm = { userId: '', roleId: '' };
          this.showUserRoleForm = false;
          this.fetchUserRoles();
          alert('Role assigned to user successfully!');
        },
        (error: any) => {
          alert('Error assigning role');
        }
      );
    } catch (error) {
      alert('Error assigning role');
    } finally {
      this.loading = false;
    }
  }

  async handleUserRoleDelete(userRoleId: string) {
    debugger
    if (confirm('Are you sure you want to remove this role from user?')) {
      try {
        this.authservice.removeUserRole(userRoleId).subscribe(
          (response: any) => {
            this.fetchUserRoles();
            alert('Role removed from user successfully!');
          },
          (error: any) => {
            alert('Error removing role');
          }
        );
      } catch (error) {
        alert('Error removing role');
      }
    }
  }

  // Helper methods
  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  getActiveRoles(): Role[] {
    return this.roles.filter(role => role.IsActive);
  }
}