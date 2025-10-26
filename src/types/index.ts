// Type definitions for the calendar application
export interface EventCategory {
  id: string;
  name: string;
  color: string;
}

export interface Event {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  description?: string;
  category?: EventCategory;
  location?: string;
  attendees?: string[];
  color?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: Date;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category?: string;
  color?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Appointment {
  id: string;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  duration: number;
  location?: string;
  attendees?: string[];
  status: 'available' | 'booked' | 'cancelled';
  recurring?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    interval: number;
    endDate?: Date;
  };
  bookingSettings?: {
    allowBooking: boolean;
    advanceBookingDays: number;
    minNoticeHours: number;
  };
  color?: string;
}

export type CalendarView = 'month' | 'week' | 'day' | 'year' | 'agenda';

export interface CalendarState {
  currentDate: Date;
  view: CalendarView;
  events: Event[];
  tasks: Task[];
  appointments: Appointment[];
  selectedEvent: Event | null;
  selectedTask: Task | null;
  selectedAppointment: Appointment | null;
  showEventModal: boolean;
  showTaskModal: boolean;
  showAppointmentModal: boolean;
  showSidebar: boolean;
  searchQuery: string;
  selectedCategories: string[];
  isDarkMode: boolean;
}

export interface EventFormData {
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  description: string;
  category: string;
  location: string;
  attendees: string[];
}

export interface TaskFormData {
  title: string;
  description: string;
  dueDate: Date | null;
  priority: 'low' | 'medium' | 'high';
  category: string;
}

export interface AppointmentFormData {
  title: string;
  description: string;
  start: Date;
  end: Date;
  duration: number;
  location: string;
  attendees: string[];
  recurring: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'monthly';
    interval: number;
    endDate: Date | null;
  };
  bookingSettings: {
    allowBooking: boolean;
    advanceBookingDays: number;
    minNoticeHours: number;
  };
}