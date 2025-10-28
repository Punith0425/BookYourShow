import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminNavbarComponent } from "../admin-navbar/admin-navbar";
import { TheaterService } from '../../../service/theater';
import { Theater } from '../../../model/theater/theater-module';

@Component({
  selector: 'app-admin-theaters',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent],
  templateUrl: './admin-theaters.html',
  styleUrls: ['./admin-theaters.css']
})
export class AdminTheatersComponent implements OnInit {
  theaters: Theater[] = [];
  loading = false;
  errorMessage = '';
  search: string = '';
  editingId: number | null = null;

  newTheater: Theater = {
    name: '',
    location: '',
    city: '',
    state: '',
    pincode: '',
    totalScreens: undefined,
    distance: undefined
  };

  editTheaterData: Theater = {
    name: '',
    location: '',
    city: '',
    state: '',
    pincode: '',
    totalScreens: undefined,
    distance: undefined
  };

  // State options for dropdown
  stateOptions = [
    { value: 'Karnataka', label: 'Karnataka' },
    { value: 'Tamil Nadu', label: 'Tamil Nadu' },
    { value: 'Maharashtra', label: 'Maharashtra' },
    { value: 'Delhi', label: 'Delhi' },
    { value: 'West Bengal', label: 'West Bengal' },
    { value: 'Kerala', label: 'Kerala' },
    { value: 'Telangana', label: 'Telangana' },
    { value: 'Andhra Pradesh', label: 'Andhra Pradesh' },
    { value: 'Gujarat', label: 'Gujarat' },
    { value: 'Rajasthan', label: 'Rajasthan' }
  ];

  constructor(private theaterService: TheaterService) {}

  ngOnInit() {
    this.loadTheaters();
  }

  loadTheaters() {
    this.loading = true;
    this.errorMessage = '';
    
    console.log('🔄 Loading theaters from backend...');
    
    this.theaterService.getAllTheaters().subscribe({
      next: (theaters) => {
        console.log('✅ Theaters loaded from backend:', theaters);
        this.theaters = theaters;
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Error loading theaters from backend:', error);
        this.loading = false;
        this.errorMessage = 'Failed to load theaters. Please try again later.';
      }
    });
  }

  addTheater() {
    // Validate required fields
    if (!this.newTheater.name || !this.newTheater.location) {
      alert('⚠️ Please fill all required fields (Name and Location)!');
      return;
    }

    this.loading = true;
    
    console.log('🔄 Creating theater:', this.newTheater);
    
    this.theaterService.createTheater(this.newTheater).subscribe({
      next: (createdTheater) => {
        console.log('✅ Theater created successfully:', createdTheater);
        this.theaters.push(createdTheater);
        this.resetNewTheaterForm();
        this.loading = false;
        alert('✅ Theater added successfully!');
      },
      error: (error) => {
        console.error('❌ Error creating theater:', error);
        this.loading = false;
        alert('❌ Failed to add theater. Please try again.');
      }
    });
  }

  deleteTheater(id: number) {
    if (confirm('Are you sure you want to delete this theater?')) {
      this.loading = true;
      
      this.theaterService.deleteTheater(id).subscribe({
        next: () => {
          console.log('✅ Theater deleted successfully');
          this.theaters = this.theaters.filter(t => t.id !== id);
          this.loading = false;
          alert('✅ Theater deleted successfully!');
        },
        error: (error) => {
          console.error('❌ Error deleting theater:', error);
          this.loading = false;
          alert('❌ Failed to delete theater. Please try again.');
        }
      });
    }
  }

  startEdit(theater: Theater) {
    this.editingId = theater.id!;
    this.editTheaterData = { ...theater };
  }

  saveEdit() {
    if (!this.editTheaterData.name || !this.editTheaterData.location) {
      alert('⚠️ Please fill all required fields before saving!');
      return;
    }

    this.loading = true;
    
    console.log('🔄 Updating theater:', this.editTheaterData);
    
    this.theaterService.updateTheater(this.editingId!, this.editTheaterData).subscribe({
      next: (updatedTheater) => {
        console.log('✅ Theater updated successfully:', updatedTheater);
        const index = this.theaters.findIndex(t => t.id === this.editingId);
        if (index > -1) {
          this.theaters[index] = updatedTheater;
        }
        this.cancelEdit();
        this.loading = false;
        alert('✅ Theater updated successfully!');
      },
      error: (error) => {
        console.error('❌ Error updating theater:', error);
        this.loading = false;
        alert('❌ Failed to update theater. Please try again.');
      }
    });
  }

  cancelEdit() {
    this.editingId = null;
    this.editTheaterData = {
      name: '',
      location: '',
      city: '',
      state: '',
      pincode: '',
      totalScreens: undefined,
      distance: undefined
    };
  }

  resetNewTheaterForm() {
    this.newTheater = {
      name: '',
      location: '',
      city: '',
      state: '',
      pincode: '',
      totalScreens: undefined,
      distance: undefined
    };
  }

  fillSampleData() {
    this.newTheater = {
      name: 'PVR Cinemas',
      location: 'Phoenix Mall, Whitefield',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560066',
      totalScreens: 8,
      distance: 5.2
    };
  }
}
