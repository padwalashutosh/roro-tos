import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class ShareMultipleUtilsService {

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
    multiple?: boolean;
    preSelectedValues?: (string | number)[];
  }): Promise<any | any[]> {

    const valueField = options.valueField || 'id';
    const isMultiSelect = options.multiple === true;
    const showAddButton = options.showAddButton ?? false;
    const addText = (options.addButtonText || 'New').trim();
    const addTextLower = addText.charAt(0).toLowerCase() + addText.slice(1);
    
    // Store initial pre-selected values to revert if cancelled
    const initialPreSelected = options.preSelectedValues ? [...options.preSelectedValues] : [];

    const visibleColumns = options.displayFields.filter(field =>
      options.data.some(item => this.getNestedValue(item, field) != null)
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
        .search-input-wrapper { flex: 1; }
        .search-input {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
        }
        .table-container {
          max-height: 380px;
          overflow-y: auto;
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
          text-align: left;
          position: sticky;
          top: 0;
          z-index: 1;
          border-right: 1px solid #eee;
        }
        .data-table tbody tr {
          border-bottom: 1px solid #eee;
          cursor: ${isMultiSelect ? 'default' : 'pointer'};
        }
        .data-table tbody tr:hover {
          background-color: ${isMultiSelect ? '#f9f9f9' : '#f5f5f5'};
        }
        .data-table td {
          padding: 10px;
          border-right: 1px solid #eee;
          vertical-align: middle;
        }
        .checkbox-col {
          width: 40px;
          text-align: center;
        }
        .search-note {
          color: #666;
          font-size: 12px;
          margin: 8px 0 12px;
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
        .selection-count {
          margin-bottom: 10px;
          font-size: 13px;
          color: #555;
          font-weight: 500;
        }
      </style>

      <div class="search-table-container">
        <div class="search-header">
          <div class="search-input-wrapper">
            <input type="text" id="searchInput" class="search-input" placeholder="Search..." autocomplete="off">
          </div>
        </div>

        <div class="search-note">
          ${isMultiSelect
        ? 'Select one or more rows using checkboxes. Click Confirm when done.'
        : 'Type to search across all columns. Click row to select.'}
        </div>

        ${isMultiSelect ? `
          <div class="selection-count" id="selectionCount">
            ${options.preSelectedValues?.length || 0} item(s) selected
          </div>
        ` : ''}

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
                ${isMultiSelect ? '<th class="checkbox-col"></th>' : ''}
                ${visibleColumns.map(col => `<th>${options.columnHeaders?.[col] || col}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${options.data.map(item => {
          const rowData = visibleColumns.map(col => this.getNestedValue(item, col));
          const displayText = rowData.filter(Boolean).join(' ');
          const rowValue = String(item[valueField] ?? '');
          const isChecked = options.preSelectedValues?.includes(item[valueField]) ? 'checked' : '';

          return `
                  <tr class="data-row" data-value="${rowValue}" tabindex="0" aria-label="${displayText}">
                    ${isMultiSelect ? `
                      <td class="checkbox-col">
                        <input type="checkbox" class="row-checkbox" value="${rowValue}" ${isChecked}>
                      </td>
                    ` : ''}
                    ${visibleColumns.map(col => `
                      <td>${this.getNestedValue(item, col) || ''}</td>
                    `).join('')}
                  </tr>
                `;
        }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    return new Promise<any | any[]>((resolve) => {
      Swal.fire({
        title: options.title,
        html: html,
        width: options.width || (isMultiSelect ? 950 : 720),
        showCancelButton: true,
        showConfirmButton: isMultiSelect,
        confirmButtonText: isMultiSelect ? 'Confirm Selection' : 'OK',
        cancelButtonText: 'Cancel',
        showCloseButton: true,
        allowOutsideClick: options.allowOutsideClick ?? !isMultiSelect,
        focusConfirm: false,
        didOpen: () => {
          const searchInput = document.getElementById('searchInput') as HTMLInputElement;
          const rows = document.querySelectorAll('.data-row');
          const checkboxes = document.querySelectorAll('.row-checkbox') as NodeListOf<HTMLInputElement>;
          const selectionCount = document.getElementById('selectionCount');

          // Update selection count
          const updateSelectionCount = () => {
            if (selectionCount) {
              const checkedCount = document.querySelectorAll('.row-checkbox:checked').length;
              selectionCount.textContent = `${checkedCount} item(s) selected`;
            }
          };

          // Add change event to individual checkboxes
          if (isMultiSelect) {
            checkboxes.forEach(cb => {
              cb.addEventListener('change', () => {
                updateSelectionCount();
              });
            });
          }

          // Pre-select previously selected values
          if (options.preSelectedValues && isMultiSelect) {
            const preSet = new Set(options.preSelectedValues.map(v => String(v)));
            checkboxes.forEach(cb => {
              if (preSet.has(cb.value)) {
                cb.checked = true;
              }
            });
            updateSelectionCount();
          }

          // Search functionality
          searchInput.addEventListener('input', (e) => {
            const term = (e.target as HTMLInputElement).value.toLowerCase().trim();
            rows.forEach(row => {
              const text = Array.from(row.querySelectorAll('td:not(.checkbox-col)'))
                .map(td => td.textContent?.toLowerCase() || '')
                .join(' ');
              (row as HTMLElement).style.display = text.includes(term) ? '' : 'none';
            });
          });

          // Add new link handler
          if (showAddButton) {
            document.getElementById('addNewHelpLink')?.addEventListener('click', async () => {
              try {
                await options.onAddClick?.();
              } catch (err) {
                console.error('Add new failed:', err);
              }
            });
          }

          // Single-select row click
          if (!isMultiSelect) {
            rows.forEach(row => {
              const selectRow = () => {
                const value = row.getAttribute('data-value');
                const selectedItem = options.data.find(x => String(x[valueField]) === value);
                Swal.close();
                resolve(selectedItem || null);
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

          setTimeout(() => searchInput.focus(), 100);
        },
        preConfirm: () => {
          if (!isMultiSelect) return true;

          // Get currently checked values
          const checked = document.querySelectorAll('.row-checkbox:checked') as NodeListOf<HTMLInputElement>;
          const selectedValues = Array.from(checked).map(cb => cb.value);

          if (selectedValues.length === 0) {
            Swal.showValidationMessage('Please select at least one item');
            return false;
          }

          const selectedItems = options.data.filter(item =>
            selectedValues.includes(String(item[valueField]))
          );

          return selectedItems;
        }
      }).then(result => {
        if (result.isConfirmed) {
          // User clicked Confirm - return the selected items
          resolve(result.value);
        } else if (result.dismiss) {
          // User clicked Cancel or closed the dialog - return the original pre-selected values
          if (isMultiSelect) {
            // Return the original items based on preSelectedValues
            const originalItems = options.data.filter(item =>
              initialPreSelected.includes(String(item[valueField]))
            );
            resolve(originalItems);
          } else {
            resolve(null);
          }
        }
      });
    });
  }
}