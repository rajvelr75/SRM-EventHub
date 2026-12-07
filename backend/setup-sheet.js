const { google } = require('googleapis');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');

dotenv.config();

const SPREADSHEET_ID = process.env.SPREADSHEET_ID;

async function setup() {
  if (!SPREADSHEET_ID) {
    console.error('ERROR: SPREADSHEET_ID not found in .env');
    process.exit(1);
  }

  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: './credentials.json',
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    // 1. Get existing sheets
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: SPREADSHEET_ID,
    });

    const existingSheetNames = spreadsheet.data.sheets.map(s => s.properties.title);
    const requests = [];

    // 2. Prepare requests to add 'Events' and 'Users' if they don't exist
    if (!existingSheetNames.includes('Events')) {
      requests.push({
        addSheet: {
          properties: { title: 'Events' }
        }
      });
    }

    if (!existingSheetNames.includes('Users')) {
      requests.push({
        addSheet: {
          properties: { title: 'Users' }
        }
      });
    }

    if (!existingSheetNames.includes('EventMappings')) {
      requests.push({
        addSheet: {
          properties: { title: 'EventMappings' }
        }
      });
    }

    // 3. Execute batchUpdate if there are new sheets to add
    if (requests.length > 0) {
      console.log('Creating new sheets...');
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        requestBody: { requests },
      });
    }

    // 4. Update Headers for Events
    const eventsHeaders = [
      ['Event Name', 'College', 'Department', 'Date', 'Status', 'Link', 'Done By']
    ];
    
    // Clear old headers first
    await sheets.spreadsheets.values.clear({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Events!1:1',
    });

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Events!A1:G1',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: eventsHeaders },
    });
    console.log('Events headers updated.');

    // 4a. Update Headers for EventMappings
    const eventMappingsHeaders = [
      ['Event ID', 'Event Name', 'Date']
    ];

    await sheets.spreadsheets.values.clear({
      spreadsheetId: SPREADSHEET_ID,
      range: 'EventMappings!1:1',
    });

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: 'EventMappings!A1:C1',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: eventMappingsHeaders },
    });
    console.log('EventMappings headers updated.');

    // 4b. Apply Data Validation for Status Column (Column F / Index 5)
    // First we need the sheetId for 'Events'
    const updatedSpreadsheet = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
    const eventsSheetId = updatedSpreadsheet.data.sheets.find(s => s.properties.title === 'Events').properties.sheetId;

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        requests: [
          {
            setDataValidation: {
              range: {
                sheetId: eventsSheetId,
                startRowIndex: 1, // Start from row 2
                startColumnIndex: 4, // Column E
                endColumnIndex: 5
              },
              rule: {
                condition: {
                  type: 'ONE_OF_LIST',
                  values: [
                    { userEnteredValue: 'Planned' },
                    { userEnteredValue: 'Happening' },
                    { userEnteredValue: 'Cancelled' }
                  ]
                },
                showCustomUi: true,
                strict: true
              }
            }
          },
          {
            setDataValidation: {
              range: {
                sheetId: eventsSheetId,
                startRowIndex: 1, // Start from row 2
                startColumnIndex: 6, // Column G (Index 6)
                endColumnIndex: 7
              },
              rule: {
                condition: {
                  type: 'ONE_OF_LIST',
                  values: [
                    { userEnteredValue: 'Rahul' },
                    { userEnteredValue: 'Dinesh' },
                    { userEnteredValue: 'Rajvel' },
                    { userEnteredValue: 'Rakesh' }
                  ]
                },
                showCustomUi: true,
                strict: false
              }
            }
          }
        ]
      }
    });
    console.log('Events Data Validation (Status & Done by) applied.');

    // 5. Update Headers for Users
    const usersHeaders = [
      ['User ID', 'Full Name', 'Username', 'Password (Bcrypt)', 'Role', 'Status', 'Created Date', 'Updated Date', 'Last Login']
    ];

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Users!A1:I1',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: usersHeaders },
    });
    console.log('Users headers updated.');

    // 6. Check if Admin user exists
    const usersData = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Users!A:I',
    });

    const rows = usersData.data.values || [];
    const hasAdmin = rows.some(row => row[2] === 'admin');

    if (!hasAdmin) {
      console.log('Admin user not found. Creating default admin...');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const now = new Date().toISOString();
      const adminRow = [
        '1',
        'System Admin',
        'admin',
        hashedPassword,
        'ADMIN',
        'Active',
        now,
        now,
        ''
      ];

      await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: 'Users!A:I',
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [adminRow] },
      });
      console.log('Default admin created successfully!');
      console.log('Username: admin');
      console.log('Password: admin123');
    } else {
      console.log('Admin user already exists.');
    }

    const hasViewer = rows.some(row => row[2] === 'viewer');
    
    if (!hasViewer) {
      console.log('Viewer user not found. Creating default viewer...');
      const hashedViewerPassword = await bcrypt.hash('viewer123', 10);
      const now = new Date().toISOString();
      // Use ID '2' or generate one based on row count
      const viewerId = (rows.length > 0 ? parseInt(rows[rows.length - 1][0]) + 1 : 2).toString();
      
      const viewerRow = [
        viewerId,
        'Guest Viewer',
        'viewer',
        hashedViewerPassword,
        'VIEWER',
        'Active',
        now,
        now,
        ''
      ];

      await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: 'Users!A:I',
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [viewerRow] },
      });
      console.log('Default viewer created successfully!');
      console.log('Username: viewer');
      console.log('Password: viewer123');
    } else {
      console.log('Viewer user already exists.');
    }

    console.log('\\n--- SETUP COMPLETE ---');
    console.log('Your Google Sheet is now fully initialized and ready to use!');

  } catch (error) {
    console.error('Setup failed:', error.message);
    if (error.response && error.response.data) {
      console.error(error.response.data);
    }
  }
}

setup();
