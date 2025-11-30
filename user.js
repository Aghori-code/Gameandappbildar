import express from 'express'
import { runQuery, getQuery, allQuery } from '../config/database.js'

const router = express.Router()

// Get user's apps
router.get('/apps', async (req, res) => {
  try {
    const apps = await allQuery(
      `SELECT a.*, u.name as creator_name 
       FROM apps a 
       JOIN users u ON a.user_id = u.id 
       WHERE a.user_id = ? 
       ORDER BY a.created_at DESC`,
      [req.user.id]
    )

    res.json({
      success: true,
      data: apps
    })

  } catch (error) {
    console.error('Get user apps error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user apps'
    })
  }
})

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    const user = await getQuery(
      'SELECT id, name, email, created_at FROM users WHERE id = ?',
      [req.user.id]
    )

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Get stats
    const stats = await getQuery(
      `SELECT 
         COUNT(*) as total_apps,
         SUM(CASE WHEN is_published = 1 THEN 1 ELSE 0 END) as published_apps,
         SUM(downloads) as total_downloads,
         AVG(rating) as avg_rating
       FROM apps 
       WHERE user_id = ?`,
      [req.user.id]
    )

    res.json({
      success: true,
      data: {
        user,
        stats
      }
    })

  } catch (error) {
    console.error('Get user profile error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while fetching profile'
    })
  }
})

// Update user profile
router.put('/profile', async (req, res) => {
  try {
    const { name, email } = req.body

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email required हैं'
      })
    }

    // Check if email is already taken by another user
    const existingUser = await getQuery(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [email, req.user.id]
    )

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already taken है'
      })
    }

    await runQuery(
      'UPDATE users SET name = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, email, req.user.id]
    )

    // Get updated user
    const updatedUser = await getQuery(
      'SELECT id, name, email, created_at FROM users WHERE id = ?',
      [req.user.id]
    )

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    })

  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while updating profile'
    })
  }
})

// Get user's favorites
router.get('/favorites', async (req, res) => {
  try {
    const favorites = await allQuery(
      `SELECT a.*, u.name as creator_name, f.created_at as favorited_at
       FROM favorites f
       JOIN apps a ON f.app_id = a.id
       JOIN users u ON a.user_id = u.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [req.user.id]
    )

    res.json({
      success: true,
      data: favorites
    })

  } catch (error) {
    console.error('Get favorites error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while fetching favorites'
    })
  }
})

// Add to favorites
router.post('/favorites', async (req, res) => {
  try {
    const { app_id } = req.body

    if (!app_id) {
      return res.status(400).json({
        success: false,
        message: 'App ID required है'
      })
    }

    // Check if app exists and is published
    const app = await getQuery(
      'SELECT id FROM apps WHERE id = ? AND is_published = 1',
      [app_id]
    )

    if (!app) {
      return res.status(404).json({
        success: false,
        message: 'App not found या not published'
      })
    }

    // Check if already favorited
    const existingFavorite = await getQuery(
      'SELECT id FROM favorites WHERE user_id = ? AND app_id = ?',
      [req.user.id, app_id]
    )

    if (existingFavorite) {
      return res.status(409).json({
        success: false,
        message: 'Already in favorites'
      })
    }

    await runQuery(
      'INSERT INTO favorites (user_id, app_id) VALUES (?, ?)',
      [req.user.id, app_id]
    )

    res.json({
      success: true,
      message: 'Added to favorites'
    })

  } catch (error) {
    console.error('Add favorite error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while adding to favorites'
    })
  }
})

// Remove from favorites
router.delete('/favorites/:app_id', async (req, res) => {
  try {
    const app_id = parseInt(req.params.app_id)

    if (isNaN(app_id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid app ID'
      })
    }

    await runQuery(
      'DELETE FROM favorites WHERE user_id = ? AND app_id = ?',
      [req.user.id, app_id]
    )

    res.json({
      success: true,
      message: 'Removed from favorites'
    })

  } catch (error) {
    console.error('Remove favorite error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while removing from favorites'
    })
  }
})

// Get download history
router.get('/downloads', async (req, res) => {
  try {
    const downloads = await allQuery(
      `SELECT d.*, a.title, a.type, a.category, u.name as creator_name
       FROM downloads d
       JOIN apps a ON d.app_id = a.id
       JOIN users u ON a.user_id = u.id
       WHERE d.user_id = ?
       ORDER BY d.downloaded_at DESC
       LIMIT 100`,
      [req.user.id]
    )

    res.json({
      success: true,
      data: downloads
    })

  } catch (error) {
    console.error('Get downloads error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while fetching downloads'
    })
  }
})

// Get user dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    // Basic stats
    const stats = await getQuery(
      `SELECT 
         COUNT(*) as total_apps,
         SUM(CASE WHEN is_published = 1 THEN 1 ELSE 0 END) as published_apps,
         SUM(CASE WHEN is_published = 0 THEN 1 ELSE 0 END) as draft_apps,
         SUM(downloads) as total_downloads,
         AVG(rating) as avg_rating,
         COUNT(CASE WHEN created_at >= date('now', '-30 days') THEN 1 END) as recent_apps
       FROM apps 
       WHERE user_id = ?`,
      [req.user.id]
    )

    // Recent downloads (last 30 days)
    const recentDownloads = await getQuery(
      `SELECT COUNT(*) as downloads_last_30_days
       FROM downloads d
       JOIN apps a ON d.app_id = a.id
       WHERE a.user_id = ? AND d.downloaded_at >= date('now', '-30 days')`,
      [req.user.id]
    )

    // Top performing apps
    const topApps = await allQuery(
      `SELECT id, title, type, downloads, rating, created_at
       FROM apps 
       WHERE user_id = ? AND is_published = 1
       ORDER BY downloads DESC
       LIMIT 5`,
      [req.user.id]
    )

    // Monthly stats for the last 6 months
    const monthlyStats = await allQuery(
      `SELECT 
         strftime('%Y-%m', created_at) as month,
         COUNT(*) as apps_created,
         SUM(downloads) as downloads
       FROM apps 
       WHERE user_id = ? AND created_at >= date('now', '-6 months')
       GROUP BY strftime('%Y-%m', created_at)
       ORDER BY month DESC`,
      [req.user.id]
    )

    res.json({
      success: true,
      data: {
        stats: {
          ...stats,
          downloads_last_30_days: recentDownloads.downloads_last_30_days
        },
        top_apps: topApps,
        monthly_stats: monthlyStats
      }
    })

  } catch (error) {
    console.error('Get dashboard error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard data'
    })
  }
})

export default router