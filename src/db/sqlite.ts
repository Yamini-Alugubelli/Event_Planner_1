import SQLite from 'react-native-sqlite-storage';
import { Event } from '../types';

// Using callback API
SQLite.enablePromise(false);
SQLite.DEBUG(false);

// Open (or create) DB
const db = SQLite.openDatabase(
  { name: 'events.db', location: 'default' },
  () => {},
  err => console.error('SQLite open error:', err)
);

// Initialize DB (NO comments inside the SQL string)
export const initDB = async () => {
  db.transaction(
    tx => {
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS events (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          date TEXT NOT NULL,
          category TEXT,
          createdAt TEXT NOT NULL
        );`
      );
    },
    error => console.error('Error creating table:', error),
    () => console.log('SQLite: events table ready')
  );
};

// Fetch all events
export const fetchEvents = (): Promise<Event[]> =>
  new Promise((resolve, reject) => {
    db.transaction(
      tx => {
        tx.executeSql(
          'SELECT id, title, description, date, category, createdAt FROM events ORDER BY date DESC',
          [],
          (_tx, result) => {
            const out: Event[] = [];
            const { rows } = result;
            for (let i = 0; i < rows.length; i++) out.push(rows.item(i));
            resolve(out);
          }
        );
      },
      err => reject(err)
    );
  });

// Add event
export const addEvent = (event: Event): Promise<number> =>
  new Promise((resolve, reject) => {
    const nowIso = event.createdAt ?? new Date().toISOString();
    db.transaction(
      tx => {
        tx.executeSql(
          'INSERT INTO events (title, description, date, category, createdAt) VALUES (?, ?, ?, ?, ?)',
          [event.title, event.description ?? '', event.date ?? '', event.category ?? '', nowIso],
          (_tx, res) => resolve(res.insertId ?? 0)
        );
      },
      err => reject(err)
    );
  });

// Update event
export const updateEvent = (event: Event): Promise<void> =>
  new Promise((resolve, reject) => {
    if (event.id == null) return reject(new Error('updateEvent: missing event.id'));
    db.transaction(
      tx => {
        tx.executeSql(
          'UPDATE events SET title = ?, description = ?, date = ?, category = ? WHERE id = ?',
          [event.title, event.description ?? '', event.date ?? '', event.category ?? '', event.id],
          () => resolve()
        );
      },
      err => reject(err)
    );
  });

// Delete by id
export const deleteEvent = (id: number): Promise<void> =>
  new Promise((resolve, reject) => {
    db.transaction(
      tx => {
        tx.executeSql('DELETE FROM events WHERE id = ?', [id], () => resolve());
      },
      err => reject(err)
    );
  });

// Delete all
export const clearAllEvents = (): Promise<void> =>
  new Promise((resolve, reject) => {
    db.transaction(
      tx => {
        tx.executeSql('DELETE FROM events', [], () => resolve());
      },
      err => reject(err)
    );
  });
