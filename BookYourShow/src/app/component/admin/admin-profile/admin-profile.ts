import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminNavbarComponent } from '../admin-navbar/admin-navbar';

@Component({
  selector: 'app-admin-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent],
  templateUrl: './admin-profile.html',
  styleUrls: ['./admin-profile.css']
})
export class AdminProfileComponent {
  admin = {
    name: 'Admin User',
    email: 'admin@example.com',
    phone: '+91 98765 43210'
  };

  edit = { ...this.admin };
  isEditing = false;

  startEdit() {
    this.edit = { ...this.admin };
    this.isEditing = true;
  }

  save() {
    if (!this.edit.name || !this.edit.email) {
      alert('Please fill required fields');
      return;
    }
    this.admin = { ...this.edit };
    this.isEditing = false;
  }

  cancel() {
    this.isEditing = false;
  }
}







