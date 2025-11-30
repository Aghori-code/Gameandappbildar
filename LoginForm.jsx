import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const LoginForm = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuthStore()
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const from = location.state?.from?.pathname || '/'

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.email) {
      newErrors.email = 'Email required है'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Valid email enter करें'
    }

    if (!formData.password) {
      newErrors.password = 'Password required है'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password minimum 6 characters होना चाहिए'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const response = await axios.post('/api/auth/login', formData)
      const { user, token } = response.data
      
      login(user, token)
      toast.success(`Welcome back, ${user.name}!`)
      navigate(from, { replace: true })
      
    } catch (error) {
      console.error('Login error:', error)
      const errorMessage = error.response?.data?.message || 'Login में error आई है'
      toast.error(errorMessage)
      
      if (error.response?.status === 401) {
        setErrors({ 
          email: 'Invalid email या password',
          password: '' 
        })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-lg">
        <h1 className="text-h2 mb-md">Welcome Back</h1>
        <p className="text-body">
          अपने account में login करें और अपने creative projects को manage करें।
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-lg">
        {/* Email Field */}
        <div>
          <label className="text-label mb-sm block">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-sm top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`input pl-sm ${errors.email ? 'border-error-500' : ''}`}
              placeholder="your@email.com"
              disabled={loading}
            />
          </div>
          {errors.email && (
            <div className="flex items-center gap-xs mt-xs text-error-500 text-small">
              <AlertCircle className="w-4 h-4" />
              {errors.email}
            </div>
          )}
        </div>

        {/* Password Field */}
        <div>
          <label className="text-label mb-sm block">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-sm top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`input pl-sm pr-sm ${errors.password ? 'border-error-500' : ''}`}
              placeholder="••••••••"
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-sm top-1/2 transform -translate-y-1/2 p-sm hover:bg-neutral-800 rounded-sm"
              disabled={loading}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5 text-neutral-400" />
              ) : (
                <Eye className="w-5 h-5 text-neutral-400" />
              )}
            </button>
          </div>
          {errors.password && (
            <div className="flex items-center gap-xs mt-xs text-error-500 text-small">
              <AlertCircle className="w-4 h-4" />
              {errors.password}
            </div>
          )}
        </div>

        {/* Forgot Password Link */}
        <div className="text-right">
          <Link 
            to="/forgot-password" 
            className="text-small text-primary-500 hover:text-primary-400"
          >
            Forgot password?
          </Link>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full btn-large"
        >
          {loading ? (
            <>
              <div className="spinner"></div>
              Logging in...
            </>
          ) : (
            'Login करें'
          )}
        </button>
      </form>

      {/* Demo Credentials */}
      <div className="card mt-lg">
        <h4 className="text-label mb-sm">Demo Credentials:</h4>
        <div className="text-small text-neutral-400 space-y-xs">
          <p><strong>Email:</strong> demo@example.com</p>
          <p><strong>Password:</strong> demo123</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormData({ email: 'demo@example.com', password: 'demo123' })
          }}
          className="btn btn-secondary w-full mt-sm"
          disabled={loading}
        >
          Use Demo Credentials
        </button>
      </div>

      {/* Sign Up Link */}
      <div className="text-center mt-lg">
        <p className="text-body">
          अभी तक account नहीं है?{' '}
          <Link 
            to="/register" 
            className="text-primary-500 hover:text-primary-400 font-medium"
          >
            यहाँ sign up करें
          </Link>
        </p>
      </div>
    </div>
  )
}

export default LoginForm