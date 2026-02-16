import { useState, useEffect } from 'react'
import './Dashboard.css'

function Dashboard({ user, onLogout }) {
  const [devotions, setDevotions] = useState([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [stats, setStats] = useState({
    streak: 0,
    totalDays: 0,
    currentMonth: 0
  })

  useEffect(() => {
    // Load devotions from localStorage
    const saved = localStorage.getItem('tpn_devotions')
    if (saved) {
      setDevotions(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    // Calculate stats
    if (devotions.length > 0) {
      const total = devotions.length
      const thisMonth = devotions.filter(d => {
        const date = new Date(d.date)
        return date.getMonth() === currentDate.getMonth() &&
               date.getFullYear() === currentDate.getFullYear()
      }).length

      // Calculate streak
      let streak = 0
      const sortedDates = [...devotions]
        .map(d => new Date(d.date))
        .sort((a, b) => b - a)
      
      let checkDate = new Date()
      checkDate.setHours(0, 0, 0, 0)
      
      for (const date of sortedDates) {
        const devotionDate = new Date(date)
        devotionDate.setHours(0, 0, 0, 0)
        
        if (devotionDate.getTime() === checkDate.getTime()) {
          streak++
          checkDate.setDate(checkDate.getDate() - 1)
        } else if (devotionDate < checkDate) {
          break
        }
      }

      setStats({ streak, totalDays: total, currentMonth: thisMonth })
    }
  }, [devotions, currentDate])

  const handleMarkComplete = () => {
    const today = new Date().toISOString().split('T')[0]
    
    // Check if already marked today
    const alreadyMarked = devotions.some(d => d.date === today)
    if (alreadyMarked) {
      alert('You have already marked today as complete!')
      return
    }

    const newDevotion = {
      date: today,
      timestamp: new Date().toISOString()
    }

    const updated = [...devotions, newDevotion]
    setDevotions(updated)
    localStorage.setItem('tpn_devotions', JSON.stringify(updated))
  }

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    
    return { firstDay, daysInMonth }
  }

  const { firstDay, daysInMonth } = getDaysInMonth()
  const blanks = Array(firstDay).fill(null)
  const days = Array(daysInMonth).fill(null).map((_, i) => i + 1)

  const isDevotionComplete = (day) => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const dateStr = new Date(year, month, day).toISOString().split('T')[0]
    return devotions.some(d => d.date === dateStr)
  }

  const changeMonth = (offset) => {
    const newDate = new Date(currentDate)
    newDate.setMonth(newDate.getMonth() + offset)
    setCurrentDate(newDate)
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Welcome, {user.name}!</h1>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-value">{stats.streak}</div>
          <div className="stat-label">Day Streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-value">{stats.currentMonth}</div>
          <div className="stat-label">This Month</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✨</div>
          <div className="stat-value">{stats.totalDays}</div>
          <div className="stat-label">Total Days</div>
        </div>
      </div>

      <div className="action-section">
        <button onClick={handleMarkComplete} className="mark-complete-btn">
          ✓ Mark Today Complete
        </button>
      </div>

      <div className="calendar-section">
        <div className="calendar-header">
          <button onClick={() => changeMonth(-1)} className="nav-btn">←</button>
          <h2>
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <button onClick={() => changeMonth(1)} className="nav-btn">→</button>
        </div>

        <div className="calendar-grid">
          <div className="day-name">Sun</div>
          <div className="day-name">Mon</div>
          <div className="day-name">Tue</div>
          <div className="day-name">Wed</div>
          <div className="day-name">Thu</div>
          <div className="day-name">Fri</div>
          <div className="day-name">Sat</div>

          {blanks.map((_, i) => (
            <div key={`blank-${i}`} className="calendar-day blank"></div>
          ))}

          {days.map(day => (
            <div
              key={day}
              className={`calendar-day ${isDevotionComplete(day) ? 'completed' : ''}`}
            >
              {day}
              {isDevotionComplete(day) && <span className="check-mark">✓</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
