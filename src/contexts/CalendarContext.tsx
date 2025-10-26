/**
 * CalendarContext - Global state management for the calendar application
 * 
 * This context provides centralized state management using React's Context API
 * and useReducer hook. It manages all calendar-related data including events,
 * tasks, appointments, and UI state.
 * 
 * Architecture:
 * - Uses reducer pattern for predictable state updates
 * - Integrates with localStorage for data persistence
 * - Provides action creators for all state modifications
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { CalendarState, Event, Task, Appointment, CalendarView } from '../types/context';

/**
 * CalendarContextType interface defines all available actions and state
 * accessible to components consuming this context.
 */
export interface CalendarContextType {
  state: CalendarState;
  
  // Event management actions
  addEvent: (event: Event) => void;
  updateEvent: (id: string, event: Event) => void;
  deleteEvent: (id: string) => void;
  setSelectedEvent: (event: Event | null) => void;
  setShowEventModal: (show: boolean) => void;
  
  // Task management actions
  addTask: (task: Task) => void;
  updateTask: (id: string, task: Task) => void;
  deleteTask: (id: string) => void;
  toggleTaskCompletion: (id: string) => void;
  setSelectedTask: (task: Task | null) => void;
  setShowTaskModal: (show: boolean) => void;
  
  // Appointment management actions
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (id: string, appointment: Appointment) => void;
  deleteAppointment: (id: string) => void;
  setSelectedAppointment: (appointment: Appointment | null) => void;
  setShowAppointmentModal: (show: boolean) => void;
  
  // UI state actions
  setCurrentDate: (date: Date) => void;
  setView: (view: CalendarView) => void;
  setShowSidebar: (show: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategories: (categories: string[]) => void;
  toggleDarkMode: () => void;
}

/**
 * CalendarAction - Union type of all possible actions
 * 
 * This discriminated union ensures type safety for all state updates.
 * Each action type has a specific payload structure.
 */
type CalendarAction =
  // Event actions
  | { type: 'ADD_EVENT'; payload: Event }
  | { type: 'UPDATE_EVENT'; payload: { id: string; event: Event } }
  | { type: 'DELETE_EVENT'; payload: string }
  | { type: 'SET_SELECTED_EVENT'; payload: Event | null }
  | { type: 'SET_SHOW_EVENT_MODAL'; payload: boolean }
  
  // Task actions
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: { id: string; task: Task } }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'TOGGLE_TASK_COMPLETION'; payload: string }
  | { type: 'SET_SELECTED_TASK'; payload: Task | null }
  | { type: 'SET_SHOW_TASK_MODAL'; payload: boolean }
  
  // Appointment actions
  | { type: 'ADD_APPOINTMENT'; payload: Appointment }
  | { type: 'UPDATE_APPOINTMENT'; payload: { id: string; appointment: Appointment } }
  | { type: 'DELETE_APPOINTMENT'; payload: string }
  | { type: 'SET_SELECTED_APPOINTMENT'; payload: Appointment | null }
  | { type: 'SET_SHOW_APPOINTMENT_MODAL'; payload: boolean }
  
  // UI state actions
  | { type: 'SET_CURRENT_DATE'; payload: Date }
  | { type: 'SET_VIEW'; payload: CalendarView }
  | { type: 'SET_SHOW_SIDEBAR'; payload: boolean }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_SELECTED_CATEGORIES'; payload: string[] }
  | { type: 'TOGGLE_DARK_MODE' }
  
  // Data loading actions (from localStorage)
  | { type: 'LOAD_EVENTS'; payload: Event[] }
  | { type: 'LOAD_TASKS'; payload: Task[] }
  | { type: 'LOAD_APPOINTMENTS'; payload: Appointment[] };

/**
 * Initial state for the calendar application
 * 
 * Default values:
 * - currentDate: Today's date
 * - view: Month view (most common starting view)
 * - Empty arrays for events, tasks, appointments (loaded from localStorage)
 * - All modals closed
 * - Sidebar visible by default
 * - No active search or filters
 * - Light mode by default
 */
const initialState: CalendarState = {
  currentDate: new Date(),
  view: 'month',
  events: [],
  tasks: [],
  appointments: [],
  selectedEvent: null,
  selectedTask: null,
  selectedAppointment: null,
  showEventModal: false,
  showTaskModal: false,
  showAppointmentModal: false,
  showSidebar: true,
  searchQuery: '',
  selectedCategories: [],
  isDarkMode: false,
};

/**
 * calendarReducer - Pure function that handles all state updates
 * 
 * This reducer follows Redux patterns:
 * - Never mutates state directly
 * - Returns new state object for each action
 * - Uses switch statement for action type handling
 * 
 * @param state - Current calendar state
 * @param action - Action object with type and payload
 * @returns New state object
 */
