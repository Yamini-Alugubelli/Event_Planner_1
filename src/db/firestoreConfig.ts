import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, get } from 'firebase/database';
import { Event } from '../types';

// Firebase configuration for EventPlanner Realtime Database
const firebaseConfig = {
  apiKey: "AIzaSyCcXj9Uu4rKwBwriJjzIqo_5kQ7Go3sHvQ",
  authDomain: "eventplanner-82256.firebaseapp.com",
  databaseURL: "https://eventplanner-82256-default-rtdb.firebaseio.com",
  projectId: "eventplanner-82256",
  storageBucket: "eventplanner-82256.firebasestorage.app",
  messagingSenderId: "555199835427",
  appId: "1:555199835427:web:a4dda1cd64f7c070dcf096",
  measurementId: "G-89TCJTZXVJ"
};

// Initialize Firebase app and Realtime Database
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);

// Sync local events to Realtime Database
export const syncEventsToDatabase = async (events: Event[]) => {
  try {
    for (const event of events) {
      if (event.id) {
        await set(ref(db, `events/${event.id}`), event);
      }
    }
  } catch (error) {
    console.error('Error syncing events to Realtime Database:', error);
    throw error;
  }
};

// Fetch events from Realtime Database
export const fetchEventsFromDatabase = async (): Promise<Event[]> => {
  try {
    const snapshot = await get(ref(db, 'events'));
    const data = snapshot.val() as Record<string, Event> | null;
    if (!data) return [];
    return Object.entries(data).map(([id, event]) => ({
      id: Number(id),
      ...event,
    }));
  } catch (error) {
    console.error('Error fetching events from Realtime Database:', error);
    throw error;
  }
};

export const seedFirebaseWithSampleEvents = async () => {
  const samples = [
    {
      id: 1,
      title: 'Team Meeting',
      description: 'Monthly strategy meeting',
      date: '2025-08-21',
      category: 'Work',
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      title: "Friend's Birthday",
      description: 'Cake + park hangout',
      date: '2025-08-25',
      category: 'Personal',
      createdAt: new Date().toISOString(),
    },
  ];

  // write each event to /events/{id}
  for (const e of samples) {
    await set(ref(db, `events/${e.id}`), e);
  }
};