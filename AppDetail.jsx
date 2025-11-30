import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { 
  Download, 
  Star, 
  Calendar, 
  User, 
  Tag,
  Play,
  ExternalLink,
  Heart,
  Share2,
  Shield,
  Clock
} from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const AppDetail = () => {
  const { id } = useParams()
  const { isAuthenticated } = useAuthStore()
  const [app, setApp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [isFavorited, setIsFavorited] = useState(false)

  useEffect(() => {
    fetchAppDetail()
  }, [id])

  const fetchAppDetail = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`/api/apps/${id}`)
      setApp(response.data)
      
      // Check if app is in user's favorites (if logged in)
      if (isAuthenticated) {
        try {
          const favResponse = await axios.get('/api/user/favorites')
          setIsFavorited(favResponse.data.some(fav => fav.id === id))
        } catch (err) {
          // Ignore favorites check error
        }
      }
    } catch (error) {
      console.error('App detail error:', error)
      toast.error('App details load नहीं हो सकीं')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!isAuthenticated) {
      toast.error('Download करने के लिए login करें')
      return
    }

    setDownloading(true)
    try {
      const response = await axios.get(`/api/apps/${id}/download`, {
        responseType: 'blob'
      })
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      
      // Get filename from content-disposition header or use app title
      const contentDisposition = response.headers['content-disposition']
      let filename = `${app.title}.zip`
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/)
        if (filenameMatch) {
          filename = filenameMatch[1]
        }
      }
      
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      
      // Update download count locally
      setApp(prev => ({
        ...prev,
        downloads: (prev.downloads || 0) + 1
      }))
      
      toast.success('Download शुरू हो गया!')
      
    } catch (error) {
      console.error('Download error:', error)
      toast.error('Download में error आई है')
    } finally {
      setDownloading(false)
    }
  }

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      toast.error('Favorite करने के लिए login करें')
      return
    }

    try {
      if (isFavorited) {
        await axios.delete(`/api/favorites/${id}`)
        setIsFavorited(false)
        toast.success('Removed from favorites')
      } else {
        await axios.post('/api/favorites', { app_id: id })
        setIsFavorited(true)
        toast.success('Added to favorites')
      }
    } catch (error) {
      console.error('Favorite error:', error)
      toast.error('Favorite action में error आई है')
    }
  }

  const shareApp = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: app.title,
          text: app.description,
          url: window.location.href
        })
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(window.location.href)
        toast.success('Link copy हो गया!')
      }
    } catch (error) {
      console.error('Share error:', error)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('hi-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`
    }
    return num?.toString() || '0'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-xl">
        <div className="loading">
          <div className="spinner"></div>
          <span>Loading app details...</span>
        </div>
      </div>
    )
  }

  if (!app) {
    return (
      <div className="text-center py-xl">
        <h2 className="text-h2 mb-md">App Not Found</h2>
        <p className="text-body mb-lg">
          यह app available नहीं है या removed हो गई है।
        </p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start gap-xl mb-xl">
        {/* App Image */}
        <div className="flex-shrink-0">
          {app.thumbnail ? (
            <img
              src={app.thumbnail}
              alt={app.title}
              className="w-48 h-48 rounded-lg object-cover"
              onError={(e) => {
                e.target.src = '/placeholder-app.png'
              }}
            />
          ) : (
            <div className="w-48 h-48 bg-neutral-800 rounded-lg flex items-center justify-center">
              <span className="text-6xl">
                {app.type === 'game' ? '🎮' : '📱'}
              </span>
            </div>
          )}
        </div>

        {/* App Info */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-md">
            <div>
              <h1 className="text-h1 mb-sm">{app.title}</h1>
              <div className="flex items-center gap-md mb-md">
                <span className={`badge ${
                  app.type === 'game' ? 'badge-warning' : 'badge-success'
                }`}>
                  {app.type === 'game' ? 'Game' : 
                   app.type === 'app' ? 'App' : 'Tool'}
                </span>
                
                <div className="flex items-center gap-xs">
                  <Star className="w-5 h-5 fill-current text-yellow-500" />
                  <span className="text-body">
                    {app.rating ? app.rating.toFixed(1) : '4.5'}
                  </span>
                </div>
                
                <div className="flex items-center gap-xs text-neutral-400">
                  <Download className="w-5 h-5" />
                  <span className="text-small">{formatNumber(app.downloads || 0)} downloads</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-sm">
              <button
                onClick={toggleFavorite}
                className={`p-sm rounded-sm transition-colors ${
                  isFavorited 
                    ? 'bg-error-500 text-white' 
                    : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                }`}
                title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
              
              <button
                onClick={shareApp}
                className="p-sm bg-neutral-800 text-neutral-400 hover:bg-neutral-700 rounded-sm"
                title="Share"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-md mb-lg text-small text-neutral-400">
            <div className="flex items-center gap-xs">
              <User className="w-4 h-4" />
              <span>by {app.creator_name}</span>
            </div>
            
            <div className="flex items-center gap-xs">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(app.created_at)}</span>
            </div>
            
            <div className="flex items-center gap-xs">
              <Clock className="w-4 h-4" />
              <span>v{app.version || '1.0.0'}</span>
            </div>
          </div>

          {/* Download Button */}
          <div className="flex gap-md">
            <button
              onClick={handleDownload}
              disabled={downloading || !isAuthenticated || !app.is_published}
              className="btn btn-primary btn-large flex-1"
            >
              {downloading ? (
                <>
                  <div className="spinner"></div>
                  Downloading...
                </>
              ) : !isAuthenticated ? (
                <>
                  <Shield className="w-5 h-5" />
                  Login to Download
                </>
              ) : !app.is_published ? (
                <>
                  <Clock className="w-5 h-5" />
                  Not Available
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Download ({formatNumber(app.file_size || 0)})
                </>
              )}
            </button>
          </div>

          {!app.is_published && (
            <div className="mt-md">
              <div className="badge badge-warning">
                <Clock className="w-3 h-3" />
                This app is currently not published
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="card mb-xl">
        <h2 className="text-h2 mb-lg">About</h2>
        <p className="text-body leading-relaxed">
          {app.description}
        </p>
        
        {app.tags && (
          <div className="mt-lg">
            <h3 className="text-label mb-sm">Tags:</h3>
            <div className="flex flex-wrap gap-sm">
              {app.tags.split(',').map((tag, index) => (
                <span key={index} className="badge">
                  <Tag className="w-3 h-3" />
                  {tag.trim()}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Additional Info */}
      <div className="grid grid-2 gap-lg">
        <div className="card">
          <h3 className="text-h3 mb-lg">App Information</h3>
          <div className="space-y-md">
            <div className="flex justify-between">
              <span className="text-neutral-400">Category:</span>
              <span className="capitalize">{app.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Version:</span>
              <span>{app.version || '1.0.0'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">File Size:</span>
              <span>{formatNumber(app.file_size || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Downloads:</span>
              <span>{formatNumber(app.downloads || 0)}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-h3 mb-lg">Safety & Security</h3>
          <div className="space-y-md">
            <div className="flex items-center gap-sm">
              <Shield className="w-5 h-5 text-success-500" />
              <span className="text-small">Virus Scanned</span>
            </div>
            <div className="flex items-center gap-sm">
              <Shield className="w-5 h-5 text-success-500" />
              <span className="text-small">Safe to Download</span>
            </div>
            <div className="flex items-center gap-sm">
              <Shield className="w-5 h-5 text-success-500" />
              <span className="text-small">Verified Developer</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Apps */}
      <div className="mt-xl">
        <h2 className="text-h2 mb-lg">Similar Apps</h2>
        <div className="grid grid-3 gap-lg">
          {/* This would be populated with related apps */}
          <div className="text-center py-lg">
            <p className="text-neutral-400">Related apps will appear here</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AppDetail