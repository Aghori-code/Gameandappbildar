import React from 'react'
import { Link } from 'react-router-dom'
import { Upload, Download, Star, Users } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

const Hero = () => {
  const { isAuthenticated } = useAuthStore()

  return (
    <section className="hero">
      <div className="container">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-h1 mb-lg">
            Discover Your Next 
            <span className="text-primary-500"> Favorite App</span>
          </h1>
          
          <p className="text-body mb-xl max-w-2xl mx-auto">
            अपने creative ideas को share करें, amazing apps और games discover करें, 
            और एक thriving community का हिस्सा बनें जहाँ innovation meets creativity।
          </p>

          <div className="flex flex-col sm:flex-row gap-md justify-center mb-xl">
            {isAuthenticated ? (
              <>
                <Link to="/upload" className="btn btn-primary btn-large">
                  <Upload className="w-5 h-5" />
                  अपना App/Game Upload करें
                </Link>
                <Link to="/dashboard" className="btn btn-secondary btn-large">
                  My Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-large">
                  <Upload className="w-5 h-5" />
                  अपना App/Game Upload करें
                </Link>
                <Link to="/login" className="btn btn-secondary btn-large">
                  Login करें
                </Link>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-3 gap-lg max-w-2xl mx-auto">
            <div className="text-center">
              <div className="flex justify-center mb-sm">
                <Download className="w-8 h-8 text-primary-500" />
              </div>
              <div className="text-h3 text-primary-500">10,000+</div>
              <div className="text-small">Apps & Games</div>
            </div>
            
            <div className="text-center">
              <div className="flex justify-center mb-sm">
                <Users className="w-8 h-8 text-primary-500" />
              </div>
              <div className="text-h3 text-primary-500">50,000+</div>
              <div className="text-small">Users</div>
            </div>
            
            <div className="text-center">
              <div className="flex justify-center mb-sm">
                <Star className="w-8 h-8 text-primary-500" />
              </div>
              <div className="text-h3 text-primary-500">4.8★</div>
              <div className="text-small">Average Rating</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero