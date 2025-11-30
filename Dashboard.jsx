import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff, 
  Download,
  BarChart3,
  Calendar,
  Star
} from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const Dashboard = () => {
  const { user } = useAuthStore()
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalApps: 0,
    totalDownloads: 0,
    publishedApps: 0,
    avgRating: 0
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch user's apps
      const appsResponse = await axios.get('/api/user/apps')
      setApps(appsResponse.data.apps || [])
      
      // Calculate stats
      const appsData = appsResponse.data.apps || []
      const totalDownloads = appsData.reduce((sum, app) => sum + (app.downloads || 0), 0)
      const publishedApps = appsData.filter(app => app.is_published).length
      const avgRating = appsData.length > 0 
        ? appsData.reduce((sum, app) => sum + (app.rating || 0), 0) / appsData.length 
        : 0

      setStats({
        totalApps: appsData.length,
        totalDownloads,
        publishedApps,
        avgRating: Math.round(avgRating * 10) / 10
      })
      
    } catch (error) {
      console.error('Dashboard error:', error)
      toast.error('Dashboard data load नहीं हो सका')
    } finally {
      setLoading(false)
    }
  }

  const togglePublishStatus = async (appId, currentStatus) => {
    try {
      await axios.patch(`/api/apps/${appId}/publish`, {
        is_published: !currentStatus
      })
      
      setApps(prev => prev.map(app => 
        app.id === appId 
          ? { ...app, is_published: !currentStatus }
          : app
      ))
      
      toast.success(currentStatus ? 'App unpublished' : 'App published')
      fetchDashboardData() // Refresh stats
    } catch (error) {
      console.error('Publish toggle error:', error)
      toast.error('Status update में error आई')
    }
  }

  const deleteApp = async (appId) => {
    if (!window.confirm('क्या आप sure हैं कि इस app को delete करना चाहते हैं?')) {
      return
    }

    try {
      await axios.delete(`/api/apps/${appId}`)
      setApps(prev => prev.filter(app => app.id !== appId))
      toast.success('App successfully delete हो गया')
      fetchDashboardData() // Refresh stats
    } catch (error) {
      console.error('Delete error:', error)
      toast.error('App delete नहीं हो सका')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('hi-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`
    }
    return num.toString()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-xl">
        <div className="loading">
          <div className="spinner"></div>
          <span>Loading dashboard...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-xl">
        <div>
          <h1 className="text-h1 mb-sm">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-body">
            अपने creative projects को manage करें और नए apps/games upload करें।
          </p>
        </div>
        <Link to="/upload" className="btn btn-primary btn-large">
          <Plus className="w-5 h-5" />
          New Upload
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-4 gap-lg mb-xl">
        <div className="card text-center">
          <div className="flex justify-center mb-sm">
            <BarChart3 className="w-8 h-8 text-primary-500" />
          </div>
          <div className="text-h3 text-primary-500 mb-xs">{stats.totalApps}</div>
          <div className="text-small">Total Apps</div>
        </div>

        <div className="card text-center">
          <div className="flex justify-center mb-sm">
            <Eye className="w-8 h-8 text-success-500" />
          </div>
          <div className="text-h3 text-success-500 mb-xs">{stats.publishedApps}</div>
          <div className="text-small">Published</div>
        </div>

        <div className="card text-center">
          <div className="flex justify-center mb-sm">
            <Download className="w-8 h-8 text-warning-500" />
          </div>
          <div className="text-h3 text-warning-500 mb-xs">{formatNumber(stats.totalDownloads)}</div>
          <div className="text-small">Total Downloads</div>
        </div>

        <div className="card text-center">
          <div className="flex justify-center mb-sm">
            <Star className="w-8 h-8 text-yellow-500" />
          </div>
          <div className="text-h3 text-yellow-500 mb-xs">{stats.avgRating}★</div>
          <div className="text-small">Avg Rating</div>
        </div>
      </div>

      {/* Apps List */}
      <div className="card">
        <div className="flex items-center justify-between mb-lg">
          <h2 className="text-h2">My Apps & Games</h2>
          <div className="text-small text-neutral-400">
            {apps.length} items
          </div>
        </div>

        {apps.length === 0 ? (
          <div className="text-center py-xl">
            <div className="mb-lg">
              <div className="w-24 h-24 mx-auto mb-md bg-neutral-800 rounded-full flex items-center justify-center">
                <Plus className="w-12 h-12 text-neutral-400" />
              </div>
              <h3 className="text-h3 mb-md">अभी तक कोई apps नहीं हैं</h3>
              <p className="text-body mb-lg">
                अपना पहला app या game upload करके शुरुआत करें।
              </p>
              <Link to="/upload" className="btn btn-primary">
                <Plus className="w-5 h-5" />
                Upload करें
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-800">
                  <th className="text-left py-md text-small font-medium text-neutral-400">App</th>
                  <th className="text-left py-md text-small font-medium text-neutral-400">Type</th>
                  <th className="text-left py-md text-small font-medium text-neutral-400">Status</th>
                  <th className="text-left py-md text-small font-medium text-neutral-400">Downloads</th>
                  <th className="text-left py-md text-small font-medium text-neutral-400">Rating</th>
                  <th className="text-left py-md text-small font-medium text-neutral-400">Created</th>
                  <th className="text-left py-md text-small font-medium text-neutral-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((app) => (
                  <tr key={app.id} className="border-b border-neutral-800 hover:bg-neutral-800/50">
                    <td className="py-md">
                      <div className="flex items-center gap-md">
                        {app.thumbnail ? (
                          <img
                            src={app.thumbnail}
                            alt={app.title}
                            className="w-12 h-12 rounded object-cover"
                            onError={(e) => {
                              e.target.src = '/placeholder-app.png'
                            }}
                          />
                        ) : (
                          <div className="w-12 h-12 bg-neutral-800 rounded flex items-center justify-center">
                            <span className="text-neutral-400 text-xl">
                              {app.type === 'game' ? '🎮' : '📱'}
                            </span>
                          </div>
                        )}
                        <div>
                          <div className="text-body font-medium">{app.title}</div>
                          <div className="text-small text-neutral-400 truncate max-w-xs">
                            {app.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-md">
                      <span className={`badge ${
                        app.type === 'game' ? 'badge-warning' : 'badge-success'
                      }`}>
                        {app.type === 'game' ? 'Game' : 
                         app.type === 'app' ? 'App' : 'Tool'}
                      </span>
                    </td>
                    <td className="py-md">
                      {app.is_published ? (
                        <span className="badge badge-success">
                          <Eye className="w-3 h-3" />
                          Published
                        </span>
                      ) : (
                        <span className="badge badge-warning">
                          <EyeOff className="w-3 h-3" />
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="py-md text-small">
                      {formatNumber(app.downloads || 0)}
                    </td>
                    <td className="py-md text-small">
                      <div className="flex items-center gap-xs">
                        <Star className="w-4 h-4 fill-current text-yellow-500" />
                        {app.rating ? app.rating.toFixed(1) : '4.5'}
                      </div>
                    </td>
                    <td className="py-md text-small">
                      <div className="flex items-center gap-xs">
                        <Calendar className="w-4 h-4 text-neutral-400" />
                        {formatDate(app.created_at)}
                      </div>
                    </td>
                    <td className="py-md">
                      <div className="flex items-center gap-sm">
                        <Link
                          to={`/app/${app.id}`}
                          className="p-sm hover:bg-neutral-700 rounded-sm"
                          title="View"
                        >
                          <Eye className="w-4 h-4 text-neutral-400" />
                        </Link>
                        
                        <button
                          onClick={() => togglePublishStatus(app.id, app.is_published)}
                          className="p-sm hover:bg-neutral-700 rounded-sm"
                          title={app.is_published ? 'Unpublish' : 'Publish'}
                        >
                          {app.is_published ? (
                            <EyeOff className="w-4 h-4 text-neutral-400" />
                          ) : (
                            <Eye className="w-4 h-4 text-neutral-400" />
                          )}
                        </button>
                        
                        <button
                          onClick={() => deleteApp(app.id)}
                          className="p-sm hover:bg-neutral-700 rounded-sm"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-error-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard