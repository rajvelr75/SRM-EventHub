import { google } from 'googleapis';
import path from 'path';

const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
];

export const getSheetsClient = async () => {
  try {
    let auth;

    if (process.env.GOOGLE_CREDENTIALS) {
      // Production (Render)
      auth = new google.auth.GoogleAuth({
        credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS),
        scopes: SCOPES,
      });
    } else {
      // Local Development
      auth = new google.auth.GoogleAuth({
        keyFile: path.join(__dirname, '../../credentials.json'),
        scopes: SCOPES,
      });
    }

    return google.sheets({
      version: 'v4',
      auth,
    });
  } catch (error) {
    console.error('Error initializing Google Sheets client:', error);
    throw error;
  }
};