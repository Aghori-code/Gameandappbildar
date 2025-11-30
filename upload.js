import express from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs/promises'
import { fileURLToPath } from 'url'
import { runQuery, getQuery } from '../config/database.js'

const router = express.Router()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Configure multer for thumbnail uploads
const thumbnailStorage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/thumbnails')
    try {
      await fs.mkdir(uploadDir, { recursive: true })
      cb(null, uploadDir)
    } catch (error) {
      cb(error)
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    const ext = path.extname(file.originalname)
    cb(null, 'thumb-' + uniqueSuffix + ext)
  }
})

const thumbnailUpload = multer({
  storage: thumbnailStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, WebP images allowed.'))
    }
  }
})

// Upload thumbnail for existing app
router.post('/thumbnail/:appId', thumbnailUpload.single('thumbnail'), async (req, res) => {
  try {
    const appId = parseInt(req.params.appId)

    if (isNaN(appId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid app ID'
      })
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Thumbnail file required है'
      })
    }

    // Check if app exists and belongs to user
    const existingApp = await getQuery(
      'SELECT * FROM apps WHERE id = ? AND user_id = ?',
      [appId, req.user.id]
    )

    if (!existingApp) {
      return res.status(404).json({
        success: false,
        message: 'App not found या not authorized'
      })
    }

    // Delete old thumbnail if exists
    if (existingApp.thumbnail_path) {
      try {
        const oldThumbnailPath = path.join(__dirname, '..', existingApp.thumbnail_path)
        await fs.unlink(oldThumbnailPath)
      } catch (error) {
        console.warn('Could not delete old thumbnail:', error.message)
      }
    }

    // Update app with new thumbnail
    const thumbnailPath = `/uploads/thumbnails/${req.file.filename}`
    
    await runQuery(
      'UPDATE apps SET thumbnail_path = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [thumbnailPath, appId]
    )

    res.json({
      success: true,
      message: 'Thumbnail uploaded successfully',
      data: {
        thumbnail_path: thumbnailPath,
        filename: req.file.filename
      }
    })

  } catch (error) {
    console.error('Thumbnail upload error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error during thumbnail upload'
    })
  }
})

// Upload additional files for existing app
router.post('/files/:appId', multer({
  storage: multer.diskStorage({
    destination: async (req, file, cb) => {
      const uploadDir = path.join(__dirname, '../uploads/files')
      try {
        await fs.mkdir(uploadDir, { recursive: true })
        cb(null, uploadDir)
      } catch (error) {
        cb(error)
      }
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
      const ext = path.extname(file.originalname)
      cb(null, file.fieldname + '-' + uniqueSuffix + ext)
    }
  }),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/zip',
      'application/x-zip-compressed',
      'application/x-msdownload',
      'application/x-deb',
      'application/x-rpm',
      'application/vnd.android.package-archive',
      'application/x-dmg',
      'application/x-msi'
    ]
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type. Only ZIP, EXE, APK, DMG, MSI files allowed.'))
    }
  }
}).array('files', 10), async (req, res) => {
  try {
    const appId = parseInt(req.params.appId)

    if (isNaN(appId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid app ID'
      })
    }

    const files = req.files || []

    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one file required है'
      })
    }

    // Check if app exists and belongs to user
    const existingApp = await getQuery(
      'SELECT * FROM apps WHERE id = ? AND user_id = ?',
      [appId, req.user.id]
    )

    if (!existingApp) {
      return res.status(404).json({
        success: false,
        message: 'App not found या not authorized'
      })
    }

    // Save file upload records
    const savedFiles = []
    for (const file of files) {
      const result = await runQuery(
        'INSERT INTO file_uploads (app_id, original_name, filename, mimetype, size) VALUES (?, ?, ?, ?, ?)',
        [appId, file.originalname, file.filename, file.mimetype, file.size]
      )
      
      savedFiles.push({
        id: result.id,
        original_name: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size
      })
    }

    res.json({
      success: true,
      message: `${files.length} file(s) uploaded successfully`,
      data: savedFiles
    })

  } catch (error) {
    console.error('File upload error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error during file upload'
    })
  }
})

// Get upload status/info
router.get('/status/:appId', async (req, res) => {
  try {
    const appId = parseInt(req.params.appId)

    if (isNaN(appId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid app ID'
      })
    }

    // Check if app exists and belongs to user
    const app = await getQuery(
      'SELECT id, title, file_path, file_size, thumbnail_path FROM apps WHERE id = ? AND user_id = ?',
      [appId, req.user.id]
    )

    if (!app) {
      return res.status(404).json({
        success: false,
        message: 'App not found या not authorized'
      })
    }

    // Get uploaded files info
    const files = await getQuery(
      'SELECT COUNT(*) as file_count, SUM(size) as total_size FROM file_uploads WHERE app_id = ?',
      [appId]
    )

    res.json({
      success: true,
      data: {
        app,
        files: {
          count: files.file_count || 0,
          total_size: files.total_size || 0
        }
      }
    })

  } catch (error) {
    console.error('Upload status error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while fetching upload status'
    })
  }
})

// Delete uploaded file
router.delete('/files/:fileId', async (req, res) => {
  try {
    const fileId = parseInt(req.params.fileId)

    if (isNaN(fileId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file ID'
      })
    }

    // Get file info with app validation
    const fileInfo = await getQuery(
      `SELECT fu.*, a.user_id 
       FROM file_uploads fu 
       JOIN apps a ON fu.app_id = a.id 
       WHERE fu.id = ?`,
      [fileId]
    )

    if (!fileInfo) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      })
    }

    if (fileInfo.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this file'
      })
    }

    // Delete file from disk
    try {
      const filePath = path.join(__dirname, '../uploads/files', fileInfo.filename)
      await fs.unlink(filePath)
    } catch (error) {
      console.warn('Could not delete file from disk:', error.message)
    }

    // Delete from database
    await runQuery('DELETE FROM file_uploads WHERE id = ?', [fileId])

    res.json({
      success: true,
      message: 'File deleted successfully'
    })

  } catch (error) {
    console.error('Delete file error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while deleting file'
    })
  }
})

export default router