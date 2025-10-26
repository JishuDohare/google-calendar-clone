import React from 'react';
import { format, startOfMonth, endOfMonth, addMonths, isWithinInterval } from 'date-fns';
import { useCalendar } from '../contexts/CalendarContext';
import type { Event, Task, Appointment } from '../types/utils';
import './ScheduleView.css';

const ScheduleView: React.FC = () => {
  const { state } = useCalendar();

  const getItemsForDateRange = () => {
    const startDate = startOfMonth(new Date());
    const endDate = addMonths(endOfMonth(new Date()), 12);

    const events = state.events.filter(event => 
      isWithinInterval(event.start, { start: startDate, end: endDate })
    );

    const tasks = state.tasks.filter(task => 
      task.dueDate && isWithinInterval(task.dueDate, { start: startDate, end: endDate })
    );

    const appointments = state.appointments.filter(appointment => 
      isWithinInterval(appointment.start, { start: startDate, end: endDate })
    );

    const allItems = [
      ...events.map(event => ({ ...event, type: 'event' as const })),
      ...tasks.map(task => ({ ...task, type: 'task' as const })),
      ...appointments.map(appointment => ({ ...appointment, type: 'appointment' as const })),
    ];

    return allItems.sort((a, b) => {
      const dateA = a.type === 'task' ? a.dueDate! : a.start;
      const dateB = b.type === 'task' ? b.dueDate! : b.start;
      return dateA.getTime() - dateB.getTime();
    });
  };

  const getItemIcon = (type: string) => {
    switch (type) {
      case 'event':
        return '📅';
      case 'task':
        return '📝';
      case 'appointment':
        return '📅';
      default:
        return '📅';
    }
  };

  const getItemTime = (item: any) => {
    if (item.type === 'task') {
      return item.dueDate ? format(item.dueDate, 'h:mm a') : '';
    }
    return format(item.start, 'h:mm a');
  };

  const getItemDate = (item: any) => {
    if (item.type === 'task') {
      return item.dueDate ? format(item.dueDate, 'MMM dd, yyyy') : '';
    }
    return format(item.start, 'MMM dd, yyyy');
  };

  const items = getItemsForDateRange();

  return (
    <div className="schedule-view">
      <div className="schedule-header">
        <h2>Schedule</h2>
        <p className="schedule-range">
          {format(startOfMonth(new Date()), 'MMM yyyy')} - {format(addMonths(new Date(), 12), 'MMM yyyy')}
        </p>
      </div>
      
      <div className="schedule-list">
        {items.map((item, index) => (
          <div key={`${item.type}-${item.id}-${index}`} className="schedule-item">
            <div className="item-icon">
              {getItemIcon(item.type)}
            </div>
            <div className="item-content">
              <div className="item-title">{item.title}</div>
              <div className="item-details">
                <span className="item-date">{getItemDate(item)}</span>
                <span className="item-time">{getItemTime(item)}</span>
                {item.location && (
                  <span className="item-location">📍 {item.location}</span>
                )}
                {item.type === 'task' && (
                  <span className={`task-priority ${item.priority}`}>
                    {item.priority} priority
                  </span>
                )}
                {item.type === 'appointment' && (
                  <span className={`appointment-status ${item.status}`}>
                    {item.status}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {items.length === 0 && (
          <div className="no-items">
            <p>No events, tasks, or appointments scheduled for the next 12 months.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduleView;