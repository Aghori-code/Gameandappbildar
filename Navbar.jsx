import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { 
  Upload, 
  Home, 
  User, 
  LogOut, 
  Menu,
  X,
  Gamepad2,
  Smartphone
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'

const Navbar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, user, logout } = useAuthStore()
  const [isMenuOpen, setIsMenuOpen] = React.useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsMenuOpen(false)
  }

  const isActive = (path) => {
    return location.pathname === path
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <nav className="nav">
      <div className="container">
        <div className="flex items-center justify-between">
          {/* Brand */}
          <Link to="/" className="nav-brand flex items-center gap-sm">
            <div className="flex items-center gap-xs">
              <Smartphone className="w-6 h-6" />
              <Gamepad2 className="w-6 h-6" />
            </div>
            <span>App & Game Hub</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-lg">
            <ul className="nav-links">
              <li>
                <Link 
                  to="/" 
                  className={`nav-link ${isActive('/') ? 'active' : ''}`}
                >
                  <Home className="w-4 h-4" />
                  Home
                </Link>
              </li>
              
              {isAuthenticated ? (
                <>
                  <li>
                    <Link 
                      to="/upload" 
                      className={`nav-link ${isActive('/upload') ? 'active' : ''}`}
                    >
                      <Upload className="w-4 h-4" />
                      Upload
                    </Link>
                  </li>
                  <li>
                    <Link 
                      to="/dashboard" 
                      className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                    >
                      <User className="w-4 h-4" />
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <button 
                      onClick={handleLogout}
                      className="nav-link flex items-center gap-xs"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link 
                      to="/login" 
                      className={`nav-link ${isActive('/login') ? 'active' : ''}`}
                    >
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link 
                      to="/register" 
                      className="btn btn-primary"
                    >
                      Sign Up
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-sm"
            onClick={toggleMenu}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden mt-md pt-md border-t border-neutral-800">
            <ul className="flex flex-col gap-sm">
              <li>
                <Link 
                  to="/" 
                  className={`nav-link flex items-center gap-sm p-sm ${isActive('/') ? 'active' : ''}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Home className="w-4 h-4" />
                  Home
                </Link>
              </li>
              
              {isAuthenticated ? (
                <>
                  <li>
                    <Link 
                      to="/upload" 
                      className={`nav-link flex items-center gap-sm p-sm ${isActive('/upload') ? 'active' : ''}`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Upload className="w-4 h-4" />
                      Upload
                    </Link>
                  </li>
                  <li>
                    <Link 
                      to="/dashboard" 
                      className={`nav-link flex items-center gap-sm p-sm ${isActive('/dashboard') ? 'active' : ''}`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <User className="w-4 h-4" />
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <button 
                      onClick={handleLogout}
                      className="nav-link flex items-center gap-sm p-sm w-full text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link 
                      to="/login" 
                      className={`nav-link flex items-center gap-sm p-sm ${isActive('/login') ? 'active' : ''}`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link 
                      to="/register" 
                      className="btn btn-primary w-full text-center"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar