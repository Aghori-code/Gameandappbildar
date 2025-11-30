import sqlite3 from 'sqlite3'
import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Database configuration
const DB_PATH = path.join(__dirname, '../database/platform.db')

// Initialize database connection
let db = null

export const initDatabase = () => {
  return new Promise((resolve, reject) => {
    // Ensure database directory exists
    const dbDir = path.dirname(DB_PATH)
    fs.mkdir(dbDir, { recursive: true })
      .then(() => {
        db = new sqlite3.Database(DB_PATH, (err) => {
          if (err) {
            console.error('Error opening database:', err.message)
            reject(err)
            return
          }
          console.log('Connected to SQLite database')
          
          // Enable foreign keys
          db.run('PRAGMA foreign_keys = ON')
          
          // Create tables
          createTables()
            .then(() => {
              resolve(db)
            })
            .catch(reject)
        })
      })
      .catch(reject)
  })
}

const createTables = async () => {
  const tables = [
    // Users table
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,

    // Apps table
    `CREATE TABLE IF NOT EXISTS apps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('app', 'game', 'tool', 'utility')),
      category TEXT NOT NULL,
      version TEXT DEFAULT '1.0.0',
      tags TEXT,
      file_path TEXT,
      file_size INTEGER,
      thumbnail_path TEXT,
      downloads INTEGER DEFAULT 0,
      rating REAL DEFAULT 4.5,
      is_published BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )`,

    // Downloads table (for tracking downloads)
    `CREATE TABLE IF NOT EXISTS downloads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      app_id INTEGER NOT NULL,
      user_id INTEGER,
      ip_address TEXT,
      downloaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (app_id) REFERENCES apps (id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
    )`,

    // Favorites table
    `CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      app_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (app_id) REFERENCES apps (id) ON DELETE CASCADE,
      UNIQUE(user_id, app_id)
    )`,

    // File uploads table
    `CREATE TABLE IF NOT EXISTS file_uploads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      app_id INTEGER NOT NULL,
      original_name TEXT NOT NULL,
      filename TEXT NOT NULL,
      mimetype TEXT NOT NULL,
      size INTEGER NOT NULL,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (app_id) REFERENCES apps (id) ON DELETE CASCADE
    )`
  ]

  for (const table of tables) {
    await runQuery(table)
  }

  // Create indexes for better performance
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_apps_user_id ON apps(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_apps_type ON apps(type)',
    'CREATE INDEX IF NOT EXISTS idx_apps_category ON apps(category)',
    'CREATE INDEX IF NOT EXISTS idx_apps_published ON apps(is_published)',
    'CREATE INDEX IF NOT EXISTS idx_apps_created_at ON apps(created_at)',
    'CREATE INDEX IF NOT EXISTS idx_downloads_app_id ON downloads(app_id)',
    'CREATE INDEX IF NOT EXISTS idx_downloads_user_id ON downloads(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_favorites_app_id ON favorites(app_id)'
  ]

  for (const index of indexes) {
    await runQuery(index)
  }

  console.log('✅ Database tables created successfully')
}

// Helper function to run queries
export const runQuery = (query, params = []) => {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Database not initialized'))
      return
    }

    db.run(query, params, function(err) {
      if (err) {
        console.error('Database query error:', err.message)
        reject(err)
        return
      }
      resolve({ id: this.lastID, changes: this.changes })
    })
  })
}

// Helper function to get single row
export const getQuery = (query, params = []) => {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Database not initialized'))
      return
    }

    db.get(query, params, (err, row) => {
      if (err) {
        console.error('Database query error:', err.message)
        reject(err)
        return
      }
      resolve(row)
    })
  })
}

// Helper function to get multiple rows
export const allQuery = (query, params = []) => {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Database not initialized'))
      return
    }

    db.all(query, params, (err, rows) => {
      if (err) {
        console.error('Database query error:', err.message)
        reject(err)
        return
      }
      resolve(rows)
    })
  })
}

// Get database instance
export const getDatabase = () => {
  return db
}