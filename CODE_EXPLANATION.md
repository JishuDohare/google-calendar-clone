# Code Explanation

This document provides detailed explanations of key code sections, design decisions, and implementation details.

## Table of Contents

- [State Management](#state-management)
- [Component Implementation](#component-implementation)
- [Data Persistence](#data-persistence)
- [Event Handling](#event-handling)
- [Date Management](#date-management)
- [Styling Approach](#styling-approach)

## State Management

### CalendarContext Implementation

The application uses React Context API with useReducer for centralized state management.

#### Context Setup

```typescript
// contexts/CalendarContext.tsx

// Define the shape of our global state
interface CalendarState {
  currentDate: Date           // Currently displayed date
  view: CalendarView          // Active view (month/week/day/year/agenda)
  events: Event[]             // All events
  tasks: Task[]               // All tasks
  appointments: Appointment[] // All appointments
  // ... modal and UI state
}
```

**Rationale**: This structure keeps all calendar-related state in one place, making it easy to access and modify from any component.

#### Reducer Pattern

```typescript
function calendarReducer(state: CalendarState, action: CalendarAction): CalendarState {
  switch (action.type) {
    case 'ADD_EVENT':
      // Return new state with event added
      return {
        ...state,
        events: [...state.events, action.payload]
      }
    case 'UPDATE_EVENT':
      // Return new state with event updated
      return {
        ...state,
        events: state.events.map(event =>
          event.id === action.payload.id ? action.payload.event : event
        )
      }
    case 'DELETE_EVENT':
      // Return new state with event removed
      return {
        ...state,
        events: state.events.filter(event => event.id !== action.payload)
      }
  }
}
```

**Key Points**:
- Immutable updates using spread operator
- Each case returns a new state object
- Array methods (map, filter) create new arrays
- No direct state mutation

#### Custom Hook

```typescript
export function useCalendar() {
  const context = useContext(CalendarContext)
  if (context === undefined) {
    throw new Error('useCalendar must be used within a CalendarProvider')
  }
  return context
}
```

**Benefits**:
- Centralized error handling
- Type-safe context consumption
- Clear usage pattern
- Prevents usage outside provider

## Component Implementation

### Calendar Component

The main calendar component integrates react-big-calendar with custom logic.

#### Event Aggregation

```typescript
const getAllCalendarItems = () => {
  // Transform events for calendar display
  const events = state.events.map(event => ({
    ...event,
    type: 'event',
    originalEvent: event,
  }))

  // Transform tasks into calendar items
  const tasks = state.tasks
    .filter(task => task.dueDate)  // Only tasks with due dates
    .map(task => ({
      id: task.id,
      title: `📝 ${task.title}`,    // Add icon prefix
      start: task.dueDate!,
      end: task.dueDate!,
      allDay: true,                 // Tasks are all-day
      type: 'task',
      originalTask: task,
    }))

  // Transform appointments for calendar display
  const appointments = state.appointments.map(appointment => ({
    ...appointment,
    type: 'appointment',
    originalAppointment: appointment,
  }))

  // Combine all items
  return [...events, ...tasks, ...appointments]
}
```

**Explanation**:
- Single array for react-big-calendar
- Type field enables different styling
- Original object preserved for editing
- Tasks filtered by due date presence

#### Drag-and-Drop Event Creation

```typescript
const handleSelectSlot = ({ start, end }: { start: Date; end: Date }) => {
  // Create new event object with selected time range
  const newEvent: Event = {
    id: Date.now().toString(),  // Unique ID from timestamp
    title: '',                   // Empty title for user to fill
    start,                       // Selected start time
    end,                         // Selected end time
    allDay: false,
    description: '',
    location: '',
    category: 'work',           // Default category
    reminders: [],
    color: '#3b82f6',          // Default color
  }
  
  // Open modal with pre-filled times
  setSelectedEvent(newEvent)
  setShowEventModal(true)
}
```

**Design Decision**: Create event object immediately but don't save until user confirms. This provides instant feedback while preventing accidental empty events.

#### Event Styling

```typescript
const eventStyleGetter = (event: any) => {
  let backgroundColor = '#3b82f6'  // Default blue
  let opacity = 1

  // Style based on item type
  if (event.type === 'task') {
    const priority = event.originalTask.priority
    switch (priority) {
      case 'high':   backgroundColor = '#ef4444'; break  // Red
      case 'medium': backgroundColor = '#f59e0b'; break  // Orange
      case 'low':    backgroundColor = '#10b981'; break  // Green
    }
  } else if (event.type === 'appointment') {
    const status = event.originalAppointment.status
    switch (status) {
      case 'booked':    backgroundColor = '#8b5cf6'; break  // Purple
      case 'available': backgroundColor = '#06b6d4'; opacity = 0.7; break  // Cyan
      case 'cancelled': backgroundColor = '#6b7280'; opacity = 0.5; break  // Gray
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
  }
}
```

**Purpose**: Visual differentiation of events, tasks, and appointments through color coding.

### EventModal Component

#### Form State Management

```typescript
const [formData, setFormData] = useState<EventFormData>({
  title: '',
  start: new Date(),
  end: new Date(Date.now() + 60 * 60 * 1000),  // 1 hour later
  allDay: false,
  description: '',
  category: '',
  location: '',
  attendees: [],
})
```

**Note**: Separate form state from global state allows editing without affecting displayed events until save.

#### Edit vs Create Mode

```typescript
useEffect(() => {
  if (state.selectedEvent) {
    if (state.selectedEvent.id && state.selectedEvent.title) {
      // Editing existing event - populate form
      setIsEditing(true)
      setFormData({
        title: state.selectedEvent.title,
        start: state.selectedEvent.start,
        // ... other fields
      })
    } else {
      // Creating new event - use default values with selected times
      setIsEditing(false)
      setFormData({
        title: '',
        start: state.selectedEvent.start,
        end: state.selectedEvent.end,
        // ... defaults
      })
    }
  }
}, [state.selectedEvent])
```

**Logic**: Presence of ID and title indicates existing event. This allows pre-filling time slots for new events while maintaining edit capability.

#### Form Submission

```typescript
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault()
  
  // Validation
  if (!formData.title.trim()) {
    alert('Please enter a title for the event')
    return
  }

  // Find selected category object
  const selectedCategory = categories.find(cat => cat.id === formData.category)
  
  // Prepare event data
  const eventData = {
    ...formData,
    category: selectedCategory,       // Full category object
    color: selectedCategory?.color || '#4285f4',  // Category color or default
  }

  // Save based on mode
  if (isEditing && state.selectedEvent) {
    updateEvent(state.selectedEvent.id, createEvent(eventData))
  } else {
    addEvent(createEvent(eventData))
  }

  handleClose()
}
```

**Process**:
1. Prevent default form submission
2. Validate required fields
3. Transform form data to event object
4. Call appropriate context method
5. Close modal and reset form

### Sidebar Component

#### Mini Calendar Implementation

```typescript
const getDaysInMonth = (date: Date) => {
  const year = date.getFullYear()
  const month = date.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startingDayOfWeek = firstDay.getDay()

  const days: (Date | null)[] = []
  
  // Add empty cells for days before month start
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null)
  }
  
  // Add actual days of month
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(new Date(year, month, day))
  }
  
  return days
}
```

**Algorithm**:
1. Calculate first and last day of month
2. Determine starting day of week (0=Sunday)
3. Add null entries for offset
4. Add actual date objects for each day
5. Return flat array for grid rendering

#### Date Comparison Functions

```typescript
const isToday = (date: Date | null) => {
  if (!date) return false
  const today = new Date()
  return date.getDate() === today.getDate() &&
         date.getMonth() === today.getMonth() &&
         date.getFullYear() === today.getFullYear()
}

const isSelected = (date: Date | null) => {
  if (!date) return false
  return date.getDate() === state.currentDate.getDate() &&
         date.getMonth() === state.currentDate.getMonth() &&
         date.getFullYear() === state.currentDate.getFullYear()
}
```

**Rationale**: Date comparison requires checking all components (day, month, year) due to time components in Date objects.

## Data Persistence

### localStorage Integration

#### Saving Data

```typescript
useEffect(() => {
  console.log('Saving events to localStorage:', state.events)
  localStorage.setItem('calendar-events', JSON.stringify(state.events))
}, [state.events])
```

**Trigger**: Any change to events array triggers save. useEffect dependency ensures automatic synchronization.

#### Loading Data

```typescript
useEffect(() => {
  const savedEvents = localStorage.getItem('calendar-events')
  console.log('Loading events from localStorage:', savedEvents)
  
  if (savedEvents) {
    try {
      const events = JSON.parse(savedEvents).map((event: any) => ({
        ...event,
        start: new Date(event.start),  // Parse date string to Date object
        end: new Date(event.end),      // Parse date string to Date object
        category: event.category || undefined,
      }))
      console.log('Parsed events:', events)
      dispatch({ type: 'LOAD_EVENTS', payload: events })
    } catch (error) {
      console.error('Error loading events:', error)
    }
  }
}, [])  // Empty dependency array = run once on mount
```

**Critical Steps**:
1. Retrieve JSON string from localStorage
2. Parse JSON to objects
3. Convert date strings back to Date objects
4. Dispatch to populate state
5. Error handling prevents app crash

### Date Serialization Issue

**Problem**: Date objects become strings when serialized to JSON.

```javascript
JSON.stringify({ date: new Date('2025-10-25') })
// Result: '{"date":"2025-10-25T00:00:00.000Z"}'
```

**Solution**: Reconstruct Date objects when loading:

```typescript
start: new Date(event.start)  // Converts string to Date
```

## Event Handling

### Event Click Handler

```typescript
const handleSelectEvent = (event: any) => {
  // Determine event type and open appropriate modal
  if (event.type === 'event') {
    setSelectedEvent(event.originalEvent)
    setShowEventModal(true)
  } else if (event.type === 'task') {
    setSelectedTask(event.originalTask)
    setShowTaskModal(true)
  } else if (event.type === 'appointment') {
    setSelectedAppointment(event.originalAppointment)
    setShowAppointmentModal(true)
  }
}
```

**Design**: Type field determines which modal to open. Original object passed for editing.

### Delete Handler

```typescript
const handleDelete = () => {
  if (isEditing && state.selectedEvent && state.selectedEvent.id) {
    if (window.confirm('Are you sure you want to delete this event?')) {
      deleteEvent(state.selectedEvent.id)
      handleClose()
    }
  }
}
```

**Safety Measures**:
- Check if in edit mode
- Verify event exists
- Confirm with user
- Only then delete and close

## Date Management

### Date Utilities

```typescript
// utils/calendarUtils.ts

export const formatDate = (date: Date, format: string): string => {
  // Use date-fns for consistent formatting
  return dateFnsFormat(date, format)
}

export const getEventsForDate = (events: Event[], date: Date): Event[] => {
  // Filter events for specific date
  return events.filter(event => {
    const eventDate = new Date(event.start)
    return eventDate.getDate() === date.getDate() &&
           eventDate.getMonth() === date.getMonth() &&
           eventDate.getFullYear() === date.getFullYear()
  })
}
```

**Centralization**: Date operations in utility functions prevent duplication and ensure consistency.

### Time Zone Handling

Current implementation uses local time zone:

```typescript
const date = new Date()  // User's local time
```

**Future Enhancement**: Add time zone selection and conversion for multi-timezone support.

## Styling Approach

### CSS Architecture

```
Component-scoped CSS
├── Base styles in .css file
├── Dark mode variants with .app.dark prefix
├── Hover/focus/active states
└── Media queries for responsiveness
```

### Dark Mode Implementation

```css
/* Light mode (default) */
.header {
  background: #f8f9fa;
  color: #3c4043;
}

/* Dark mode override */
.app.dark .header {
  background: #2d2e30;
  color: #e8eaed;
}
```

**Mechanism**: Dark mode class on root element cascades to all children.

### Transition Effects

```css
.event-item {
  transition: all 0.2s ease;
}

.event-item:hover {
  background: #f8f9fa;
  transform: translateY(-1px);
}
```

**Performance**: Hardware-accelerated transforms used for smooth animations.

### Responsive Design

```css
@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    height: auto;
  }
}
```

**Strategy**: Mobile-first breakpoints with progressive enhancement.

## Error Handling

### Try-Catch Blocks

```typescript
try {
  const events = JSON.parse(savedEvents)
  dispatch({ type: 'LOAD_EVENTS', payload: events })
} catch (error) {
  console.error('Error loading events:', error)
  // App continues with empty events array
}
```

**Graceful Degradation**: Parse errors don't crash the app; user starts with clean slate.

### Form Validation

```typescript
if (!formData.title.trim()) {
  alert('Please enter a title for the event')
  return
}
```

**User Feedback**: Clear error messages guide user to fix issues.

## Performance Optimizations

### Memoization Opportunities (Future)

```typescript
// Memoize expensive computations
const sortedEvents = useMemo(
  () => state.events.sort((a, b) => a.start.getTime() - b.start.getTime()),
  [state.events]
)

// Memoize event handlers
const handleDateClick = useCallback(
  (date: Date) => setCurrentDate(date),
  [setCurrentDate]
)
```

### Debouncing Search (Future)

```typescript
const debouncedSearch = useCallback(
  debounce((query: string) => setSearchQuery(query), 300),
  []
)
```

## Testing Considerations

### Unit Test Examples (Future Implementation)

```typescript
describe('calendarReducer', () => {
  it('adds event to state', () => {
    const initialState = { events: [] }
    const action = { type: 'ADD_EVENT', payload: mockEvent }
    const newState = calendarReducer(initialState, action)
    expect(newState.events).toHaveLength(1)
    expect(newState.events[0]).toEqual(mockEvent)
  })
})
```

### Integration Test Examples (Future)

```typescript
describe('Event Creation Flow', () => {
  it('creates event via form submission', async () => {
    render(<App />)
    fireEvent.click(screen.getByText('Create'))
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Test Event' } })
    fireEvent.click(screen.getByText('Save'))
    expect(await screen.findByText('Test Event')).toBeInTheDocument()
  })
})
```

## Conclusion

This codebase prioritizes:
- Type safety through TypeScript
- Maintainability through clear separation of concerns
- User experience through smooth interactions
- Data integrity through proper state management
- Extensibility through modular architecture

Each design decision balances immediate needs with future scalability.

