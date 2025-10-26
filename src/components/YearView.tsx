import React from 'react';
import { useCalendar } from '../contexts/CalendarContext';
import { format, startOfYear, endOfYear, eachMonthOfInterval, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns';
import './YearView.css';

const YearView: React.FC = () => {
  const { state } = useCalendar();
  const year = state.currentDate.getFullYear();
  const yearStart = startOfYear(state.currentDate);
  const yearEnd = endOfYear(state.currentDate);
  const months = eachMonthOfInterval({ start: yearStart, end: yearEnd });

  const getDaysInMonth = (month: Date) => {
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);
    const weekStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const weekEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: weekStart, end: weekEnd });
  };

  const getEventsForDate = (date: Date) => {
    return state.events.filter(event => isSameDay(event.start, date));
  };

  const isToday = (date: Date) => {
    return isSameDay(date, new Date());
  };

  const isCurrentMonth = (date: Date, month: Date) => {
    return isSameMonth(date, month);
  };

  return (
    <div className={`year-view ${state.isDarkMode ? 'dark' : ''}`}>
      <div className="year-header">
        <h1>{year}</h1>
      </div>
      <div className="year-grid">
        {months.map((month, monthIndex) => {
          const days = getDaysInMonth(month);
          const monthName = format(month, 'MMMM');
          
          return (
            <div key={monthIndex} className="month-container">
              <div className="month-header">
                <h3>{monthName}</h3>
              </div>
              <div className="month-grid">
                <div className="weekdays">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                    <div key={index} className="weekday">{day}</div>
                  ))}
                </div>
                <div className="days-grid">
                  {days.map((day, dayIndex) => {
                    const dayEvents = getEventsForDate(day);
                    const isCurrentMonthDay = isCurrentMonth(day, month);
                    const isTodayDate = isToday(day);
                    
                    return (
                      <div
                        key={dayIndex}
                        className={`day-cell ${!isCurrentMonthDay ? 'other-month' : ''} ${isTodayDate ? 'today' : ''}`}
                      >
                        <div className="day-number">{day.getDate()}</div>
                        {dayEvents.length > 0 && (
                          <div className="day-events">
                            {dayEvents.slice(0, 2).map((event, eventIndex) => (
                              <div
                                key={eventIndex}
                                className="event-dot"
                                style={{ backgroundColor: event.color || '#4285f4' }}
                                title={event.title}
                              />
                            ))}
                            {dayEvents.length > 2 && (
                              <div className="more-events">+{dayEvents.length - 2}</div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default YearView;
