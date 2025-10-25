// src/Componet/dashboard/dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { AuthServiceService, CreateItemRequest, Item, UpdateItemRequest, User } from '../../Service/auth-service.service';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxPaginationModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  items: Item[] = [];
  currentUser: User | null = null;

  // Modal states
  showAddModal = false;
  showEditModal = false;

  // Form models
  newItem: CreateItemRequest = { title: '', content: '', createdBy: '' };
  editingItem: UpdateItemRequest = { id: 0, title: '', content: '' };
  selectedItemId: number | null = null;

  // Pagination
  page: number = 1;
  itemsPerPage: number = 5;

  constructor(private authService: AuthServiceService) {}

  ngOnInit(): void {
    this.loadItems();
    this.loadCurrentUser();
  }

  loadItems(): void {
    const storedUser: User = this.authService.currentUserValue || { userId: '' };
    if (storedUser.userId) {
      this.authService.getItem(storedUser.userId).subscribe({
        next: (data: Item[]) => {
          this.items = data || [];
        },
        error: (err) => {
          console.error('Failed to load items', err);
          this.items = [];
        },
      });
    } else {
      this.items = [];
    }
  }

  loadCurrentUser(): void {
    this.authService.currentUser.subscribe((user) => {
      this.currentUser = user;
      if (user && user['_id']) {
        this.newItem.createdBy = user['_id'];
      }
    });
  }

  openAddModal(): void {
    this.newItem = {
      title: '',
      content: '',
      createdBy: this.currentUser ? this.currentUser['_id'] || '' : '',
    };
    this.showAddModal = true;
  }

  closeAddModal(): void {
    this.showAddModal = false;
    this.newItem = { title: '', content: '', createdBy: this.currentUser ? this.currentUser['_id'] || '' : '' };
  }

  openEditModal(item: Item): void {
    this.selectedItemId = item.id;
    this.editingItem = { id: item.id, title: item.title, content: item.content || '' };
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.selectedItemId = null;
    this.editingItem = { id: 0, title: '', content: '' };
  }

  createItem(): void {
    if (!this.newItem.title.trim()) {
      alert('Title is required');
      return;
    }
const storedUser: User = this.authService.currentUserValue || { userId: '' };
    const request: CreateItemRequest = {
      title: this.newItem.title,
      content: this.newItem.content || '',
      createdBy: storedUser.userId || '',
    };

    this.authService.createItem(request).subscribe({
      next: () => {
        this.loadItems();
        this.closeAddModal();
        alert('Item created successfully!');
      },
      error: (err) => {
        console.error('Failed to create item', err);
        alert('Error creating item');
      },
    });
  }

  updateItem(): void {
    if (!this.selectedItemId || !this.editingItem.title.trim()) {
      alert('Title is required');
      return;
    }

    this.authService.updateItem(this.selectedItemId, this.editingItem).subscribe({
      next: () => {
        this.loadItems();
        this.closeEditModal();
        alert('Item updated successfully!');
      },
      error: (err) => {
        console.error('Failed to update item', err);
        alert('Error updating item');
      },
    });
  }

  deleteItem(id: number): void {
    if (confirm('Are you sure you want to delete this item?')) {
      this.authService.deleteItem(id).subscribe({
        next: () => {
          this.loadItems();
          alert('Item deleted successfully!');
        },
        error: (err) => {
          console.error('Failed to delete item', err);
          alert('Error deleting item');
        },
      });
    }
  }

  formatDate(date: string | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  exportToExcel(): void {
    if (this.items.length > 0) {
      const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.items);
      const workbook: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Items');
      XLSX.writeFile(workbook, 'items.xlsx');
    } else {
      alert('No items to export');
    }
  }

  exportToPDF(): void {
    const data = document.getElementById('itemsTable');
    if (data) {
      html2canvas(data).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF();
        const imgWidth = 190;
        const pageHeight = pdf.internal.pageSize.height;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        pdf.save('items.pdf');
      });
    }
  }
}