import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { Toaster } from 'react-hot-toast'

// Components
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import AppGrid from './components/AppGrid'
import UploadForm from './components/UploadForm'
import LoginForm from './components/LoginForm'
import RegisterForm from './components/RegisterForm'
import Dashboard from './components/Dashboard'
import AppDetail from './components/AppDetail'
import SearchBar from './components/SearchBar'

// Store
import { useAuthStore } from './store/authStore'

const queryClient = new QueryClient()

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-neutral-950">
          <Navbar />
          <Routes>
            <Route 
              path="/" 
              element={
                <main>
                  <Hero />
                  <section className="container py-xl">
                    <div className="mb-lg">
                      <SearchBar />
                    </div>
                    <AppGrid />
                  </section>
                </main>
              } 
            />
            <Route 
              path="/login" 
              element={
                <main className="container py-xl">
                  <div className="max-w-md mx-auto">
                    <LoginForm />
                  </div>
                </main>
              } 
            />
            <Route 
              path="/register" 
              element={
                <main className="container py-xl">
                  <div className="max-w-md mx-auto">
                    <RegisterForm />
                  </div>
                </main>
              } 
            />
            <Route 
              path="/upload" 
              element={
                isAuthenticated ? (
                  <main className="container py-xl">
                    <UploadForm />
                  </main>
                ) : (
                  <main className="container py-xl">
                    <div className="text-center">
                      <h2 className="text-h2 mb-md">Login Required</h2>
                      <p className="text-body mb-lg">
                        आपको अपना app या game upload करने के लिए login करना होगा।
                      </p>
                      <a href="/login" className="btn btn-primary">
                        Login करें
                      </a>
                    </div>
                  </main>
                )
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                isAuthenticated ? (
                  <main className="container py-xl">
                    <Dashboard />
                  </main>
                ) : (
                  <main className="container py-xl">
                    <div className="text-center">
                      <h2 className="text-h2 mb-md">Login Required</h2>
                      <p className="text-body mb-lg">
                        अपने uploads को manage करने के लिए login करें।
                      </p>
                      <a href="/login" className="btn btn-primary">
                        Login करें
                      </a>
                    </div>
                  </main>
                )
              } 
            />
            <Route 
              path="/app/:id" 
              element={
                <main className="container py-xl">
                  <AppDetail />
                </main>
              } 
            />
          </Routes>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#141414',
                color: '#E4E4E7',
                border: '1px solid #282828',
              },
            }}
          />
        </div>
      </Router>
    </QueryClientProvider>
  )
}

export default App