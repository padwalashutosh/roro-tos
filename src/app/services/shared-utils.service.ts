// shared-utils.service.ts
import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class SharedUtilsService {

  constructor() { }

  private getNestedValue(obj: any, path: string): any {
    if (!obj || !path) return '';
    return path.split('.').reduce((current, key) => {
      return current ? current[key] : '';
    }, obj);
  }

  async openSearchableTableDropdown(options: {
    title: string;
    data: any[];
    displayFields: string[];
    columnHeaders?: { [key: string]: string };
    valueField?: string;
    width?: number;
    allowOutsideClick?: boolean;
    showAddButton?: boolean;
    addButtonText?: string;
    onAddClick?: () => void | Promise<void>;
  }) {
    const valueField = options.valueField || 'id';
    const showAddButton = options.showAddButton ?? false;
    // Use custom text or fallback to "New"
    const addText = (options.addButtonText || 'New').trim();
    // Make first letter lowercase for natural sentence flow
    const addTextLower = addText.charAt(0).toLowerCase() + addText.slice(1);

    // Only show columns that have some data
    const visibleColumns = options.displayFields.filter(field =>
      options.data.some(item => this.getNestedValue(item, field) !== undefined &&
        this.getNestedValue(item, field) !== null)
    );

    const html = `
      <style>
        .swal2-header { padding-bottom: 0; }
        .search-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          gap: 12px;
        }
        .search-input-wrapper {
          flex: 1;
        }
        .search-table-container {
          width: 100%;
        }
        .search-input {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
        }
        .data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }
        .data-table thead th {
          background-color: #36a8cd;
          color: white;
          padding: 10px;
          text-align: center;
          top: 0;
          border-right: 1px solid #eee;
        }
        .data-table tbody tr {
          border-bottom: 1px solid #eee;
          cursor: pointer;
        }
        .data-table tbody tr:hover {
          background-color: #f5f5f5;
        }
        .data-table td {
          padding: 10px;
          border-right: 1px solid #eee;
        }
        .table-container {
          max-height: 380px;
          overflow-y: auto;
          border: 1px solid #ddd;
          border-radius: 4px;
        }
        .search-note {
          color: #666;
          font-size: 12px;
          margin: 8px 0 8px;
        }
        .add-help-container {
          text-align: center;
          margin: 12px 0 20px;
          font-size: 13px;
          color: #555;
        }
        .add-help-link {
          color: #36a8cd;
          text-decoration: underline;
          cursor: pointer;
          font-weight: 500;
        }
        .add-help-link:hover {
          color: #2e8fb8;
        }
      </style>

      <div class="search-table-container">
        <div class="search-header">
          <div class="search-input-wrapper">
            <input type="text" id="searchInput" class="search-input" placeholder="Search..." 
                   aria-label="Search ${options.title}" autocomplete="off">
          </div>
        </div>

        <div class="search-note">
          Type to search across all visible columns. Click any row to select.
        </div>

        ${showAddButton ? `
          <div class="add-help-container">
            Not finding what you need? 
            <span id="addNewHelpLink" class="add-help-link">
              Click here to Add New ${addTextLower}
            </span>
          </div>
        ` : ''}

        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                ${visibleColumns.map(col =>
      `<th>${options.columnHeaders?.[col] || col}</th>`
    ).join('')}
              </tr>
            </thead>
            <tbody>
              ${options.data.map(item => {
      const rowData = visibleColumns.map(col => this.getNestedValue(item, col));
      const displayText = rowData.filter(Boolean).join(' ');

      return `
                  <tr class="data-row" data-value="${item[valueField] ?? ''}" tabindex="0"
                      aria-label="${displayText}">
                    ${visibleColumns.map(col =>
        `<td>${this.getNestedValue(item, col) || ''}</td>`
      ).join('')}
                  </tr>
                `;
    }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    return new Promise<any>((resolve) => {
      Swal.fire({
        title: options.title,
        html: html,
        width: options.width || 720,
        showCancelButton: true,
        showConfirmButton: false,
        showCloseButton: true,
        allowOutsideClick: options.allowOutsideClick ?? true,
        focusConfirm: false,
        didOpen: () => {
          const searchInput = document.getElementById('searchInput') as HTMLInputElement;
          const rows = document.querySelectorAll('.data-row');
          let selectedRow: HTMLElement | null = null;

          // Search functionality
          searchInput.addEventListener('input', (e) => {
            const term = (e.target as HTMLInputElement).value.toLowerCase().trim();

            rows.forEach(row => {
              const text = Array.from(row.querySelectorAll('td'))
                .map(td => td.textContent?.toLowerCase() || '')
                .join(' ');
              (row as HTMLElement).style.display = text.includes(term) ? '' : 'none';
            });
          });

          // "Click here to add ..." link handler
          if (showAddButton) {
            const addHelpLink = document.getElementById('addNewHelpLink');
            if (addHelpLink) {
              addHelpLink.addEventListener('click', async () => {
                try {
                  if (options.onAddClick) await options.onAddClick();
                } catch (e) {
                  console.error('Add new link error:', e);
                }
              });
            }
          }

          setTimeout(() => searchInput.focus(), 100);

          // Row selection
          rows.forEach(row => {
            const selectRow = () => {
              if (selectedRow) selectedRow.classList.remove('selected');
              row.classList.add('selected');
              selectedRow = row as HTMLElement;

              const value = row.getAttribute('data-value');
              const selectedItem = options.data.find(
                x => String(x[valueField]) === value
              );

              setTimeout(() => {
                Swal.close();
                resolve(selectedItem || null);
              }, 180);
            };

            row.addEventListener('click', selectRow);
            row.addEventListener('keydown', (e: KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectRow();
              }
            });
          });
        }
      }).then((result) => {
        if (result.dismiss) {
          resolve(null);
        }
      });
    });
  }
}