function calendarReducer(state: CalendarState, action: CalendarAction): CalendarState {
  switch (action.type) {
    // Event CRUD operations
    case 'ADD_EVENT':
      return {
        ...state,
        events: [...state.events, action.payload],  // Immutable array update
      };
    case 'UPDATE_EVENT':
      return {
        ...state,
        events: state.events.map(event =>
          event.id === action.payload.id ? action.payload.event : event  // Replace matching event
        ),
      };
    case 'DELETE_EVENT':
      return {
        ...state,
        events: state.events.filter(event => event.id !== action.payload),  // Remove by ID
      };
    case 'SET_SELECTED_EVENT':
      return {
        ...state,
        selectedEvent: action.payload,
      };
    case 'SET_SHOW_EVENT_MODAL':
      return {
        ...state,
        showEventModal: action.payload,
      };
    case 'ADD_TASK':
      return {
        ...state,
        tasks: [...state.tasks, action.payload],
      };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id ? action.payload.task : task
        ),
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
      };
    case 'TOGGLE_TASK_COMPLETION':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload ? { ...task, completed: !task.completed } : task
        ),
      };
    case 'SET_SELECTED_TASK':
      return {
        ...state,
        selectedTask: action.payload,
      };
    case 'SET_SHOW_TASK_MODAL':
      return {
        ...state,
        showTaskModal: action.payload,
      };
    case 'ADD_APPOINTMENT':
      return {
        ...state,
        appointments: [...state.appointments, action.payload],
      };
    case 'UPDATE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.map(appointment =>
          appointment.id === action.payload.id ? action.payload.appointment : appointment
        ),
      };
    case 'DELETE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.filter(appointment => appointment.id !== action.payload),
      };
    case 'SET_SELECTED_APPOINTMENT':
      return {
        ...state,
        selectedAppointment: action.payload,
      };
    case 'SET_SHOW_APPOINTMENT_MODAL':
      return {
        ...state,
        showAppointmentModal: action.payload,
      };
    case 'SET_CURRENT_DATE':
      return {
        ...state,
        currentDate: action.payload,
      };
    case 'SET_VIEW':
      return {
        ...state,
        view: action.payload,
      };
    case 'SET_SHOW_SIDEBAR':
      return {
        ...state,
        showSidebar: action.payload,
      };
    case 'SET_SEARCH_QUERY':
      return {
        ...state,
        searchQuery: action.payload,
      };
    case 'SET_SELECTED_CATEGORIES':
      return {
        ...state,
        selectedCategories: action.payload,
      };
    case 'TOGGLE_DARK_MODE':
      return {
        ...state,
        isDarkMode: !state.isDarkMode,
      };
    case 'LOAD_EVENTS':
      return {
        ...state,
        events: action.payload,
      };
    case 'LOAD_TASKS':
      return {
        ...state,
        tasks: action.payload,
      };
    case 'LOAD_APPOINTMENTS':
      return {
        ...state,
        appointments: action.payload,
      };
    default:
      return state;
  }
}

/**
 * Create the calendar context with undefined as default
 * This forces consumers to use the provider
 */
const CalendarContext = createContext<CalendarContextType | undefined>(undefined);

/**
 * CalendarProvider - Context provider component
 * 
 * Wraps the application and provides calendar state and actions to all children.
 * Handles:
 * - State management via useReducer
 * - Data persistence via localStorage
 * - Automatic loading on mount
 * - Automatic saving on state changes
 * 
 * @param children - Child components that can access the context
 */
