// Export Utilities
// src/utils/exportUtils.ts

/**
 * Export data to CSV format
 */
export function exportToCSV<T extends Record<string, any>>(
  data: T[],
  filename: string,
  columns?: { key: keyof T; header: string }[]
): void {
  if (data.length === 0) {
    console.warn('No data to export');
    return;
  }

  // Determine columns
  const cols = columns || Object.keys(data[0]).map(key => ({
    key: key as keyof T,
    header: key.toString().replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
  }));

  // Create CSV content
  const headers = cols.map(col => `"${col.header}"`).join(',');
  const rows = data.map(row =>
    cols.map(col => {
      const value = row[col.key];
      if (value === null || value === undefined) return '""';
      if (typeof value === 'string') return `"${value.replace(/"/g, '""')}"`;
      if (typeof value === 'object') return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
      return value;
    }).join(',')
  );

  const csvContent = [headers, ...rows].join('\n');

  // Download file
  downloadFile(csvContent, `${filename}.csv`, 'text/csv;charset=utf-8;');
}

/**
 * Export data to JSON format
 */
export function exportToJSON<T>(
  data: T,
  filename: string,
  pretty: boolean = true
): void {
  const jsonContent = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
  downloadFile(jsonContent, `${filename}.json`, 'application/json');
}

/**
 * Export data to Excel-compatible format (using CSV with BOM)
 */
export function exportToExcel<T extends Record<string, any>>(
  data: T[],
  filename: string,
  columns?: { key: keyof T; header: string }[]
): void {
  if (data.length === 0) {
    console.warn('No data to export');
    return;
  }

  const cols = columns || Object.keys(data[0]).map(key => ({
    key: key as keyof T,
    header: key.toString().replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
  }));

  // Create CSV content with BOM for Excel
  const headers = cols.map(col => `"${col.header}"`).join('\t');
  const rows = data.map(row =>
    cols.map(col => {
      const value = row[col.key];
      if (value === null || value === undefined) return '';
      if (typeof value === 'string') return `"${value.replace(/"/g, '""')}"`;
      if (typeof value === 'object') return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
      return value;
    }).join('\t')
  );

  const csvContent = '\ufeff' + [headers, ...rows].join('\n'); // BOM for Excel UTF-8

  downloadFile(csvContent, `${filename}.xls`, 'application/vnd.ms-excel;charset=utf-8;');
}

/**
 * Export HTML table to file
 */
export function exportTableToCSV(tableId: string, filename: string): void {
  const table = document.getElementById(tableId);
  if (!table) {
    console.error(`Table with id "${tableId}" not found`);
    return;
  }

  const rows = table.querySelectorAll('tr');
  const csvRows: string[] = [];

  rows.forEach(row => {
    const cells = row.querySelectorAll('th, td');
    const rowData = Array.from(cells).map(cell => {
      const text = cell.textContent || '';
      return `"${text.replace(/"/g, '""')}"`;
    });
    csvRows.push(rowData.join(','));
  });

  const csvContent = csvRows.join('\n');
  downloadFile(csvContent, `${filename}.csv`, 'text/csv;charset=utf-8;');
}

/**
 * Export data to PDF (requires external library like jspdf)
 * This is a placeholder - actual implementation would use a PDF library
 */
export async function exportToPDF<T extends Record<string, any>>(
  data: T[],
  filename: string,
  options?: {
    title?: string;
    columns?: { key: keyof T; header: string; width?: number }[];
    orientation?: 'portrait' | 'landscape';
  }
): Promise<void> {
  // This would require jspdf or similar library
  // For now, we'll create a printable HTML and use browser print
  
  const cols = options?.columns || Object.keys(data[0]).map(key => ({
    key: key as keyof T,
    header: key.toString().replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
  }));

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${options?.title || filename}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { font-size: 18px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
        th { background-color: #f5f5f5; font-weight: bold; }
        tr:nth-child(even) { background-color: #fafafa; }
        @media print {
          body { padding: 0; }
          @page { size: ${options?.orientation || 'portrait'}; margin: 1cm; }
        }
      </style>
    </head>
    <body>
      ${options?.title ? `<h1>${options.title}</h1>` : ''}
      <table>
        <thead>
          <tr>${cols.map(col => `<th>${col.header}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${data.map(row => `
            <tr>
              ${cols.map(col => {
                const value = row[col.key];
                const display = value === null || value === undefined 
                  ? '' 
                  : typeof value === 'object' 
                    ? JSON.stringify(value) 
                    : String(value);
                return `<td>${display}</td>`;
              }).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
      <script>window.onload = function() { window.print(); }</script>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  }
}

/**
 * Download file helper
 */
function downloadFile(content: string | Blob, filename: string, mimeType: string): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Format data for export (handles common data transformations)
 */
export function formatDataForExport<T extends Record<string, any>>(
  data: T[],
  formatters?: Partial<Record<keyof T, (value: any) => string>>
): Record<string, any>[] {
  return data.map(row => {
    const formatted: Record<string, any> = {};
    
    for (const [key, value] of Object.entries(row)) {
      if (formatters && formatters[key as keyof T]) {
        formatted[key] = formatters[key as keyof T]!(value);
      } else if (value instanceof Date) {
        formatted[key] = value.toISOString();
      } else if (typeof value === 'boolean') {
        formatted[key] = value ? 'Yes' : 'No';
      } else if (Array.isArray(value)) {
        formatted[key] = value.join(', ');
      } else if (value === null || value === undefined) {
        formatted[key] = '';
      } else {
        formatted[key] = value;
      }
    }
    
    return formatted;
  });
}

/**
 * Export multiple sheets to a single file (simulated with multiple CSVs in ZIP)
 * This is a placeholder - actual implementation would use a library like xlsx
 */
export interface ExportSheet<T = any> {
  name: string;
  data: T[];
  columns?: { key: keyof T; header: string }[];
}

export async function exportMultipleSheets(
  sheets: ExportSheet[],
  filename: string
): Promise<void> {
  // For a simple implementation, we'll just download each sheet separately
  // A full implementation would use jszip + xlsx libraries
  
  sheets.forEach((sheet, index) => {
    setTimeout(() => {
      exportToCSV(sheet.data, `${filename}_${sheet.name}`, sheet.columns);
    }, index * 500); // Stagger downloads
  });
}

/**
 * Create and download a report
 */
export interface ReportOptions {
  title: string;
  subtitle?: string;
  generatedAt?: Date;
  format: 'csv' | 'json' | 'excel' | 'pdf';
}

export async function generateReport<T extends Record<string, any>>(
  data: T[],
  options: ReportOptions,
  columns?: { key: keyof T; header: string }[]
): Promise<void> {
  const filename = options.title.toLowerCase().replace(/\s+/g, '_');

  switch (options.format) {
    case 'csv':
      exportToCSV(data, filename, columns);
      break;
    case 'json':
      exportToJSON({ 
        title: options.title,
        subtitle: options.subtitle,
        generatedAt: options.generatedAt || new Date(),
        data 
      }, filename);
      break;
    case 'excel':
      exportToExcel(data, filename, columns);
      break;
    case 'pdf':
      await exportToPDF(data, filename, { 
        title: options.title,
        columns 
      });
      break;
    default:
      throw new Error(`Unsupported export format: ${options.format}`);
  }
}
