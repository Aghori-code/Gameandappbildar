import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Download, Eye, Star, Clock } from 'lucide-react'
import axios from 'axios'

const AppGrid = ({ searchQuery, filterType }) => {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchApps()
  }, [searchQuery, filterType])

  const fetchApps = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (searchQuery) {
        params.append('search', searchQuery)
      }
      
      if (filterType && filterType !== 'all') {
        params.append('type', filterType)
      }

      const response = await axios.get(`/api/apps?${params}`)
      setApps(response.data)
    } catch (err) {
      setError('Failed to fetch apps')
      console.error('Error fetching apps:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('hi-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDownloads = (count) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`
    }
    return count.toString()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-xl">
        <div className="loading">
          <div className="spinner"></div>
          <span>Loading apps...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-xl">
        <p className="text-error-500">{error}</p>
        <button 
          onClick={fetchApps}
          className="btn btn-primary mt-md"
        >
          Retry
        </button>
      </div>
    )
  }

  if (apps.length === 0) {
    return (
      <div className="text-center py-xl">
        <h3 className="text-h3 mb-md">कोई apps नहीं मिलीं</h3>
        <p className="text-body mb-lg">
          {searchQuery || filterType ? 
            'कोई results नहीं मिलीं। अलग search term या filters try करें।' : 
            'अभी तक कोई apps upload नहीं की गई हैं।'
          }
        </p>
        <Link to="/upload" className="btn btn-primary">
          पहला App Upload करें
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-lg">
        <h2 className="text-h2">
          {searchQuery ? 
            `"${searchQuery}" के लिए ${apps.length} results` :
            `Featured Apps & Games (${apps.length})`
          }
        </h2>
      </div>
      
      <div className="grid grid-3 gap-lg">
        {apps.map((app) => (
          <Link
            key={app.id}
            to={`/app/${app.id}`}
            className="app-card group"
          >
            <div className="relative">
              {app.thumbnail ? (
                <img
                  src={app.thumbnail}
                  alt={app.title}
                  className="app-image"
                  onError={(e) => {
                    e.target.src = '/placeholder-app.png'
                  }}
                />
              ) : (
                <div className="app-image bg-neutral-800 flex items-center justify-center">
                  <span className="text-neutral-400 text-4xl">
                    {app.type === 'game' ? '🎮' : '📱'}
                  </span>
                </div>
              )}
              
              {/* Type Badge */}
              <div className="absolute top-sm right-sm">
                <span className={`badge ${
                  app.type === 'game' ? 'badge-warning' : 
                  app.type === 'app' ? 'badge-success' : ''
                }`}>
                  {app.type === 'game' ? 'Game' : 
                   app.type === 'app' ? 'App' : 'Tool'}
                </span>
              </div>
            </div>

            <div className="mt-md">
              <h3 className="app-title group-hover:text-primary-500 transition-colors">
                {app.title}
              </h3>
              
              <p className="app-creator">
                by {app.creator_name}
              </p>
              
              <p className="text-small mb-md line-clamp-2">
                {app.description}
              </p>

              <div className="flex items-center justify-between text-small text-neutral-400">
                <div className="flex items-center gap-sm">
                  <Download className="w-4 h-4" />
                  <span>{formatDownloads(app.downloads || 0)}</span>
                </div>
                
                <div className="flex items-center gap-sm">
                  <Star className="w-4 h-4 fill-current text-warning-500" />
                  <span>{app.rating ? app.rating.toFixed(1) : '4.5'}</span>
                </div>
                
                <div className="flex items-center gap-sm">
                  <Clock className="w-4 h-4" />
                  <span>{formatDate(app.created_at)}</span>
                </div>
              </div>

              {app.is_published ? (
                <div className="flex items-center gap-sm mt-md">
                  <span className="badge badge-success">
                    <Eye className="w-3 h-3" />
                    Published
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-sm mt-md">
                  <span className="badge badge-warning">
                    <Clock className="w-3 h-3" />
                    Draft
                  </span>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default AppGrid