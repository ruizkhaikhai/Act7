import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

// Import functions for retrieving and saving notes
import { getNotes, saveNotes } from './StorageService';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  // READ: Load saved notes when the app starts
  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const savedNotes = await getNotes();
      setNotes(savedNotes);
    } catch (error) {
      Alert.alert('Error', 'Unable to load notes.');
    } finally {
      setLoading(false);
    }
  };

  // CREATE and UPDATE: Add or edit a note
  const handleSave = async () => {
    if (noteText.trim() === '') {
      Alert.alert('Warning', 'Please enter a note.');
      return;
    }

    let updatedNotes;

    if (editingId) {
      // UPDATE an existing note
      updatedNotes = notes.map((note) =>
        note.id === editingId
          ? { ...note, text: noteText.trim() }
          : note
      );
    } else {
      // CREATE a new note
      const newNote = {
        id: Date.now().toString(),
        text: noteText.trim(),
      };

      updatedNotes = [...notes, newNote];
    }

    try {
      await saveNotes(updatedNotes);
      setNotes(updatedNotes);
      setNoteText('');
      setEditingId(null);
    } catch (error) {
      Alert.alert('Error', 'Unable to save note.');
    }
  };

  // EDIT: Select a note to modify
  const handleEdit = (note) => {
    setNoteText(note.text);
    setEditingId(note.id);
  };

  // DELETE: Remove a note
  const handleDelete = (id) => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedNotes = notes.filter(
              (note) => note.id !== id
            );

            try {
              await saveNotes(updatedNotes);
              setNotes(updatedNotes);

              if (editingId === id) {
                setNoteText('');
                setEditingId(null);
              }
            } catch (error) {
              Alert.alert('Error', 'Unable to delete note.');
            }
          },
        },
      ]
    );
  };

  // Display each note
  const renderNote = ({ item }) => (
    <View style={styles.noteItem}>
      <Text style={styles.noteText}>{item.text}</Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEdit(item)}
        >
          <Text style={styles.buttonText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.buttonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text>Loading notes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Notes</Text>

      <Text style={styles.subtitle}>
        Save your thoughts and important tasks
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your note here..."
        value={noteText}
        onChangeText={setNoteText}
        multiline
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={handleSave}
      >
        <Text style={styles.buttonText}>
          {editingId ? 'Update Note' : 'Add Note'}
        </Text>
      </TouchableOpacity>

      {editingId !== null && (
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => {
            setNoteText('');
            setEditingId(null);
          }}
        >
          <Text style={styles.cancelText}>Cancel Editing</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.sectionTitle}>
        My Saved Notes ({notes.length})
      </Text>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={renderNote}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No notes yet. Add your first note!
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    padding: 20,
    paddingTop: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 20,
  },
  // Styling for the note input field
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    padding: 15,
    minHeight: 90,
    textAlignVertical: 'top',
    fontSize: 16,
  },
  // Styling for the Add Note and Update Note button
  addButton: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  cancelButton: {
    alignItems: 'center',
    padding: 10,
  },
  cancelText: {
    color: '#64748b',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 12,
    color: '#1e293b',
  },

   // Styling for each individual note container
  noteItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
  },
  noteText: {
    fontSize: 16,
    color: '#334155',
    marginBottom: 12,
  },
    // Arranges the Edit and Delete buttons horizontally
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },

    // Styling for the Edit button
  editButton: {
    backgroundColor: '#16a34a',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 6,
  },

   // Styling for the Delete button
  deleteButton: {
    backgroundColor: '#dc2626',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 6,
  },

   // Styling for the message displayed when there are no notes
  emptyText: {
    textAlign: 'center',
    color: '#94a3b8',
    marginTop: 25,
  },
});
