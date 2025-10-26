import React, { useState, useEffect, useRef } from 'react';
import { Menu, Settings, ChevronLeft, ChevronRight, Sun, Moon } from 'lucide-react';
import { useCalendar } from '../contexts/CalendarContext';
import './Header.css';

const Header: React.FC = () => {
  const { state, setShowSidebar, setCurrentDate, toggleDarkMode, setView } = useCalendar();
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettingsDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleMenuClick = () => {
    setShowSidebar(!state.showSidebar);
  };

  const handleTodayClick = () => {
    setCurrentDate(new Date());
  };

  const handleViewChange = (view: 'month' | 'week' | 'day' | 'year' | 'agenda') => {
    setView(view);
    setShowSettingsDropdown(false);
  };

  const handleNavigate = (direction: 'prev' | 'next') => {
    const current = new Date(state.currentDate);
    if (direction === 'prev') {
      current.setMonth(current.getMonth() - 1);
    } else {
      current.setMonth(current.getMonth() + 1);
    }
    setCurrentDate(current);
  };

  const getCurrentDateString = () => {
    return state.currentDate.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-btn" onClick={handleMenuClick}>
          <Menu size={20} />
        </button>
        <div className="logo">
          <div className="logo-icon">
            <div className="calendar-icon">
              <div className="calendar-number">25</div>
            </div>
          </div>
          <h1>Calendar</h1>
        </div>
      </div>

      <div className="header-center">
        <button className="today-btn" onClick={handleTodayClick}>
          Today
        </button>
        <div className="nav-buttons">
          <button className="nav-btn" onClick={() => handleNavigate('prev')}>
            <ChevronLeft size={16} />
          </button>
          <button className="nav-btn" onClick={() => handleNavigate('next')}>
            <ChevronRight size={16} />
          </button>
        </div>
        <h2 className="current-date">{getCurrentDateString()}</h2>
      </div>

      <div className="header-right">
        <div className="settings-dropdown" ref={settingsRef}>
          <button 
            className="header-btn"
            onClick={() => setShowSettingsDropdown(!showSettingsDropdown)}
          >
            <Settings size={20} />
          </button>
          {showSettingsDropdown && (
            <div className="settings-dropdown-menu">
              <div className="settings-section">
                <div className="settings-section-title">View</div>
                <button 
                  onClick={() => handleViewChange('day')} 
                  className={`settings-option ${state.view === 'day' ? 'active' : ''}`}
                >
                  <span>Day</span>
                  <span className="shortcut">D</span>
                </button>
                <button 
                  onClick={() => handleViewChange('week')} 
                  className={`settings-option ${state.view === 'week' ? 'active' : ''}`}
                >
                  <span>Week</span>
                  <span className="shortcut">W</span>
                </button>
                <button 
                  onClick={() => handleViewChange('month')} 
                  className={`settings-option ${state.view === 'month' ? 'active' : ''}`}
                >
                  <span>Month</span>
                  <span className="shortcut">M</span>
                </button>
                <button 
                  onClick={() => handleViewChange('year')} 
                  className={`settings-option ${state.view === 'year' ? 'active' : ''}`}
                >
                  <span>Year</span>
                  <span className="shortcut">Y</span>
                </button>
                <button 
                  onClick={() => handleViewChange('agenda')} 
                  className={`settings-option ${state.view === 'agenda' ? 'active' : ''}`}
                >
                  <span>Schedule</span>
                  <span className="shortcut">A</span>
                </button>
              </div>
              <div className="dropdown-divider"></div>
              <button onClick={toggleDarkMode} className="settings-option">
                {state.isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
                <span>{state.isDarkMode ? 'Light theme' : 'Dark theme'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
