import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { UnloadingBayAssignService } from 'src/app/services/unloading-bay-assign.service';

@Component({
  selector: 'app-unloading-bay-assign',
  templateUrl: './unloading-bay-assign.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class UnloadingBayAssignComponent implements OnInit {

  displayedColumns: string[] = [
    'srno', 'appointmentNo', 'trailerNo', 'unloadingBay'
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageSize = 10;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100];
  totalRows = 0;
  private originalData: any[] = [];

  searchForm!: FormGroup;


  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private unloadingBayAssignService: UnloadingBayAssignService

  ) { }

  ngOnInit() {
    this.initForms();
    this.loadGetAll();
    this.applyFilters();
  }

  private initForms() {
    this.searchForm = this.fb.group({
      searchQuery: [''],
    });
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private loadGetAll() {
    this.unloadingBayAssignService.getActiveRecords().subscribe({
      next: (data) => {
        this.originalData = data;
        const modifiedData = data.map((item, index) => {
          if (item.unloadingBay && item.unloadingBay.trim() !== '') {
            return item;
          }
          const bayNumber = index + 1;
          return {
            ...item,
            unloadingBay: `Bay${bayNumber}`
          };
        });

        this.dataSource.data = modifiedData;
        this.totalRows = modifiedData.length;
        this.dataSource.paginator = this.paginator;
      },
      error: (err) => console.error('Error loading bookings:', err)
    });
  }

  applyFilters() {
    this.currentPage = 0;

    let filtered = [...this.originalData];

    const query = (this.searchForm.get('searchQuery')?.value || '').toLowerCase().trim();
    const status = this.searchForm.get('statusFilter')?.value;

    if (query) {
      filtered = filtered.filter(item =>
        (item.appointmentId || '').toLowerCase().includes(query) ||
        (item.trailerNo || '').toLowerCase().includes(query)
      );
    }
    if (status) {
      filtered = filtered.filter(item => item.status === status);
    }

    const modifiedData = filtered.map((item, index) => {
      if (item.unloadingBay && item.unloadingBay.trim() !== '') {
        return item;
      }
      const bayNumber = index + 1;
      return {
        ...item,
        unloadingBay: `Bay${bayNumber}`
      };
    });

    this.dataSource.data = modifiedData;
    this.totalRows = modifiedData.length;

    setTimeout(() => {
      this.paginator.pageIndex = this.currentPage;
      this.paginator.length = this.totalRows;

      if (this.currentPage * this.pageSize >= this.totalRows && this.currentPage > 0) {
        this.currentPage = 0;
        this.paginator.pageIndex = 0;
      }
    }, 0);
  }

  clearSearch() {
    this.searchForm.reset();
    this.applyFilters();
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
  }
}
