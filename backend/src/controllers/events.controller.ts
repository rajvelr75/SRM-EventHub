import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { GoogleSheetsService } from '../services/googleSheets.service';
import { io } from '../server';
import { AuthRequest } from '../middlewares/auth.middleware';

// Events Columns: Event Name | College | Department | Date | Status | Link
// EventIDs Columns: Event ID | Event Name | Date

export const getAllEvents = async (req: Request, res: Response) => {
  try {
    const eventRows = await GoogleSheetsService.readSheet('Events');
    const mappingRows = await GoogleSheetsService.readSheet('EventIDs');
    
    // Skip header row
    const events = eventRows.slice(1).map((row, index) => {
      const mappingRow = mappingRows[index + 1] || [];
      return {
        id: mappingRow[0] || '',
        name: row[0] || '',
        college: row[1] || '',
        department: row[2] || '',
        date: row[3] || '',
        status: (row[5] && row[5].trim() !== '') ? 'Completed' : (row[4] || 'Planned'),
        link: row[5] || '',
        doneBy: row[6] || ''
      };
    });

    res.status(200).json({ success: true, data: events });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch events' });
  }
};

export const createEvent = async (req: AuthRequest, res: Response) => {
  try {
    const event = req.body;
    const eventId = uuidv4();

    const newEventRow = [
      event.name,
      event.college,
      event.department,
      event.date,
      (event.link && event.link.trim() !== '') ? 'Completed' : (event.status || 'Planned'),
      event.link || '',
      event.doneBy || ''
    ];

    const newMappingRow = [
      eventId,
      event.name,
      event.date
    ];

    await GoogleSheetsService.appendRow('Events', newEventRow);
    await GoogleSheetsService.appendRow('EventIDs', newMappingRow);

    // Notify clients
    io.emit('event_added', { eventId, name: event.name });

    res.status(201).json({ success: true, data: { id: eventId } });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ success: false, error: 'Failed to create event' });
  }
};

export const updateEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const mappingRows = await GoogleSheetsService.readSheet('EventIDs');
    const rowIndex = mappingRows.findIndex(row => row[0] === id);

    if (rowIndex === -1) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }

    const eventRows = await GoogleSheetsService.readSheet('Events');
    const existingEventRow = eventRows[rowIndex] || [];
    const existingMappingRow = mappingRows[rowIndex];

    const updatedEventRow = [
      updates.name !== undefined ? updates.name : existingEventRow[0],
      updates.college !== undefined ? updates.college : existingEventRow[1],
      updates.department !== undefined ? updates.department : existingEventRow[2],
      updates.date !== undefined ? updates.date : existingEventRow[3],
      (updates.link !== undefined ? (updates.link.trim() !== '' ? 'Completed' : updates.status || existingEventRow[4] || 'Planned') : ((existingEventRow[5] || '').trim() !== '' ? 'Completed' : updates.status || existingEventRow[4])),
      updates.link !== undefined ? updates.link : (existingEventRow[5] || ''),
      updates.doneBy !== undefined ? updates.doneBy : (existingEventRow[6] || '')
    ];

    const updatedMappingRow = [
      id,
      updates.name !== undefined ? updates.name : existingMappingRow[1],
      updates.date !== undefined ? updates.date : existingMappingRow[2]
    ];

    // rowIndex is 0-indexed in JS array. In Sheets, it's 1-indexed. Header is row 1.
    // So rowIndex 1 in JS array is row 2 in Sheets.
    await GoogleSheetsService.updateRow('Events', rowIndex + 1, updatedEventRow);
    await GoogleSheetsService.updateRow('EventIDs', rowIndex + 1, updatedMappingRow);

    io.emit('event_updated', { eventId: id, name: updatedEventRow[0] });

    res.status(200).json({ success: true, message: 'Event updated successfully' });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ success: false, error: 'Failed to update event' });
  }
};

export const deleteEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const mappingRows = await GoogleSheetsService.readSheet('EventIDs');
    const rowIndex = mappingRows.findIndex(row => row[0] === id);

    if (rowIndex === -1) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }

    // rowIndex in JS array corresponds to the 0-based row index in Google Sheets batchUpdate
    await GoogleSheetsService.deleteRow('Events', rowIndex);
    await GoogleSheetsService.deleteRow('EventIDs', rowIndex);

    io.emit('event_deleted', { eventId: id });

    res.status(200).json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ success: false, error: 'Failed to delete event' });
  }
};

export const bulkDeleteEvents = async (req: AuthRequest, res: Response) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, error: 'Invalid or empty ids array' });
    }

    const mappingRows = await GoogleSheetsService.readSheet('EventIDs');
    
    const rowIndices: number[] = [];
    ids.forEach(id => {
      const rowIndex = mappingRows.findIndex(row => row[0] === id);
      if (rowIndex !== -1) {
        rowIndices.push(rowIndex);
      }
    });

    if (rowIndices.length === 0) {
      return res.status(404).json({ success: false, error: 'No matching events found' });
    }

    await GoogleSheetsService.deleteRows('Events', rowIndices);
    await GoogleSheetsService.deleteRows('EventIDs', rowIndices);

    io.emit('events_bulk_deleted', { count: ids.length });

    res.status(200).json({ success: true, message: `Successfully deleted ${rowIndices.length} events` });
  } catch (error) {
    console.error('Error in bulk delete:', error);
    res.status(500).json({ success: false, error: 'Failed to bulk delete events' });
  }
};
