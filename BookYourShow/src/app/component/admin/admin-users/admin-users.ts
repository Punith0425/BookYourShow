import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminNavbarComponent } from "../admin-navbar/admin-navbar";
import { UserService } from '../../../service/user';
import { User } from '../../../model/user/user-module';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent],
  templateUrl: './admin-users.html',
  styleUrls: ['./admin-users.css']
})
export class AdminUsersComponent implements OnInit {
  users: User[] = [];
  loading = false;
  errorMessage = '';
  searchTerm: string = '';
  editingId: number | null = null;
  
  // Add User functionality
  showAddForm: boolean = false;
  newUser: User = {
    name: '',
    email: '',
    phone: '',
    password: '',
    username: '',
    avatar: '',
    role: 'USER'
  };

  editUserData: User = {
    name: '',
    email: '',
    phone: '',
    password: '',
    username: '',
    avatar: '',
    role: 'USER'
  };

  // Statistics
  totalUsers = 0;
  adminUsers = 0;
  regularUsers = 0;
  recentUsers = 0;

  // Pagination
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;

  constructor(private userService: UserService) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.errorMessage = '';
    
    console.log('🔄 Loading users from backend...');
    
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        console.log('✅ Users loaded from backend:', users);
        this.users = users;
        this.calculateStatistics();
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Error loading users from backend:', error);
        this.loading = false;
        this.errorMessage = 'Failed to load users. Please try again later.';
      }
    });
  }

  calculateStatistics() {
    this.totalUsers = this.users.length;
    this.adminUsers = this.users.filter(user => user.role === 'ADMIN').length;
    this.regularUsers = this.users.filter(user => user.role === 'USER').length;
    
    // Calculate recent users (registered in last 7 days - mock calculation)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    this.recentUsers = this.users.filter(user => {
      // Mock recent users - in real app, you'd check registration date
      return Math.random() > 0.7; // 30% chance of being "recent"
    }).length;
  }

  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.loading = true;
      
      console.log('🔄 Deleting user with ID:', id);
      
      this.userService.deleteUser(id).subscribe({
        next: (response) => {
          console.log('✅ User deleted successfully:', response);
          this.users = this.users.filter(u => u.id !== id);
          this.calculateStatistics();
          this.loading = false;
          alert('✅ User deleted successfully!');
        },
        error: (error) => {
          console.error('❌ Error deleting user:', error);
          console.error('❌ Error details:', {
            status: error.status,
            statusText: error.statusText,
            message: error.message,
            error: error.error
          });
          this.loading = false;
          
          // More specific error messages
          if (error.status === 404) {
            alert('❌ User not found. It may have already been deleted.');
          } else if (error.status === 500) {
            alert('❌ Server error. The user may have associated data that prevents deletion.');
          } else if (error.status === 0) {
            alert('❌ Cannot connect to server. Please check if the backend is running.');
          } else {
            alert(`❌ Failed to delete user. Error: ${error.status} - ${error.message || 'Unknown error'}`);
          }
        }
      });
    }
  }

  startEdit(user: User) {
    this.editingId = user.id!;
    this.editUserData = { ...user };
  }

  saveEdit() {
    if (!this.editUserData.name || !this.editUserData.email || !this.editUserData.phone) {
      alert('⚠️ Please fill all required fields!');
      return;
    }

    this.loading = true;
    
    console.log('🔄 Updating user:', this.editUserData);
    
    this.userService.updateUser(this.editingId!, this.editUserData).subscribe({
      next: (updatedUser) => {
        console.log('✅ User updated successfully:', updatedUser);
        const index = this.users.findIndex(u => u.id === this.editingId);
        if (index > -1) {
          this.users[index] = updatedUser;
        }
        this.cancelEdit();
        this.calculateStatistics();
        this.loading = false;
        alert('✅ User updated successfully!');
      },
      error: (error) => {
        console.error('❌ Error updating user:', error);
        this.loading = false;
        alert('❌ Failed to update user. Please try again.');
      }
    });
  }

  cancelEdit() {
    this.editingId = null;
    this.editUserData = {
      name: '',
      email: '',
      phone: '',
      password: '',
      username: '',
      avatar: '',
      role: 'USER'
    };
  }

  // Add User methods
  showAddUserForm() {
    this.showAddForm = true;
    this.newUser = {
      name: '',
      email: '',
      phone: '',
      password: '',
      username: '',
      avatar: '',
      role: 'USER'
    };
  }

  addUser() {
    if (!this.newUser.name || !this.newUser.email || !this.newUser.phone || !this.newUser.password) {
      alert('⚠️ Please fill all required fields!');
      return;
    }

    this.loading = true;
    
    console.log('🔄 Creating user:', this.newUser);
    
    this.userService.createUser(this.newUser).subscribe({
      next: (createdUser) => {
        console.log('✅ User created successfully:', createdUser);
        this.users.push(createdUser);
        this.calculateStatistics();
        this.cancelAddUser();
        this.loading = false;
        alert('✅ User added successfully!');
      },
      error: (error) => {
        console.error('❌ Error creating user:', error);
        this.loading = false;
        alert('❌ Failed to add user. Please try again.');
      }
    });
  }

  cancelAddUser() {
    this.showAddForm = false;
    this.newUser = {
      name: '',
      email: '',
      phone: '',
      password: '',
      username: '',
      avatar: '',
      role: 'USER'
    };
  }

  // Search functionality
  onSearchChange() {
    // Trigger change detection for filteredUsers getter
  }

  clearSearch() {
    this.searchTerm = '';
  }

  // Role management
  toggleUserRole(user: User) {
    const newRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    const updatedUser = { ...user, role: newRole };
    
    this.userService.updateUser(user.id!, updatedUser).subscribe({
      next: (result) => {
        user.role = newRole;
        this.calculateStatistics();
        alert(`✅ User role changed to ${newRole}`);
      },
      error: (error) => {
        console.error('❌ Error updating user role:', error);
        alert('❌ Failed to update user role. Please try again.');
      }
    });
  }

  get filteredUsers() {
    const term = (this.searchTerm || '').trim().toLowerCase();
    if (!term) return this.users;
    return this.users.filter(u =>
      (u.name && u.name.toLowerCase().includes(term)) ||
      (u.email && u.email.toLowerCase().includes(term)) ||
      (u.phone && u.phone.toLowerCase().includes(term)) ||
      (u.username && u.username.toLowerCase().includes(term))
    );
  }
}
