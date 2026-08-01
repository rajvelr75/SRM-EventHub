import { Request, Response } from 'express';
import { GoogleSheetsService } from '../services/googleSheets.service';
import { comparePassword, signToken } from '../utils/auth';
import { AuthRequest } from '../middlewares/auth.middleware';

// Columns in Users sheet: User ID | Full Name | Username | Password | Role | Status | Created Date | Updated Date | Last Login
export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username and password are required' });
    }

    const rows = await GoogleSheetsService.readSheet('Users');
    if (rows.length < 2) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Find user (skip header row 0)
    let userRow: any[] | null = null;
    let rowIndex = -1;

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][2] === username) {
        userRow = rows[i];
        rowIndex = i + 1; // 1-based index for sheets
        break;
      }
    }

    if (!userRow) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const [id, fullName, dbUsername, dbPasswordHash, role, status] = userRow;

    if (status !== 'Active') {
      return res.status(403).json({ success: false, error: 'Account is inactive. Please contact administrator.' });
    }

    // Hardcode fallback if testing without real hashes temporarily, but we use bcrypt
    let isMatch = false;
    
    // In dev, you might manually put a plain password if it doesn't start with $2b$
    if (dbPasswordHash.startsWith('$2')) {
      isMatch = await comparePassword(password, dbPasswordHash);
    } else {
      isMatch = password === dbPasswordHash;
    }

    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Generate JWT
    const token = signToken({ id, role, username: dbUsername });

    // Update Last Login in Google Sheets (column I, which is index 8)
    userRow[8] = new Date().toISOString();
    await GoogleSheetsService.updateRow('Users', rowIndex, userRow);

    // Set HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.status(200).json({
      success: true,
      user: {
        id,
        fullName,
        username: dbUsername,
        role,
        status
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
};

export const logout = (req: Request, res: Response) => {
  res.clearCookie('token');
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const userPayload = req.user;
    if (!userPayload) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const rows = await GoogleSheetsService.readSheet('Users');
    const userRow = rows.find(row => row[2] === userPayload.username);

    if (!userRow) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const [id, fullName, username, , role, status] = userRow;

    res.status(200).json({
      success: true,
      user: { id, fullName, username, role, status }
    });
  } catch (error) {
    console.error('GetMe error:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
};
