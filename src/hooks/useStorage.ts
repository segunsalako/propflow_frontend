// Storage Hooks
// src/hooks/useStorage.ts

import { useState, useEffect, useCallback } from 'react';

// Custom event for cross-tab synchronization
const STORAGE_CHANGE_EVENT = 'local-storage-change';

// useLocalStorage hook
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  // Get initial value from localStorage or use provided initial value
  const getStoredValue = useCallback((): T => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState<T>(getStoredValue);

  // Update localStorage when value changes
  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
        
        // Dispatch custom event for cross-tab sync
        window.dispatchEvent(new CustomEvent(STORAGE_CHANGE_EVENT, {
          detail: { key, value: valueToStore }
        }));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  // Remove value from localStorage
  const removeValue = useCallback(() => {
    try {
      setStoredValue(initialValue);
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  // Listen for changes in other tabs/windows
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key && event.newValue !== null) {
        try {
          setStoredValue(JSON.parse(event.newValue));
        } catch {
          setStoredValue(event.newValue as unknown as T);
        }
      }
    };

    const handleCustomStorageChange = (event: CustomEvent) => {
      if (event.detail.key === key) {
        setStoredValue(event.detail.value);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener(STORAGE_CHANGE_EVENT, handleCustomStorageChange as EventListener);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener(STORAGE_CHANGE_EVENT, handleCustomStorageChange as EventListener);
    };
  }, [key]);

  return [storedValue, setValue, removeValue];
}

// useSessionStorage hook
export function useSessionStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const getStoredValue = useCallback((): T => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading sessionStorage key "${key}":`, error);
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState<T>(getStoredValue);

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting sessionStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  const removeValue = useCallback(() => {
    try {
      setStoredValue(initialValue);
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(key);
      }
    } catch (error) {
      console.error(`Error removing sessionStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue];
}

// Hook for managing multiple storage keys
export function useStorageState<T extends Record<string, any>>(
  keys: (keyof T)[],
  initialValues: T,
  storage: 'local' | 'session' = 'local'
): [T, (key: keyof T, value: any) => void, () => void] {
  const storageObj = storage === 'local' ? localStorage : sessionStorage;

  const getStoredValues = useCallback((): T => {
    if (typeof window === 'undefined') {
      return initialValues;
    }

    const values = { ...initialValues };
    for (const key of keys) {
      try {
        const item = storageObj.getItem(key as string);
        if (item) {
          values[key] = JSON.parse(item);
        }
      } catch (error) {
        console.error(`Error reading storage key "${String(key)}":`, error);
      }
    }
    return values;
  }, [keys, initialValues, storageObj]);

  const [values, setValues] = useState<T>(getStoredValues);

  const setValue = useCallback((key: keyof T, value: any) => {
    try {
      setValues(prev => ({ ...prev, [key]: value }));
      storageObj.setItem(key as string, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting storage key "${String(key)}":`, error);
    }
  }, [storageObj]);

  const clearAll = useCallback(() => {
    setValues(initialValues);
    for (const key of keys) {
      storageObj.removeItem(key as string);
    }
  }, [keys, initialValues, storageObj]);

  return [values, setValue, clearAll];
}

// Hook for checking storage availability
export function useStorageAvailable(): { localStorage: boolean; sessionStorage: boolean } {
  const [availability, setAvailability] = useState({
    localStorage: false,
    sessionStorage: false
  });

  useEffect(() => {
    const checkStorage = (storage: Storage): boolean => {
      try {
        const testKey = '__storage_test__';
        storage.setItem(testKey, testKey);
        storage.removeItem(testKey);
        return true;
      } catch {
        return false;
      }
    };

    setAvailability({
      localStorage: checkStorage(localStorage),
      sessionStorage: checkStorage(sessionStorage)
    });
  }, []);

  return availability;
}

export default useLocalStorage;
