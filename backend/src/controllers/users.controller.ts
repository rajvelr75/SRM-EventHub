import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { GoogleSheetsService } from '../services/googleSheets.service';
import { hashPassword } from '../utils/auth';
import { AuthRequest } from '../middlewares/auth.middleware';

// Columns in Users sheet: User ID | Full Name | Username | Password | Role | Status | Created Date | Updated Date | Last Login

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const rows = await GoogleSheetsService.readSheet('Users');
    if (rows.length < 2) return res.status(200).json({ success: true, data: [] });

    // Skip header row
    const users = rows.slice(1).map(row => ({
      id: row[0],
      fullName: row[1],
      username: row[2],
      // We purposefully DO NOT return the password hash
      role: row[4],
      status: row[5],
      createdAt: row[6],
      updatedAt: row[7],
      lastLogin: row[8],
    }));

    res.status(200).json({ success: true, data: users });
  } catch (error) {
    console.error('getUsers error:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
};

export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const { fullName, username, password, role, status } = req.body;

    if (!fullName || !username || !password || !role || !status) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    const rows = await GoogleSheetsService.readSheet('Users');
    
    // Check if username exists
    const existingUser = rows.find(row => row[2] === username);
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Username already exists' });
    }

    const id = uuidv4();
    const hashedPassword = await hashPassword(password);
    const now = new Date().toISOString();

    const newRow = [
      id,
      fullName,
      username,
      hashedPassword,
      role,
      status,
      now, // Created Date
      now, // Updated Date
      ''   // Last Login
    ];

    await GoogleSheetsService.appendRow('Users', newRow);

    res.status(201).json({ success: true, message: 'User created successfully' });
  } catch (error) {
    console.error('createUser error:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { fullName, username, password, role, status } = req.body;

    const rows = await GoogleSheetsService.readSheet('Users');
    
    // Find the row
    let rowIndex = -1;
    let userRow: any[] | null = null;
    
    // Count system admins to prevent demoting the last one
    let systemAdminCount = 0;

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][4] === 'SuperAdmin') systemAdminCount++;
      if (rows[i][0] === id) {
        rowIndex = i + 1; // 1-based index
        userRow = [...rows[i]]; // copy row
      }
    }

    if (!userRow || rowIndex === -1) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Check username collision (if changed)
    if (username !== userRow[2]) {
      const existing = rows.find(r => r[0] !== id && r[2] === username);
      if (existing) {
        return res.status(400).json({ success: false, error: 'Username already exists' });
      }
    }

    // Prevent demoting the last System Admin
    if (userRow[4] === 'SuperAdmin' && role !== 'SuperAdmin' && systemAdminCount <= 1) {
      return res.status(400).json({ success: false, error: 'Cannot change the role of the last SuperAdmin' });
    }

    userRow[1] = fullName;
    userRow[2] = username;
    
    if (password && password.trim() !== '') {
      userRow[3] = await hashPassword(password);
    }
    
    userRow[4] = role;
    userRow[5] = status;
    userRow[7] = new Date().toISOString(); // Updated Date

    await GoogleSheetsService.updateRow('Users', rowIndex, userRow);

    res.status(200).json({ success: true, message: 'User updated successfully' });
  } catch (error) {
    console.error('updateUser error:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user?.id;

    if (id === currentUserId) {
      return res.status(400).json({ success: false, error: 'You cannot delete your own account' });
    }

    const rows = await GoogleSheetsService.readSheet('Users');
    
    let rowIndexToDelete = -1; // 0-based for delete API
    let systemAdminCount = 0;
    let userRole = '';

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][4] === 'SuperAdmin') systemAdminCount++;
      if (rows[i][0] === id) {
        rowIndexToDelete = i;
        userRole = rows[i][4];
      }
    }

    if (rowIndexToDelete === -1) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    if (userRole === 'SuperAdmin' && systemAdminCount <= 1) {
      return res.status(400).json({ success: false, error: 'Cannot delete the last SuperAdmin' });
    }

    await GoogleSheetsService.deleteRow('Users', rowIndexToDelete);

    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('deleteUser error:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
};

export const resetSuperAdminPassword = async (req: AuthRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.trim() === '') {
      return res.status(400).json({ success: false, error: 'New password is required' });
    }

    const rows = await GoogleSheetsService.readSheet('Users');
    let rowIndex = -1;
    let userRow: any[] | null = null;

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] === currentUserId) {
        rowIndex = i + 1;
        userRow = [...rows[i]];
        break;
      }
    }

    if (!userRow || rowIndex === -1) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    if (userRow[4] !== 'SuperAdmin') {
      return res.status(403).json({ success: false, error: 'Only SuperAdmin can reset their password via this endpoint' });
    }

    userRow[3] = await hashPassword(newPassword);
    userRow[7] = new Date().toISOString();

    await GoogleSheetsService.updateRow('Users', rowIndex, userRow);

    res.status(200).json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('resetSuperAdminPassword error:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
};
