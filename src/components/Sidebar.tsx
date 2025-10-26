import React, { useState, useRef, useEffect } from 'react';
import { Calendar, Search, Filter, Plus, ChevronLeft, ChevronRight, ChevronDown, Calendar as CalendarIcon, List, Clock } from 'lucide-react';
import { useCalendar } from '../contexts/CalendarContext';
import { getDefaultEventCategories, filterEvents, getEventsForDate } from '../utils/calendarUtils';
import { formatDate } from '../utils/calendarUtils';
import './Sidebar.css';

const Sidebar: React.FC = () => {
  const { 
    state, 
    setShowEventModal, 
    setShowTaskModal, 
    setShowAppointmentModal,
    setSelectedEvent, 
    setSelectedTask,
    setSelectedAppointment,
    setSearchQuery, 
    setSelectedCategories,
    setCurrentDate 
  } = useCalendar();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showCreateDropdown, setShowCreateDropdown] = useState(false);
  const [miniCalendarDate, setMiniCalendarDate] = useState(new Date());
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const categories = getDefaultEventCategories();
  const filteredEvents = filterEvents(state.events, state.searchQuery, state.selectedCategories);
  const todayEvents = getEventsForDate(state.events, new Date());

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowCreateDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCreateEvent = () => {
    const newEvent = {
      id: '',
      title: '',
      start: new Date(),
      end: new Date(Date.now() + 60 * 60 * 1000),
      allDay: false,
    };
    setSelectedEvent(newEvent);
    setShowEventModal(true);
    setShowCreateDropdown(false);
  };

  const handleCreateTask = () => {
    setSelectedTask(null);
    setShowTaskModal(true);
    setShowCreateDropdown(false);
  };

  const handleCreateAppointment = () => {
    setSelectedAppointment(null);
    setShowAppointmentModal(true);
    setShowCreateDropdown(false);
  };

  const handleCategoryToggle = (categoryId: string) => {
    const newCategories = state.selectedCategories.includes(categoryId)
      ? state.selectedCategories.filter(id => id !== categoryId)
      : [...state.selectedCategories, categoryId];
    setSelectedCategories(newCategories);
  };

  const handleEventClick = (event: any) => {
    setSelectedEvent(event);
    setShowEventModal(true);
  };

  const handleDateClick = (date: Date) => {
    setCurrentDate(date);
  };

  const handleMiniCalendarNavigate = (direction: 'prev' | 'next') => {
    const newDate = new Date(miniCalendarDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setMiniCalendarDate(newDate);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date: Date | null) => {
    if (!date) return false;
    return date.getDate() === state.currentDate.getDate() &&
           date.getMonth() === state.currentDate.getMonth() &&
           date.getFullYear() === state.currentDate.getFullYear();
  };

  if (!state.showSidebar) return null;

  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-title">
          <Calendar size={20} />
          {!isCollapsed && <span>Calendar</span>}
        </div>
        <button
          className="collapse-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {!isCollapsed && (
        <>
          <div className="sidebar-section mini-calendar-section">
            <div className="mini-calendar">
              <div className="mini-calendar-header">
                <button 
                  className="mini-calendar-nav"
                  onClick={() => handleMiniCalendarNavigate('prev')}
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="mini-calendar-title">
                  {miniCalendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
                <button 
                  className="mini-calendar-nav"
                  onClick={() => handleMiniCalendarNavigate('next')}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="mini-calendar-grid">
                <div className="mini-calendar-weekdays">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                    <div key={index} className="mini-calendar-weekday">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="mini-calendar-days">
                  {getDaysInMonth(miniCalendarDate).map((date, index) => (
                    <div
                      key={index}
                      className={`mini-calendar-day ${!date ? 'empty' : ''} ${isToday(date) ? 'today' : ''} ${isSelected(date) ? 'selected' : ''}`}
                      onClick={() => date && handleDateClick(date)}
                    >
                      {date ? date.getDate() : ''}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <div className="create-dropdown" ref={dropdownRef}>
              <button 
                className="create-event-btn" 
                onClick={() => setShowCreateDropdown(!showCreateDropdown)}
              >
                <Plus size={16} />
                Create
                <ChevronDown size={16} className={`dropdown-arrow ${showCreateDropdown ? 'open' : ''}`} />
              </button>
              {showCreateDropdown && (
                <div className="create-dropdown-menu">
                  <button onClick={handleCreateEvent} className="create-option">
                    <CalendarIcon size={16} />
                    <span>Event</span>
                  </button>
                  <button onClick={handleCreateTask} className="create-option">
                    <List size={16} />
                    <span>Task</span>
                  </button>
                  <button onClick={handleCreateAppointment} className="create-option">
                    <Clock size={16} />
                    <span>Appointment schedule</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="sidebar-section">
            <div className="search-container">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search events..."
                value={state.searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          <div className="sidebar-section">
            <div className="section-header">
              <Filter size={16} />
              <span>Categories</span>
            </div>
            <div className="categories-list">
              {categories.map(category => (
                <label key={category.id} className="category-item">
                  <input
                    type="checkbox"
                    checked={state.selectedCategories.includes(category.id)}
                    onChange={() => handleCategoryToggle(category.id)}
                  />
                  <div
                    className="category-color"
                    style={{ backgroundColor: category.color }}
                  />
                  <span>{category.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <div className="section-header">
              <Calendar size={16} />
              <span>Today ({formatDate(new Date(), 'MMM dd')})</span>
            </div>
            <div className="events-list">
              {todayEvents.length === 0 ? (
                <div className="no-events">No events today</div>
              ) : (
                todayEvents.map(event => (
                  <div
                    key={event.id}
                    className="event-item"
                    onClick={() => handleEventClick(event)}
                  >
                    <div
                      className="event-color"
                      style={{ backgroundColor: event.color || '#4285f4' }}
                    />
                    <div className="event-details">
                      <div className="event-title">{event.title}</div>
                      {!event.allDay && (
                        <div className="event-time">
                          {formatTime(event.start)} - {formatTime(event.end)}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="sidebar-section">
            <div className="section-header">
              <Calendar size={16} />
              <span>Upcoming Events</span>
            </div>
            <div className="events-list">
              {filteredEvents
                .filter(event => event.start > new Date())
                .slice(0, 5)
                .map(event => (
                  <div
                    key={event.id}
                    className="event-item"
                    onClick={() => handleEventClick(event)}
                  >
                    <div
                      className="event-color"
                      style={{ backgroundColor: event.color || '#4285f4' }}
                    />
                    <div className="event-details">
                      <div className="event-title">{event.title}</div>
                      <div className="event-date">
                        {formatDate(event.start, 'MMM dd, yyyy')}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const formatTime = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
};

export default Sidebar;
