import { Request, Response } from 'express';
import multer from 'multer';
import * as xlsx from 'xlsx';
import { v4 as uuidv4 } from 'uuid';
import { GoogleSheetsService } from '../services/googleSheets.service';
import { io } from '../server';
import { AuthRequest } from '../middlewares/auth.middleware';

const storage = multer.memoryStorage();
export const upload = multer({ storage });

export const uploadExcel = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const allEvents: any[] = [];

    for (const sheetName of workbook.SheetNames) {
      if (sheetName.toLowerCase().includes('summary') || sheetName.toLowerCase().includes('dashboard') || sheetName.toLowerCase().includes('master')) {
         continue;
      }

      const sheet = workbook.Sheets[sheetName];
      const rawData = xlsx.utils.sheet_to_json(sheet, { header: 1, blankrows: false }) as any[][];
      
      let currentDepartment = '';

      for (let i = 0; i < rawData.length; i++) {
        // 1. Ignore the first title row.
        if (i === 0) continue; 

        const row = rawData[i];
        const nonEmptyCells = row.filter(cell => cell !== null && cell !== undefined && String(cell).trim() !== '');

        // 2. Ignore blank rows.
        if (nonEmptyCells.length === 0) continue;

        // 3. Whenever a row contains exactly one non-empty cell, treat it as the current Department.
        if (nonEmptyCells.length === 1) {
          currentDepartment = String(nonEmptyCells[0]).trim();
          continue;
        }

        const colA = String(row[0] || '').trim();
        const colB = String(row[1] || '').trim();

        // 4. Whenever a row equals Date | Event treat it as a section header and skip it.
        // We use loose includes to catch "Date" and "Event Name" etc.
        if (colA.toLowerCase().includes('date') && colB.toLowerCase().includes('event')) {
          continue;
        }

        // 5. Every row after that containing both Date and Event (non-empty Column A & B) is an event.
        if (colA && colB) {
          allEvents.push({
            tempId: uuidv4(),
            name: colB,                 // Event Name = Column B
            college: sheetName.trim(),  // College = Worksheet Name
            department: currentDepartment,
            date: colA,                 // Date = Column A
            status: 'Planned',
            link: '',
            importStatus: 'NEW',
            errors: []
          });
        }
      }
    }

    // Duplicate Detection against Google Sheets
    const existingRows = await GoogleSheetsService.readSheet('Events');
    const existingMap = new Map();
    if (existingRows && existingRows.length > 1) {
      existingRows.slice(1).forEach(row => {
        const key = `${row[0]}_${row[3]}`.toLowerCase();
        existingMap.set(key, true);
      });
    }

    allEvents.forEach(evt => {
      if (evt.importStatus !== 'ERROR') {
        const key = `${evt.name}_${evt.date}`.toLowerCase();
        if (existingMap.has(key)) {
          evt.importStatus = 'DUPLICATE';
          evt.errors.push('Event with same name and date already exists');
        }
      }
    });

    res.status(200).json({ success: true, data: allEvents });

  } catch (error) {
    console.error('Import error:', error);
    res.status(500).json({ success: false, error: 'Failed to process Excel file' });
  }
};

export const confirmImport = async (req: AuthRequest, res: Response) => {
  try {
    const { events } = req.body;
    if (!Array.isArray(events)) {
      return res.status(400).json({ success: false, error: 'Invalid data format' });
    }

    const now = new Date().toISOString();
    const newEventRows: any[][] = [];
    const newMappingRows: any[][] = [];
    
    for (const evt of events) {
      if (evt.importStatus === 'ERROR' || evt.importStatus === 'DUPLICATE') continue;

      const eventId = uuidv4();

      const newEventRow = [
        evt.name,
        evt.college,
        evt.department,
        evt.date,
        evt.status || 'Planned',
        evt.link || ''
      ];

      const newMappingRow = [
        eventId,
        evt.name,
        evt.date
      ];

      newEventRows.push(newEventRow);
      newMappingRows.push(newMappingRow);
    }

    if (newEventRows.length > 0) {
      await GoogleSheetsService.appendRows('Events', newEventRows);
      await GoogleSheetsService.appendRows('EventMappings', newMappingRows);
      io.emit('sheet_updated', { sheetName: 'Events', timestamp: now });
    }

    res.status(200).json({ success: true, message: `Successfully imported ${newEventRows.length} events` });
  } catch (error) {
    console.error('Confirm import error:', error);
    res.status(500).json({ success: false, error: 'Failed to save imported events' });
  }
};
