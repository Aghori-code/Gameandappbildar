import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import { 
  Upload, 
  X, 
  File, 
  Image, 
  AlertCircle,
  CheckCircle,
  Play
} from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const UploadForm = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'app',
    category: 'productivity',
    tags: '',
    version: '1.0.0'
  })
  const [files, setFiles] = useState([])
  const [thumbnail, setThumbnail] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDrop = useCallback((acceptedFiles) => {
    setFiles(prev => [...prev, ...acceptedFiles])
  }, [])

  const onThumbnailDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setThumbnail(acceptedFiles[0])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/zip': ['.zip'],
      'application/x-zip-compressed': ['.zip'],
      'application/x-msdownload': ['.exe'],
      'application/x-deb': ['.deb'],
      'application/x-rpm': ['.rpm'],
      'application/vnd.android.package-archive': ['.apk'],
      'application/x-dmg': ['.dmg'],
      'application/x-msi': ['.msi']
    },
    maxSize: 100 * 1024 * 1024, // 100MB
  })

  const { getRootProps: getThumbnailProps, getInputProps: getThumbnailInputProps } = useDropzone({
    onDrop: onThumbnailDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
  })

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const removeThumbnail = () => {
    setThumbnail(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.title || !formData.description || files.length === 0) {
      toast.error('कृपया सभी required fields fill करें')
      return
    }

    setUploading(true)
    setUploadProgress(0)

    try {
      const formDataToSend = new FormData()
      
      // Add form data
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key])
      })

      // Add files
      files.forEach((file, index) => {
        formDataToSend.append('files', file)
      })

      // Add thumbnail if available
      if (thumbnail) {
        formDataToSend.append('thumbnail', thumbnail)
      }

      const response = await axios.post('/api/apps', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          )
          setUploadProgress(progress)
        }
      })

      toast.success('आपका app successfully upload हो गया!')
      navigate('/dashboard')
      
    } catch (error) {
      console.error('Upload error:', error)
      toast.error(error.response?.data?.message || 'Upload में error आई है')
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-xl">
        <h1 className="text-h1 mb-md">Upload Your App/Game</h1>
        <p className="text-body">
          अपना creative project share करें और worldwide audience तक पहुंचाएं।
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-xl">
        {/* Basic Information */}
        <div className="card">
          <h3 className="text-h3 mb-lg">Basic Information</h3>
          
          <div className="grid grid-2 gap-lg">
            <div>
              <label className="text-label mb-sm block">
                Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="input"
                placeholder="Your app/game का नाम"
                required
              />
            </div>

            <div>
              <label className="text-label mb-sm block">
                Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="input"
                required
              >
                <option value="app">Application</option>
                <option value="game">Game</option>
                <option value="tool">Tool</option>
                <option value="utility">Utility</option>
              </select>
            </div>

            <div>
              <label className="text-label mb-sm block">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="input"
                required
              >
                <option value="productivity">Productivity</option>
                <option value="entertainment">Entertainment</option>
                <option value="education">Education</option>
                <option value="social">Social</option>
                <option value="business">Business</option>
                <option value="utilities">Utilities</option>
                <option value="games">Games</option>
              </select>
            </div>

            <div>
              <label className="text-label mb-sm block">
                Version
              </label>
              <input
                type="text"
                value={formData.version}
                onChange={(e) => setFormData({...formData, version: e.target.value})}
                className="input"
                placeholder="1.0.0"
              />
            </div>
          </div>

          <div className="mt-lg">
            <label className="text-label mb-sm block">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="textarea"
              placeholder="आपके app/game का detailed description..."
              rows="4"
              required
            />
          </div>

          <div className="mt-lg">
            <label className="text-label mb-sm block">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({...formData, tags: e.target.value})}
              className="input"
              placeholder="android, game, puzzle, fun"
            />
          </div>
        </div>

        {/* Thumbnail Upload */}
        <div className="card">
          <h3 className="text-h3 mb-lg">Thumbnail/Icon</h3>
          <p className="text-small mb-lg">
            App या game के लिए attractive thumbnail upload करें (optional)
          </p>
          
          {thumbnail ? (
            <div className="flex items-center gap-md">
              <img
                src={URL.createObjectURL(thumbnail)}
                alt="Thumbnail preview"
                className="w-24 h-24 object-cover rounded-sm"
              />
              <div>
                <p className="text-body font-medium">{thumbnail.name}</p>
                <p className="text-small text-neutral-400">
                  {formatFileSize(thumbnail.size)}
                </p>
                <button
                  type="button"
                  onClick={removeThumbnail}
                  className="btn btn-secondary mt-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div
              {...getThumbnailProps()}
              className="upload-area cursor-pointer"
            >
              <input {...getThumbnailInputProps()} />
              <Image className="w-12 h-12 mx-auto mb-md text-neutral-400" />
              <p className="text-h3 mb-sm">Thumbnail Upload करें</p>
              <p className="text-small text-neutral-400 mb-md">
                PNG, JPG, GIF - Max 5MB
              </p>
              <button type="button" className="btn btn-secondary">
                Choose File
              </button>
            </div>
          )}
        </div>

        {/* File Upload */}
        <div className="card">
          <h3 className="text-h3 mb-lg">App/Game Files *</h3>
          <p className="text-small mb-lg">
            आपका main app या game file upload करें
          </p>

          <div
            {...getRootProps()}
            className={`upload-area cursor-pointer ${isDragActive ? 'drag-over' : ''}`}
          >
            <input {...getInputProps()} />
            <Upload className="w-12 h-12 mx-auto mb-md text-neutral-400" />
            <p className="text-h3 mb-sm">
              {isDragActive ? 'Drop files here...' : 'Files Upload करें'}
            </p>
            <p className="text-small text-neutral-400 mb-md">
              ZIP, EXE, APK, DMG, MSI files - Max 100MB each
            </p>
            <button type="button" className="btn btn-secondary">
              Choose Files
            </button>
          </div>

          {files.length > 0 && (
            <div className="mt-lg">
              <h4 className="text-label mb-sm">Uploaded Files:</h4>
              <div className="space-y-sm">
                {files.map((file, index) => (
                  <div key={index} className="flex items-center gap-md p-sm bg-neutral-800 rounded-sm">
                    <File className="w-5 h-5 text-primary-500" />
                    <div className="flex-1">
                      <p className="text-body">{file.name}</p>
                      <p className="text-small text-neutral-400">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="p-sm hover:bg-neutral-700 rounded-sm"
                    >
                      <X className="w-4 h-4 text-neutral-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Upload Progress */}
        {uploading && (
          <div className="card">
            <h3 className="text-h3 mb-lg">Uploading...</h3>
            <div className="mb-sm">
              <div className="flex justify-between text-small mb-xs">
                <span>Progress</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex gap-md">
          <button
            type="submit"
            disabled={uploading || !formData.title || !formData.description || files.length === 0}
            className="btn btn-primary btn-large flex-1"
          >
            {uploading ? (
              <>
                <div className="spinner"></div>
                Uploading...
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Publish करें
              </>
            )}
          </button>
          
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn btn-secondary btn-large"
            disabled={uploading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default UploadForm