import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, CheckCircle } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const RegisterForm = () => {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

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

    if (!formData.name.trim()) {
      newErrors.name = 'Name required है'
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name minimum 2 characters होना चाहिए'
    }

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

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm password required है'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords match नहीं कर रहे'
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
      const response = await axios.post('/api/auth/register', {
        name: formData.name.trim(),
        email: formData.email.toLowerCase(),
        password: formData.password
      })
      
      const { user, token } = response.data
      
      login(user, token)
      toast.success(`Welcome ${user.name}! Account successfully बन गया है।`)
      navigate('/dashboard')
      
    } catch (error) {
      console.error('Registration error:', error)
      const errorMessage = error.response?.data?.message || 'Registration में error आई है'
      toast.error(errorMessage)
      
      if (error.response?.status === 409) {
        setErrors({ 
          email: 'यह email already registered है'
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const getPasswordStrength = (password) => {
    let strength = 0
    if (password.length >= 6) strength++
    if (/[a-z]/.test(password)) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++
    return strength
  }

  const passwordStrength = getPasswordStrength(formData.password)
  const strengthColors = ['bg-error-500', 'bg-warning-500', 'bg-warning-500', 'bg-success-500', 'bg-success-500']
  const strengthTexts = ['Weak', 'Fair', 'Fair', 'Good', 'Strong']

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-lg">
        <h1 className="text-h2 mb-md">Join Our Community</h1>
        <p className="text-body">
          Account बनाएं और अपने amazing apps और games share करें।
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-lg">
        {/* Name Field */}
        <div>
          <label className="text-label mb-sm block">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-sm top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`input pl-sm ${errors.name ? 'border-error-500' : ''}`}
              placeholder="आपका full name"
              disabled={loading}
            />
          </div>
          {errors.name && (
            <div className="flex items-center gap-xs mt-xs text-error-500 text-small">
              <AlertCircle className="w-4 h-4" />
              {errors.name}
            </div>
          )}
        </div>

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
          
          {/* Password Strength Indicator */}
          {formData.password && (
            <div className="mt-xs">
              <div className="flex items-center gap-xs mb-xs">
                <div className="flex gap-xs">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-1 w-6 rounded ${
                        i < passwordStrength ? strengthColors[passwordStrength - 1] : 'bg-neutral-800'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-small text-neutral-400">
                  {strengthTexts[passwordStrength - 1] || ''}
                </span>
              </div>
            </div>
          )}
          
          {errors.password && (
            <div className="flex items-center gap-xs mt-xs text-error-500 text-small">
              <AlertCircle className="w-4 h-4" />
              {errors.password}
            </div>
          )}
        </div>

        {/* Confirm Password Field */}
        <div>
          <label className="text-label mb-sm block">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="absolute left-sm top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={`input pl-sm pr-sm ${errors.confirmPassword ? 'border-error-500' : ''}`}
              placeholder="••••••••"
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-sm top-1/2 transform -translate-y-1/2 p-sm hover:bg-neutral-800 rounded-sm"
              disabled={loading}
            >
              {showConfirmPassword ? (
                <EyeOff className="w-5 h-5 text-neutral-400" />
              ) : (
                <Eye className="w-5 h-5 text-neutral-400" />
              )}
            </button>
          </div>
          
          {/* Password Match Indicator */}
          {formData.confirmPassword && (
            <div className="flex items-center gap-xs mt-xs">
              {formData.password === formData.confirmPassword ? (
                <>
                  <CheckCircle className="w-4 h-4 text-success-500" />
                  <span className="text-small text-success-500">Passwords match कर रहे हैं</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-error-500" />
                  <span className="text-small text-error-500">Passwords match नहीं कर रहे</span>
                </>
              )}
            </div>
          )}
          
          {errors.confirmPassword && (
            <div className="flex items-center gap-xs mt-xs text-error-500 text-small">
              <AlertCircle className="w-4 h-4" />
              {errors.confirmPassword}
            </div>
          )}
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
              Creating Account...
            </>
          ) : (
            'Account बनाएं'
          )}
        </button>
      </form>

      {/* Login Link */}
      <div className="text-center mt-lg">
        <p className="text-body">
          पहले से account है?{' '}
          <Link 
            to="/login" 
            className="text-primary-500 hover:text-primary-400 font-medium"
          >
            यहाँ login करें
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterForm