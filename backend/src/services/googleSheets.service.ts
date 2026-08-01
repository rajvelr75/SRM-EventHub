import { getSheetsClient } from '../config/googleSheets';
import dotenv from 'dotenv';

dotenv.config();

const SPREADSHEET_ID = process.env.SPREADSHEET_ID;

export class GoogleSheetsService {
  /**
   * Get all rows from a specific sheet
   * @param sheetName Name of the sheet/tab (e.g., 'Events', 'Users')
   */
  static async readSheet(sheetName: string) {
    if (!SPREADSHEET_ID) throw new Error('SPREADSHEET_ID is not defined in .env');
    
    const sheets = await getSheetsClient();
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `${sheetName}!A:Z`,
    });
    
    return response.data.values || [];
  }

  /**
   * Append a single row to a sheet
   * @param sheetName Name of the sheet
   * @param values Array of values corresponding to columns
   */
  static async appendRow(sheetName: string, values: any[]) {
    if (!SPREADSHEET_ID) throw new Error('SPREADSHEET_ID is not defined in .env');
    
    const sheets = await getSheetsClient();
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${sheetName}!A:A`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [values],
      },
    });
    
    return response.data;
  }

  /**
   * Append multiple rows to a sheet in a single batch request
   * @param sheetName Name of the sheet
   * @param rows Array of rows, where each row is an array of values
   */
  static async appendRows(sheetName: string, rows: any[][]) {
    if (!SPREADSHEET_ID) throw new Error('SPREADSHEET_ID is not defined in .env');
    if (!rows || rows.length === 0) return { updates: { updatedRows: 0 } };
    
    const sheets = await getSheetsClient();
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${sheetName}!A:A`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: rows,
      },
    });
    
    return response.data;
  }

  /**
   * Update a specific row
   * @param sheetName Name of the sheet
   * @param rowIndex 1-based index of the row to update (e.g., 2 for row 2)
   * @param values Array of values to update
   */
  static async updateRow(sheetName: string, rowIndex: number, values: any[]) {
    if (!SPREADSHEET_ID) throw new Error('SPREADSHEET_ID is not defined in .env');
    
    const sheets = await getSheetsClient();
    // Assuming columns A to Z
    const endCol = String.fromCharCode(64 + values.length);
    const range = `${sheetName}!A${rowIndex}:${endCol}${rowIndex}`;
    
    const response = await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [values],
      },
    });
    
    return response.data;
  }

  /**
   * Get the numerical ID of a sheet by its name (needed for deletions/formatting)
   */
  static async getSheetIdByName(sheetName: string): Promise<number | null> {
    if (!SPREADSHEET_ID) throw new Error('SPREADSHEET_ID is not defined in .env');
    
    const sheets = await getSheetsClient();
    const response = await sheets.spreadsheets.get({
      spreadsheetId: SPREADSHEET_ID,
    });
    
    const sheet = response.data.sheets?.find(
      s => s.properties?.title === sheetName
    );
    
    return sheet?.properties?.sheetId ?? null;
  }

  /**
   * Delete a row by its 0-based index
   * @param sheetName Name of the sheet
   * @param rowIndex 0-based index (e.g., 1 to delete the second row)
   */
  static async deleteRow(sheetName: string, rowIndex: number) {
    if (!SPREADSHEET_ID) throw new Error('SPREADSHEET_ID is not defined in .env');
    
    const sheets = await getSheetsClient();
    const sheetId = await this.getSheetIdByName(sheetName);
    
    if (sheetId === null) {
      throw new Error(`Sheet ${sheetName} not found`);
    }

    const response = await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId: sheetId,
                dimension: 'ROWS',
                startIndex: rowIndex, // 0-based index
                endIndex: rowIndex + 1,
              }
            }
          }
        ]
      }
    });

    return response.data;
  }

  static async deleteRows(sheetName: string, rowIndices: number[]) {
    if (!SPREADSHEET_ID) throw new Error('SPREADSHEET_ID is not defined in .env');
    
    const sheets = await getSheetsClient();
    const sheetId = await this.getSheetIdByName(sheetName);
    
    if (sheetId === null) {
      throw new Error(`Sheet ${sheetName} not found`);
    }

    // Sort indices in descending order to avoid shifting issues when deleting
    const sortedIndices = [...rowIndices].sort((a, b) => b - a);

    const requests = sortedIndices.map(rowIndex => ({
      deleteDimension: {
        range: {
          sheetId: sheetId,
          dimension: 'ROWS',
          startIndex: rowIndex, // 0-based index
          endIndex: rowIndex + 1,
        }
      }
    }));

    const response = await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: { requests }
    });

    return response.data;
  }

  /**
   * Updates the headers (Row 1) of a specific sheet
   */
  static async updateHeaders(sheetName: string, headers: string[]) {
    if (!SPREADSHEET_ID) throw new Error('SPREADSHEET_ID is not defined in .env');
    
    const sheets = await getSheetsClient();
    const endCol = String.fromCharCode(64 + headers.length);
    const range = `${sheetName}!A1:${endCol}1`;
    
    const response = await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [headers],
      },
    });
    
    return response.data;
  }

  /**
   * Applies a dropdown list (Data Validation) to a specific column
   */
  static async setDropdownValidation(sheetName: string, colIndex: number, options: string[]) {
    if (!SPREADSHEET_ID) throw new Error('SPREADSHEET_ID is not defined in .env');
    
    const sheets = await getSheetsClient();
    const sheetId = await this.getSheetIdByName(sheetName);
    
    if (sheetId === null) {
      throw new Error(`Sheet ${sheetName} not found`);
    }

    const response = await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        requests: [
          {
            setDataValidation: {
              range: {
                sheetId: sheetId,
                startRowIndex: 1, // Start from row 2 (skip headers)
                startColumnIndex: colIndex,
                endColumnIndex: colIndex + 1
              },
              rule: {
                condition: {
                  type: 'ONE_OF_LIST',
                  values: options.map(opt => ({ userEnteredValue: opt }))
                },
                showCustomUi: true, // Show as a dropdown
                strict: true // Reject invalid input
              }
            }
          }
        ]
      }
    });

    return response.data;
  }
}
