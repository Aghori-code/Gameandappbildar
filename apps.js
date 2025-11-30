import express from 'express'
import { body, query, param, validationResult } from 'express-validator'
import multer from 'multer'
import path from 'path'
import fs from 'fs/promises'
import { fileURLToPath } from 'url'
import { runQuery, getQuery, allQuery } from '../config/database.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Configure multer for file uploads
const storage = multer.diskStorage({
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
})

const upload = multer({
  storage,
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
})

// Create app/game
router.post('/', authenticateToken, upload.fields([
  { name: 'files', maxCount: 10 },
  { name: 'thumbnail', maxCount: 1 }
]), [
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be 1-100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be 10-2000 characters'),
  body('type')
    .isIn(['app', 'game', 'tool', 'utility'])
    .withMessage('Invalid type'),
  body('category')
    .isIn(['productivity', 'entertainment', 'education', 'social', 'business', 'utilities', 'games'])
    .withMessage('Invalid category'),
  body('version')
    .optional()
    .matches(/^\d+\.\d+\.\d+$/)
    .withMessage('Version must be in format x.y.z'),
  body('tags')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Tags too long')
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const { title, description, type, category, version = '1.0.0', tags } = req.body
    const files = req.files?.files || []
    const thumbnail = req.files?.thumbnail?.[0]

    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one file required है'
      })
    }

    // Save files info
    const mainFile = files[0]
    const filePath = `/uploads/files/${mainFile.filename}`
    const fileSize = mainFile.size

    // Save thumbnail path if uploaded
    let thumbnailPath = null
    if (thumbnail) {
      thumbnailPath = `/uploads/files/${thumbnail.filename}`
    }

    // Create app in database
    const result = await runQuery(
      `INSERT INTO apps (user_id, title, description, type, category, version, tags, file_path, file_size, thumbnail_path, is_published) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        req.user.id,
        title,
        description,
        type,
        category,
        version,
        tags || null,
        filePath,
        fileSize,
        thumbnailPath
      ]
    )

    // Save file upload records
    for (const file of files) {
      await runQuery(
        'INSERT INTO file_uploads (app_id, original_name, filename, mimetype, size) VALUES (?, ?, ?, ?, ?)',
        [result.id, file.originalname, file.filename, file.mimetype, file.size]
      )
    }

    // Get created app
    const app = await getQuery(
      `SELECT a.*, u.name as creator_name 
       FROM apps a 
       JOIN users u ON a.user_id = u.id 
       WHERE a.id = ?`,
      [result.id]
    )

    res.status(201).json({
      success: true,
      message: 'App successfully upload हो गया',
      data: app
    })

  } catch (error) {
    console.error('App creation error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error during app creation'
    })
  }
})

// Get all apps (public)
router.get('/', [
  query('search')
    .optional()
    .trim(),
  query('type')
    .optional()
    .isIn(['app', 'game', 'tool', 'utility']),
  query('category')
    .optional()
    .isIn(['productivity', 'entertainment', 'education', 'social', 'business', 'utilities', 'games']),
  query('page')
    .optional()
    .isInt({ min: 1 }),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const { search, type, category, page = 1, limit = 20 } = req.query
    const offset = (page - 1) * limit

    let whereClause = 'WHERE a.is_published = 1'
    let params = []

    if (search) {
      whereClause += ' AND (a.title LIKE ? OR a.description LIKE ? OR a.tags LIKE ?)'
      const searchParam = `%${search}%`
      params.push(searchParam, searchParam, searchParam)
    }

    if (type) {
      whereClause += ' AND a.type = ?'
      params.push(type)
    }

    if (category) {
      whereClause += ' AND a.category = ?'
      params.push(category)
    }

    // Get apps
    const apps = await allQuery(
      `SELECT a.*, u.name as creator_name 
       FROM apps a 
       JOIN users u ON a.user_id = u.id 
       ${whereClause}
       ORDER BY a.created_at DESC 
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    )

    // Get total count for pagination
    const countResult = await getQuery(
      `SELECT COUNT(*) as total 
       FROM apps a 
       ${whereClause}`,
      params
    )

    res.json({
      success: true,
      data: apps,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult.total,
        pages: Math.ceil(countResult.total / limit)
      }
    })

  } catch (error) {
    console.error('Get apps error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while fetching apps'
    })
  }
})

// Get single app
router.get('/:id', [
  param('id').isInt().withMessage('Invalid app ID')
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const app = await getQuery(
      `SELECT a.*, u.name as creator_name 
       FROM apps a 
       JOIN users u ON a.user_id = u.id 
       WHERE a.id = ?`,
      [req.params.id]
    )

    if (!app) {
      return res.status(404).json({
        success: false,
        message: 'App not found'
      })
    }

    res.json({
      success: true,
      data: app
    })

  } catch (error) {
    console.error('Get app error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while fetching app'
    })
  }
})

