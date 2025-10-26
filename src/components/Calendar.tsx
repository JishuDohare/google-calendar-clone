import React from 'react';
import { Calendar as RBCalendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { useCalendar } from '../contexts/CalendarContext';
import type { Event, Task, Appointment } from '../types/calendar';
import YearView from './YearView';
import ScheduleView from './ScheduleView';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import './Calendar.css';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const Calendar: React.FC = () => {
  const { state, setSelectedEvent, setSelectedTask, setSelectedAppointment, setShowEventModal, setShowTaskModal, setShowAppointmentModal } = useCalendar();

  const getAllCalendarItems = () => {
    const events = state.events.map(event => ({
      ...event,
      type: 'event',
      originalEvent: event,
    }));

    const tasks = state.tasks
      .filter(task => task.dueDate)
      .map(task => ({
        id: task.id,
        title: `📝 ${task.title}`,
        start: task.dueDate!,
        end: task.dueDate!,
        allDay: true,
        type: 'task',
        originalTask: task,
      }));

    const appointments = state.appointments.map(appointment => ({
      ...appointment,
      type: 'appointment',
      originalAppointment: appointment,
    }));

    return [...events, ...tasks, ...appointments];
  };

  const handleSelectEvent = (event: any) => {
    if (event.type === 'event') {
      setSelectedEvent(event.originalEvent);
      setShowEventModal(true);
    } else if (event.type === 'task') {
      setSelectedTask(event.originalTask);
      setShowTaskModal(true);
    } else if (event.type === 'appointment') {
      setSelectedAppointment(event.originalAppointment);
      setShowAppointmentModal(true);
    }
  };

  const handleSelectSlot = ({ start, end }: { start: Date; end: Date }) => {
    const newEvent: Event = {
      id: Date.now().toString(),
      title: '',
      start,
      end,
      allDay: false,
      description: '',
      location: '',
      category: 'work',
      reminders: [],
      color: '#3b82f6',
    };
    setSelectedEvent(newEvent);
    setShowEventModal(true);
  };

  const eventStyleGetter = (event: any) => {
    let backgroundColor = '#3b82f6';
    let opacity = 1;

    if (event.type === 'task') {
      const priority = event.originalTask.priority;
      switch (priority) {
        case 'high':
          backgroundColor = '#ef4444';
          break;
        case 'medium':
          backgroundColor = '#f59e0b';
          break;
        case 'low':
          backgroundColor = '#10b981';
          break;
      }
    } else if (event.type === 'appointment') {
      const status = event.originalAppointment.status;
      switch (status) {
        case 'booked':
          backgroundColor = '#8b5cf6';
          break;
        case 'available':
          backgroundColor = '#06b6d4';
          opacity = 0.7;
          break;
        case 'cancelled':
          backgroundColor = '#6b7280';
          opacity = 0.5;
          break;
      }
    }

    return {
      style: {
        backgroundColor,
        opacity,
        color: 'white',
        border: 'none',
        borderRadius: '4px',
      },
    };
  };

  const CustomEvent = ({ event }: { event: any }) => {
    const getEventPrefix = () => {
      if (event.type === 'task') {
        return '📝';
      } else if (event.type === 'appointment') {
        return '📅';
      }
      return '📅';
    };

    return (
      <div className="custom-event">
        <span className="event-prefix">{getEventPrefix()}</span>
        <span className="event-title">{event.title}</span>
        {event.type === 'task' && (
          <span className="task-priority">{event.originalTask.priority}</span>
        )}
      </div>
    );
  };

  if (state.view === 'year') {
    return <YearView />;
  }

  if (state.view === 'agenda') {
    return <ScheduleView />;
  }

  return (
    <div className="calendar-container">
      <RBCalendar
        localizer={localizer}
        events={getAllCalendarItems()}
        startAccessor="start"
        endAccessor="end"
        style={{ height: '100%' }}
        view={state.view as any}
        onSelectEvent={handleSelectEvent}
        onSelectSlot={handleSelectSlot}
        selectable
        eventPropGetter={eventStyleGetter}
        components={{
          event: CustomEvent,
        }}
        popup
        showMultiDayTimes
        step={15}
        timeslots={4}
      />
    </div>
  );
};

export default Calendar;