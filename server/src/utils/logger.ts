import fs from 'fs';
import path from 'path';

const LOG_FILE = path.join(process.cwd(), 'test-processing.log');
const ENABLE_CONSOLE_LOGS = process.env.ENABLE_CONSOLE_LOGS === 'true';

export const logger = {
  log: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n${data ? JSON.stringify(data, null, 2) + '\n' : ''}`;
    try {
      fs.appendFileSync(LOG_FILE, logMessage);
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
    
    // Only log to console if explicitly enabled
    if (ENABLE_CONSOLE_LOGS) {
      console.log(`[INFO] ${message}`, data);
    }
  },
  
  warn: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] WARNING: ${message}\n${data ? JSON.stringify(data, null, 2) + '\n' : ''}`;
    try {
      fs.appendFileSync(LOG_FILE, logMessage);
    } catch (error) {
      console.error('Failed to write warning to log file:', error);
    }
    if (ENABLE_CONSOLE_LOGS) {
      console.warn(`WARNING: ${message}`, data);
    }
  },
  
  error: (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ERROR: ${message}\n${data ? JSON.stringify(data, null, 2) + '\n' : ''}`;
    try {
      fs.appendFileSync(LOG_FILE, logMessage);
    } catch (error) {
      console.error('Failed to write error to log file:', error);
    }
    // Always log errors to console for critical issues
    console.error(`ERROR: ${message}`, data);
  },
  
  clear: () => {
    try {
      fs.writeFileSync(LOG_FILE, '');
    } catch (error) {
      console.error('Failed to clear log file:', error);
    }
  }
}; 