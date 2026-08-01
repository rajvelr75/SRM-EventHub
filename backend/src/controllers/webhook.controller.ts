import { Request, Response } from 'express';
import { io } from '../server'; // We will export `io` from server.ts

export const handleGoogleSheetsWebhook = (req: Request, res: Response) => {
  try {
    const { timestamp, eventType, sheetName } = req.body;
    
    // Broadcast to all connected clients that the sheet has changed
    // Clients should invalidate their queries and refetch data
    io.emit('sheet_updated', { sheetName, timestamp });
    
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error handling webhook:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
};
