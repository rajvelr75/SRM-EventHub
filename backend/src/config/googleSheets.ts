import { google } from 'googleapis';
import path from 'path';

// Define the scopes for Google Sheets and Drive
const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file'
];

// Path to the service account credentials JSON file
const CREDENTIALS_PATH = path.join(__dirname, '../../credentials.json');

/**
 * Initializes and returns a Google Sheets API client
 */
export const getSheetsClient = async () => {
  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: CREDENTIALS_PATH,
      scopes: SCOPES,
    });
    
    // Create client instance for auth
    const client = await auth.getClient();
    
    // Return the Sheets API service
    const sheets = google.sheets({ version: 'v4', auth: auth });
    return sheets;
  } catch (error) {
    console.error('Error initializing Google Sheets client:', error);
    throw new Error('Failed to initialize Google Sheets API client. Please ensure credentials.json is present in the backend root.');
  }
};
