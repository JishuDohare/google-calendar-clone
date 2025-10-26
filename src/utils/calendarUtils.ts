import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isSameDay, isWithinInterval, isAfter, isBefore, addDays, addWeeks, addMonths } from 'date-fns';
import type { Event, Task, Appointment } from '../types/utils';

export const formatDate = (date: Date, formatStr: string = 'MMM dd, yyyy') => {
  return format(date, formatStr);
};

export const formatTime = (date: Date) => {
  return format(date, 'h:mm a');
};

export const getWeekStart = (date: Date) => {
  return startOfWeek(date, { weekStartsOn: 1 });
};

export const getWeekEnd = (date: Date) => {
  return endOfWeek(date, { weekStartsOn: 1 });
};

export const getMonthStart = (date: Date) => {
  return startOfMonth(date);
};

export const getMonthEnd = (date: Date) => {
  return endOfMonth(date);
};

export const isEventOnDate = (event: Event, date: Date) => {
  if (event.allDay) {
    return isSameDay(event.start, date);
  }
  return isWithinInterval(date, { start: event.start, end: event.end });
};

export const getEventsForDate = (events: Event[], date: Date) => {
  return events.filter(event => isEventOnDate(event, date));
};

export const getEventsForDateRange = (events: Event[], startDate: Date, endDate: Date) => {
  return events.filter(event => {
    if (event.allDay) {
      return isWithinInterval(event.start, { start: startDate, end: endDate });
    }
    return isWithinInterval(event.start, { start: startDate, end: endDate }) ||
           isWithinInterval(event.end, { start: startDate, end: endDate }) ||
           (isBefore(event.start, startDate) && isAfter(event.end, endDate));
  });
};

