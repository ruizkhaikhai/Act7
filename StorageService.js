
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'my_notes';

// READ: Get saved notes from device storage
export const getNotes = async () => {
  try {
    const storedNotes = await AsyncStorage.getItem(STORAGE_KEY);

    return storedNotes ? JSON.parse(storedNotes) : [];
  } catch (error) {
    console.error('Error loading notes:', error);
    return [];
  }
};

// SAVE: Save notes to device storage
export const saveNotes = async (notes) => {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(notes)
    );
  } catch (error) {
    console.error('Error saving notes:', error);
    throw error;
  }
};
