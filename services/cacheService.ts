import { AppData } from '../types';

const CACHE_KEY = 'jee-progress-tracker-data';

/**
 * Saves the entire application data object to local storage.
 * @param data The AppData object to save.
 */
export const saveData = (data: AppData): void => {
  try {
    const serializedData = JSON.stringify(data);
    localStorage.setItem(CACHE_KEY, serializedData);
  } catch (error) {
    console.error("Failed to save data to local storage:", error);
  }
};

/**
 * Loads the application data from local storage.
 * @returns The AppData object if found, otherwise null.
 */
export const loadData = (): AppData | null => {
  try {
    const serializedData = localStorage.getItem(CACHE_KEY);
    if (serializedData === null) {
      return null;
    }
    return JSON.parse(serializedData);
  } catch (error) {
    console.error("Failed to load data from local storage:", error);
    // Clear corrupted data
    localStorage.removeItem(CACHE_KEY);
    return null;
  }
};
