import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserNavbarComponent } from '../user-navbar/user-navbar';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, UserNavbarComponent],
  templateUrl: './userprofile.html',
  styleUrls: ['./userprofile.css']
})
export class UserProfileComponent implements OnInit {
  isEditMode: boolean = false;
  loading = false;
  errorMessage = '';
  
  user = {
    id: 1,
    name: '',
    email: '',
    phone: '',
    password: '',
    avatar: ''
  };

  editableUser = { ...this.user };

  constructor() {}

  ngOnInit() {
    this.loadCurrentUser();
  }

  loadCurrentUser() {
    // Load user from localStorage (set during login)
    if (typeof window !== 'undefined' && window.localStorage) {
      const currentUserStr = localStorage.getItem('currentUser');
      if (currentUserStr) {
        this.user = JSON.parse(currentUserStr);
        this.editableUser = { ...this.user };
      }
    }
  }

  toggleEdit() {
    this.isEditMode = !this.isEditMode;
    if (!this.isEditMode) {
      this.editableUser = { ...this.user };
    }
  }

  saveProfile() {
    if (!this.editableUser.name || !this.editableUser.email || !this.editableUser.phone) {
      alert('Please fill all required fields!');
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    // Simulate profile update for now
    setTimeout(() => {
      this.loading = false;
      this.user = { ...this.editableUser };
      this.editableUser = { ...this.user };
      this.isEditMode = false;
      
      // Update localStorage
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('currentUser', JSON.stringify(this.user));
      }
      alert('✅ Profile updated successfully!');
    }, 1000);
  }
}
