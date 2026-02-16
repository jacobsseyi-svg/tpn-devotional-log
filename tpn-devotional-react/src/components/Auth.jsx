import { useState } from 'react'
import './Auth.css'

function Auth({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  })
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validation
    if (isSignUp && !formData.name.trim()) {
      setError('Please enter your name')
      return
    }
    if (!formData.email.trim()) {
      setError('Please enter your email')
      return
    }
    if (!formData.password || formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    // Simple authentication (in production, use proper backend)
    const users = JSON.parse(localStorage.getItem('tpn_users') || '{}')
    
    if (isSignUp) {
      // Sign up
      if (users[formData.email]) {
        setError('Email already exists')
        return
      }
      
      users[formData.email] = {
        name: formData.name,
        password: formData.password,
        createdAt: new Date().toISOString()
      }
      localStorage.setItem('tpn_users', JSON.stringify(users))
      
      onLogin({
        name: formData.name,
        email: formData.email
      })
    } else {
      // Login
      const user = users[formData.email]
      if (!user || user.password !== formData.password) {
        setError('Invalid email or password')
        return
      }
      
      onLogin({
        name: user.name,
        email: formData.email
      })
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>The Prophetic Nation</h1>
          <p>Devotional Tracker</p>
        </div>

        <div className="auth-tabs">
          <button
            className={isSignUp ? 'active' : ''}
            onClick={() => {
              setIsSignUp(true)
              setError('')
            }}
          >
            Sign Up
          </button>
          <button
            className={!isSignUp ? 'active' : ''}
            onClick={() => {
              setIsSignUp(false)
              setError('')
            }}
          >
            Login
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {isSignUp && (
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                autoComplete="name"
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="submit-btn">
            {isSignUp ? 'Sign Up' : 'Login'}
          </button>
        </form>

        <p className="auth-footer">
          Track your daily devotional practices and build spiritual habits
        </p>
      </div>
    </div>
  )
}

export default Auth