export const generateEventId = () => {
  return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const createEvent = (formData: any): Event => {
  return {
    id: generateEventId(),
    title: formData.title,
    start: formData.start,
    end: formData.end,
    allDay: formData.allDay,
    description: formData.description,
    location: formData.location,
    attendees: formData.attendees,
    color: formData.color || '#3b82f6',
  };
};

export const generateTaskId = () => {
  return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const createTask = (formData: any): Task => {
  return {
    id: generateTaskId(),
    title: formData.title,
    description: formData.description,
    dueDate: formData.dueDate,
    completed: false,
    priority: formData.priority || 'medium',
    category: formData.category,
    color: getPriorityColor(formData.priority || 'medium'),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};

export const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
  switch (priority) {
    case 'high':
      return '#ef4444';
    case 'medium':
      return '#f59e0b';
    case 'low':
      return '#10b981';
    default:
      return '#6b7280';
  }
};

export const getTasksForDate = (tasks: Task[], date: Date) => {
  return tasks.filter(task => task.dueDate && isSameDay(task.dueDate, date));
};

export const getOverdueTasks = (tasks: Task[]) => {
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return tasks.filter(task => 
    !task.completed && 
    task.dueDate && 
    isBefore(task.dueDate, today)
  );
};

export const getUpcomingTasks = (tasks: Task[], days: number = 7) => {
  const today = new Date();
  const futureDate = addDays(today, days);
  return tasks.filter(task => 
    !task.completed && 
    task.dueDate && 
    isAfter(task.dueDate, today) &&
    isBefore(task.dueDate, futureDate)
  );
};

export const filterTasks = (tasks: Task[], query: string, categories: string[]) => {
  return tasks.filter(task => {
    const matchesQuery = !query || 
      task.title.toLowerCase().includes(query.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(query.toLowerCase()));
    
    const matchesCategory = categories.length === 0 || 
      (task.category && categories.includes(task.category));
    
    return matchesQuery && matchesCategory;
  });
};

export const generateAppointmentId = () => {
  return `appointment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const createAppointment = (formData: any): Appointment => {
  return {
    id: generateAppointmentId(),
    title: formData.title,
    description: formData.description,
    start: formData.start,
    end: formData.end,
    duration: formData.duration,
    location: formData.location,
    attendees: formData.attendees,
    status: 'available',
    recurring: formData.recurring?.enabled ? {
      frequency: formData.recurring.frequency,
      interval: formData.recurring.interval,
      endDate: formData.recurring.endDate,
    } : undefined,
    bookingSettings: formData.bookingSettings,
    color: '#8b5cf6',
  };
};

export const isAppointmentOnDate = (appointment: Appointment, date: Date) => {
  return isSameDay(appointment.start, date);
};

export const isRecurringAppointmentOnDate = (appointment: Appointment, date: Date) => {
  if (!appointment.recurring) return false;
  
  const { frequency, interval, endDate } = appointment.recurring;
  const startDate = appointment.start;
  
  if (endDate && isAfter(date, endDate)) return false;
  
  switch (frequency) {
    case 'daily':
      return Math.floor((date.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) % interval === 0;
    case 'weekly':
      return Math.floor((date.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7)) % interval === 0;
    case 'monthly':
      const monthsDiff = (date.getFullYear() - startDate.getFullYear()) * 12 + (date.getMonth() - startDate.getMonth());
      return monthsDiff >= 0 && monthsDiff % interval === 0;
    default:
      return false;
  }
};

export const getAppointmentsForDate = (appointments: Appointment[], date: Date) => {
  return appointments.filter(appointment => 
    isAppointmentOnDate(appointment, date) || 
    isRecurringAppointmentOnDate(appointment, date)
  );
};

export const getAvailableAppointments = (appointments: Appointment[]) => {
  return appointments.filter(appointment => appointment.status === 'available');
};

export const getBookedAppointments = (appointments: Appointment[]) => {
  return appointments.filter(appointment => appointment.status === 'booked');
};

export const filterAppointments = (appointments: Appointment[], query: string) => {
  return appointments.filter(appointment => 
    !query || 
    appointment.title.toLowerCase().includes(query.toLowerCase()) ||
    (appointment.description && appointment.description.toLowerCase().includes(query.toLowerCase())) ||
    (appointment.location && appointment.location.toLowerCase().includes(query.toLowerCase()))
  );
};

export const generateRecurringAppointments = (appointment: Appointment, startDate: Date, endDate: Date) => {
  if (!appointment.recurring) return [appointment];
  
  const appointments: Appointment[] = [];
  const { frequency, interval, endDate: recurringEndDate } = appointment.recurring;
  const actualEndDate = recurringEndDate ? (recurringEndDate < endDate ? recurringEndDate : endDate) : endDate;
  
  let currentDate = new Date(appointment.start);
  
  while (currentDate <= actualEndDate) {
    if (currentDate >= startDate) {
      const appointmentStart = new Date(currentDate);
      const appointmentEnd = new Date(appointmentStart.getTime() + (appointment.end.getTime() - appointment.start.getTime()));
      
      appointments.push({
        ...appointment,
        id: `${appointment.id}_${appointmentStart.getTime()}`,
        start: appointmentStart,
        end: appointmentEnd,
      });
    }
    
    switch (frequency) {
      case 'daily':
        currentDate = addDays(currentDate, interval);
        break;
      case 'weekly':
        currentDate = addWeeks(currentDate, interval);
        break;
      case 'monthly':
        currentDate = addMonths(currentDate, interval);
        break;
    }
  }
  
  return appointments;
};

export const getDefaultEventCategories = () => {
  return [
    { id: 'work', name: 'Work', color: '#3b82f6' },
    { id: 'personal', name: 'Personal', color: '#10b981' },
    { id: 'health', name: 'Health', color: '#f59e0b' },
    { id: 'travel', name: 'Travel', color: '#8b5cf6' },
    { id: 'family', name: 'Family', color: '#ef4444' },
  ];
};

export const filterEvents = (events: Event[], query: string, categories: string[]) => {
  return events.filter(event => {
    const matchesQuery = !query || 
      event.title.toLowerCase().includes(query.toLowerCase()) ||
      (event.description && event.description.toLowerCase().includes(query.toLowerCase()));
    
    const matchesCategory = categories.length === 0 || 
      (event.category && categories.includes(event.category.id));
    
    return matchesQuery && matchesCategory;
  });
};