// Update app (owner only)
router.put('/:id', authenticateToken, [
  param('id').isInt(),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 }),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 }),
  body('type')
    .optional()
    .isIn(['app', 'game', 'tool', 'utility']),
  body('category')
    .optional()
    .isIn(['productivity', 'entertainment', 'education', 'social', 'business', 'utilities', 'games']),
  body('version')
    .optional()
    .matches(/^\d+\.\d+\.\d+$/),
  body('tags')
    .optional()
    .isLength({ max: 200 })
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    // Check if app exists and belongs to user
    const existingApp = await getQuery(
      'SELECT * FROM apps WHERE id = ?',
      [req.params.id]
    )

    if (!existingApp) {
      return res.status(404).json({
        success: false,
        message: 'App not found'
      })
    }

    if (existingApp.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this app'
      })
    }

    // Build update query
    const updateFields = []
    const updateValues = []

    const allowedFields = ['title', 'description', 'type', 'category', 'version', 'tags']
    
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateFields.push(`${field} = ?`)
        updateValues.push(req.body[field])
      }
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      })
    }

    updateValues.push(req.params.id)

    await runQuery(
      `UPDATE apps SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      updateValues
    )

    // Get updated app
    const updatedApp = await getQuery(
      `SELECT a.*, u.name as creator_name 
       FROM apps a 
       JOIN users u ON a.user_id = u.id 
       WHERE a.id = ?`,
      [req.params.id]
    )

    res.json({
      success: true,
      message: 'App updated successfully',
      data: updatedApp
    })

  } catch (error) {
    console.error('Update app error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while updating app'
    })
  }
})

// Toggle publish status
router.patch('/:id/publish', authenticateToken, [
  param('id').isInt(),
  body('is_published').isBoolean().withMessage('is_published must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const { is_published } = req.body

    // Check if app exists and belongs to user
    const existingApp = await getQuery(
      'SELECT * FROM apps WHERE id = ?',
      [req.params.id]
    )

    if (!existingApp) {
      return res.status(404).json({
        success: false,
        message: 'App not found'
      })
    }

    if (existingApp.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this app'
      })
    }

    await runQuery(
      'UPDATE apps SET is_published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [is_published, req.params.id]
    )

    // Get updated app
    const updatedApp = await getQuery(
      `SELECT a.*, u.name as creator_name 
       FROM apps a 
       JOIN users u ON a.user_id = u.id 
       WHERE a.id = ?`,
      [req.params.id]
    )

    res.json({
      success: true,
      message: `App ${is_published ? 'published' : 'unpublished'} successfully`,
      data: updatedApp
    })

  } catch (error) {
    console.error('Publish toggle error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while updating publish status'
    })
  }
})

// Delete app
router.delete('/:id', authenticateToken, [
  param('id').isInt()
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    // Check if app exists and belongs to user
    const existingApp = await getQuery(
      'SELECT * FROM apps WHERE id = ?',
      [req.params.id]
    )

    if (!existingApp) {
      return res.status(404).json({
        success: false,
        message: 'App not found'
      })
    }

    if (existingApp.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this app'
      })
    }

    // Delete files from disk
    if (existingApp.file_path) {
      try {
        const filePath = path.join(__dirname, '..', existingApp.file_path)
        await fs.unlink(filePath)
      } catch (error) {
        console.warn('Could not delete file:', error.message)
      }
    }

    if (existingApp.thumbnail_path) {
      try {
        const thumbnailPath = path.join(__dirname, '..', existingApp.thumbnail_path)
        await fs.unlink(thumbnailPath)
      } catch (error) {
        console.warn('Could not delete thumbnail:', error.message)
      }
    }

    // Delete app (CASCADE will handle related records)
    await runQuery('DELETE FROM apps WHERE id = ?', [req.params.id])

    res.json({
      success: true,
      message: 'App deleted successfully'
    })

  } catch (error) {
    console.error('Delete app error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while deleting app'
    })
  }
})

// Download app
router.get('/:id/download', authenticateToken, async (req, res) => {
  try {
    // Get app details
    const app = await getQuery(
      'SELECT * FROM apps WHERE id = ? AND is_published = 1',
      [req.params.id]
    )

    if (!app) {
      return res.status(404).json({
        success: false,
        message: 'App not found या not published'
      })
    }

    // Get file info
    const fileInfo = await getQuery(
      'SELECT * FROM file_uploads WHERE app_id = ? ORDER BY uploaded_at LIMIT 1',
      [req.params.id]
    )

    if (!fileInfo) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      })
    }

    const filePath = path.join(__dirname, '..', fileInfo.filename.startsWith('/uploads') ? fileInfo.filename : `/uploads/files/${fileInfo.filename}`)

    // Check if file exists
    try {
      await fs.access(filePath)
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      })
    }

    // Record download
    await runQuery(
      'INSERT INTO downloads (app_id, user_id, ip_address) VALUES (?, ?, ?)',
      [req.params.id, req.user.id, req.ip]
    )

    // Update download count
    await runQuery(
      'UPDATE apps SET downloads = downloads + 1 WHERE id = ?',
      [req.params.id]
    )

    // Set headers for file download
    res.setHeader('Content-Disposition', `attachment; filename="${fileInfo.original_name}"`)
    res.setHeader('Content-Type', fileInfo.mimetype)
    res.setHeader('Content-Length', fileInfo.size)

    // Send file
    res.sendFile(filePath)

  } catch (error) {
    console.error('Download error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error during download'
    })
  }
})

export default router