export function CalendarProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(calendarReducer, initialState);

  /**
   * Effect: Load persisted data from localStorage on mount
   * 
   * Runs once when component mounts (empty dependency array).
   * Loads events, tasks, and appointments from localStorage.
   * 
   * Critical: Date strings must be converted back to Date objects
   * since JSON.stringify converts Dates to ISO strings.
   */
  useEffect(() => {
    // Load events
    const savedEvents = localStorage.getItem('calendar-events');
    console.log('Loading events from localStorage:', savedEvents);
    if (savedEvents) {
      try {
        const events = JSON.parse(savedEvents).map((event: any) => ({
          ...event,
          start: new Date(event.start),  // Parse ISO string to Date
          end: new Date(event.end),      // Parse ISO string to Date
          category: event.category || undefined,
        }));
        console.log('Parsed events:', events);
        dispatch({ type: 'LOAD_EVENTS', payload: events });
      } catch (error) {
        console.error('Error loading events:', error);
        // Graceful degradation: app continues with empty events array
      }
    }

    const savedTasks = localStorage.getItem('calendar-tasks');
    if (savedTasks) {
      try {
        const tasks = JSON.parse(savedTasks).map((task: any) => ({
          ...task,
          dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
          createdAt: new Date(task.createdAt),
          updatedAt: new Date(task.updatedAt),
        }));
        dispatch({ type: 'LOAD_TASKS', payload: tasks });
      } catch (error) {
        console.error('Error loading tasks:', error);
      }
    }

    const savedAppointments = localStorage.getItem('calendar-appointments');
    if (savedAppointments) {
      try {
        const appointments = JSON.parse(savedAppointments).map((appointment: any) => ({
          ...appointment,
          start: new Date(appointment.start),
          end: new Date(appointment.end),
          recurring: appointment.recurring ? {
            ...appointment.recurring,
            endDate: appointment.recurring.endDate ? new Date(appointment.recurring.endDate) : undefined,
          } : undefined,
        }));
        dispatch({ type: 'LOAD_APPOINTMENTS', payload: appointments });
      } catch (error) {
        console.error('Error loading appointments:', error);
      }
    }
  }, []);

  /**
   * Effect: Persist events to localStorage whenever they change
   * 
   * Triggers on any event array modification (add, update, delete).
   * Serializes entire events array to JSON and saves to localStorage.
   * 
   * Note: Date objects automatically serialize to ISO strings.
   */
  useEffect(() => {
    console.log('Saving events to localStorage:', state.events);
    localStorage.setItem('calendar-events', JSON.stringify(state.events));
  }, [state.events]);

  useEffect(() => {
    localStorage.setItem('calendar-tasks', JSON.stringify(state.tasks));
  }, [state.tasks]);

  useEffect(() => {
    localStorage.setItem('calendar-appointments', JSON.stringify(state.appointments));
  }, [state.appointments]);

  const addEvent = (event: Event) => {
    dispatch({ type: 'ADD_EVENT', payload: event });
  };

  const updateEvent = (id: string, event: Event) => {
    dispatch({ type: 'UPDATE_EVENT', payload: { id, event } });
  };

  const deleteEvent = (id: string) => {
    dispatch({ type: 'DELETE_EVENT', payload: id });
  };

  const setSelectedEvent = (event: Event | null) => {
    dispatch({ type: 'SET_SELECTED_EVENT', payload: event });
  };

  const setShowEventModal = (show: boolean) => {
    dispatch({ type: 'SET_SHOW_EVENT_MODAL', payload: show });
  };

  const addTask = (task: Task) => {
    dispatch({ type: 'ADD_TASK', payload: task });
  };

  const updateTask = (id: string, task: Task) => {
    dispatch({ type: 'UPDATE_TASK', payload: { id, task } });
  };

  const deleteTask = (id: string) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  };

  const toggleTaskCompletion = (id: string) => {
    dispatch({ type: 'TOGGLE_TASK_COMPLETION', payload: id });
  };

  const setSelectedTask = (task: Task | null) => {
    dispatch({ type: 'SET_SELECTED_TASK', payload: task });
  };

  const setShowTaskModal = (show: boolean) => {
    dispatch({ type: 'SET_SHOW_TASK_MODAL', payload: show });
  };

  const addAppointment = (appointment: Appointment) => {
    dispatch({ type: 'ADD_APPOINTMENT', payload: appointment });
  };

  const updateAppointment = (id: string, appointment: Appointment) => {
    dispatch({ type: 'UPDATE_APPOINTMENT', payload: { id, appointment } });
  };

  const deleteAppointment = (id: string) => {
    dispatch({ type: 'DELETE_APPOINTMENT', payload: id });
  };

  const setSelectedAppointment = (appointment: Appointment | null) => {
    dispatch({ type: 'SET_SELECTED_APPOINTMENT', payload: appointment });
  };

  const setShowAppointmentModal = (show: boolean) => {
    dispatch({ type: 'SET_SHOW_APPOINTMENT_MODAL', payload: show });
  };

  const setCurrentDate = (date: Date) => {
    dispatch({ type: 'SET_CURRENT_DATE', payload: date });
  };

  const setView = (view: CalendarView) => {
    dispatch({ type: 'SET_VIEW', payload: view });
  };

  const setShowSidebar = (show: boolean) => {
    dispatch({ type: 'SET_SHOW_SIDEBAR', payload: show });
  };

  const setSearchQuery = (query: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
  };

  const setSelectedCategories = (categories: string[]) => {
    dispatch({ type: 'SET_SELECTED_CATEGORIES', payload: categories });
  };

  const toggleDarkMode = () => {
    dispatch({ type: 'TOGGLE_DARK_MODE' });
  };

  const value: CalendarContextType = {
    state,
    addEvent,
    updateEvent,
    deleteEvent,
    setSelectedEvent,
    setShowEventModal,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    setSelectedTask,
    setShowTaskModal,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    setSelectedAppointment,
    setShowAppointmentModal,
    setCurrentDate,
    setView,
    setShowSidebar,
    setSearchQuery,
    setSelectedCategories,
    toggleDarkMode,
  };

  return <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>;
}

/**
 * useCalendar - Custom hook for consuming calendar context
 * 
 * Provides type-safe access to calendar state and actions.
 * Throws error if used outside of CalendarProvider to catch mistakes early.
 * 
 * Usage:
 *   const { state, addEvent, updateEvent } = useCalendar()
 * 
 * @throws Error if used outside CalendarProvider
 * @returns CalendarContextType with state and actions
 */
export function useCalendar() {
  const context = useContext(CalendarContext);
  if (context === undefined) {
    throw new Error('useCalendar must be used within a CalendarProvider');
  }
  return context;
}