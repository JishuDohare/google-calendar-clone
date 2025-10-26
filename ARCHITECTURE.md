# Architecture Documentation

## Overview

This document provides an in-depth explanation of the Google Calendar Clone architecture, design decisions, and implementation details.

## System Architecture

### High-Level Architecture

The application follows a single-page application (SPA) architecture with the following layers:

```
┌─────────────────────────────────────────┐
│           Presentation Layer            │
│  (React Components + CSS)               │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│         State Management Layer          │
│  (Context API + useReducer)             │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│          Persistence Layer              │
│  (localStorage)                         │
└─────────────────────────────────────────┘
```

### Component Architecture

#### 1. App Component (Root)
- Entry point for the application
- Wraps entire app with CalendarProvider
- Manages dark mode class application
- Renders Header, Sidebar, Calendar, and Modal components

#### 2. Header Component
- Top navigation bar
- Contains:
  - Menu toggle for sidebar
  - Calendar logo and branding
  - Today button for quick navigation
  - Month navigation controls (previous/next)
  - Current month/year display
  - Settings dropdown with theme and view options

#### 3. Sidebar Component
- Left panel with multiple sections
- Mini Calendar:
  - Monthly date grid
  - Interactive date selection
  - Current date highlighting
  - Month navigation
- Create button with dropdown:
  - Event creation
  - Task creation
  - Appointment creation
- Search functionality
- Category filtering
- Today's events list
- Upcoming events preview

#### 4. Calendar Component (Main View)
- Primary content area
- Integrates react-big-calendar library
- Supports multiple views:
  - Month: Grid layout with dates
  - Week: Time-slotted weekly view
  - Day: Detailed single-day schedule
  - Year: Annual overview (custom component)
  - Agenda: List-based schedule (custom component)
- Event rendering with custom styling
- Drag-and-drop event creation
- Click-to-edit functionality

#### 5. Modal Components
- **EventModal**: Full event creation/editing interface
- **TaskModal**: Task management interface
- **AppointmentModal**: Appointment scheduling interface
- Shared characteristics:
  - Overlay backdrop
  - Click-outside-to-close
  - Form validation
  - Cancel and submit actions

### State Management

#### Context API Structure

```typescript
CalendarContext
├── state: CalendarState
│   ├── currentDate: Date
│   ├── view: CalendarView
│   ├── events: Event[]
│   ├── tasks: Task[]
│   ├── appointments: Appointment[]
│   ├── selectedEvent: Event | null
│   ├── selectedTask: Task | null
│   ├── selectedAppointment: Appointment | null
│   ├── showEventModal: boolean
│   ├── showTaskModal: boolean
│   ├── showAppointmentModal: boolean
│   ├── showSidebar: boolean
│   ├── searchQuery: string
│   ├── selectedCategories: string[]
│   └── isDarkMode: boolean
└── actions: CalendarContextType
    ├── addEvent()
    ├── updateEvent()
    ├── deleteEvent()
    ├── setSelectedEvent()
    ├── setShowEventModal()
    ├── addTask()
    ├── updateTask()
    ├── deleteTask()
    ├── toggleTaskCompletion()
    ├── setSelectedTask()
    ├── setShowTaskModal()
    ├── addAppointment()
    ├── updateAppointment()
    ├── deleteAppointment()
    ├── setSelectedAppointment()
    ├── setShowAppointmentModal()
    ├── setCurrentDate()
    ├── setView()
    ├── setShowSidebar()
    ├── setSearchQuery()
    ├── setSelectedCategories()
    └── toggleDarkMode()
```

#### Reducer Pattern

The application uses a reducer pattern for predictable state updates:

```typescript
function calendarReducer(state: CalendarState, action: CalendarAction): CalendarState {
  switch (action.type) {
    case 'ADD_EVENT':
      return { ...state, events: [...state.events, action.payload] }
    case 'UPDATE_EVENT':
      return {
        ...state,
        events: state.events.map(event =>
          event.id === action.payload.id ? action.payload.event : event
        )
      }
    // ... other cases
  }
}
```

Benefits:
- Centralized state logic
- Type-safe actions
- Predictable state transitions
- Easy to test
- Clear separation of concerns

### Data Flow

#### Event Creation Flow

1. User drags on calendar OR clicks Create button
2. `handleSelectSlot` or `handleCreateEvent` triggered
3. New event object created with default values
4. `setSelectedEvent(newEvent)` updates context
5. `setShowEventModal(true)` opens modal
6. User fills form and clicks Save
7. `handleSubmit` validates and calls `addEvent()`
8. Reducer adds event to state
9. useEffect detects state change
10. localStorage.setItem saves data
11. React re-renders calendar
12. react-big-calendar displays new event

#### Data Persistence Flow

```
Component Action
     │
     ▼
Context Update (dispatch)
     │
     ▼
Reducer Processes Action
     │
     ▼
State Updated
     │
     ▼
useEffect Triggered
     │
     ▼
localStorage.setItem
     │
     ▼
Data Persisted
```

#### Data Loading Flow

```
Application Mount
     │
     ▼
CalendarProvider Init
     │
     ▼
useEffect (mount)
     │
     ▼
localStorage.getItem
     │
     ▼
JSON.parse
     │
     ▼
Date Objects Reconstructed
     │
     ▼
dispatch(LOAD_EVENTS)
     │
     ▼
State Populated
     │
     ▼
Components Render
```

## Technology Choices

### React

**Why React?**
- Component-based architecture for reusability
- Virtual DOM for performance
- Large ecosystem and community
- Excellent developer tools
- Hook API for modern state management

**Alternatives Considered:**
- Vue.js: Simpler learning curve but smaller ecosystem
- Angular: Too heavyweight for this use case
- Svelte: Less mature ecosystem

### TypeScript

**Why TypeScript?**
- Type safety prevents runtime errors
- Better IDE autocomplete and refactoring
- Self-documenting code through types
- Easier to maintain and scale
- Catches bugs at compile time

**Benefits Realized:**
- No type-related runtime errors
- Clear interface contracts
- Confident refactoring
- Better collaboration potential

### Vite

**Why Vite?**
- Lightning-fast HMR (Hot Module Replacement)
- Native ES modules support
- Optimized production builds
- Simple configuration
- Better DX than webpack

**Performance Metrics:**
- Development server start: < 1 second
- HMR updates: < 100ms
- Production build: < 10 seconds

### react-big-calendar

**Why react-big-calendar?**
- Mature and well-maintained
- Multiple view support out of the box
- Customizable styling
- Good documentation
- Active community

**Alternatives Considered:**
- FullCalendar: More features but heavier
- Custom implementation: Too time-consuming
- react-calendar: Less feature-rich

### date-fns

**Why date-fns?**
- Modular and tree-shakeable
- Immutable date handling
- Simple API
- TypeScript support
- Smaller bundle size than Moment.js

**Comparison:**
- Moment.js: 67kb (deprecated)
- date-fns: 13kb (tree-shaken)
- Day.js: 7kb (less features)

### localStorage

**Why localStorage?**
- Simple API
- No backend required for MVP
- Instant data persistence
- 5-10MB storage capacity
- Synchronous operations

**Limitations:**
- Single-user only
- No cross-device sync
- Data tied to browser
- Limited to strings
- Potential quota errors

**Future Migration Path:**
```
localStorage → IndexedDB → REST API → Real-time Database
```

## Design Patterns

### 1. Provider Pattern
Used for global state management via Context API.

```typescript
export function CalendarProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(calendarReducer, initialState)
  return (
    <CalendarContext.Provider value={value}>
      {children}
    </CalendarContext.Provider>
  )
}
```

### 2. Custom Hook Pattern
Encapsulates context consumption logic.

```typescript
export function useCalendar() {
  const context = useContext(CalendarContext)
  if (context === undefined) {
    throw new Error('useCalendar must be used within a CalendarProvider')
  }
  return context
}
```

### 3. Compound Component Pattern
Modal components with consistent structure.

```typescript
<Modal>
  <Modal.Header />
  <Modal.Body />
  <Modal.Footer />
</Modal>
```

### 4. Controlled Component Pattern
Form inputs managed by React state.

```typescript
<input
  value={formData.title}
  onChange={e => handleInputChange('title', e.target.value)}
/>
```

## Performance Considerations

### Optimization Techniques

1. **Memoization**
   - useCallback for event handlers
   - useMemo for computed values
   - React.memo for expensive components

2. **Lazy Loading**
   - Code splitting by route (future)
   - Dynamic imports for modals (future)

3. **Efficient Re-renders**
   - Minimal state updates
   - Proper key props in lists
   - Avoid inline function creation

4. **DOM Optimization**
   - CSS transforms for animations
   - will-change hints for GPU acceleration
   - Debounced search input

### Bundle Size Optimization

```
react-big-calendar: ~150kb
date-fns: ~13kb (tree-shaken)
lucide-react: ~2kb per icon
Total: ~200kb (gzipped: ~70kb)
```

## Security Considerations

### Current Implementation

1. **XSS Prevention**
   - React's built-in escaping
   - No dangerouslySetInnerHTML usage
   - Sanitized user inputs

2. **Data Validation**
   - Form validation before submission
   - Type checking with TypeScript
   - Required field enforcement

### Future Security Enhancements

1. **Backend Integration**
   - JWT authentication
   - HTTPS only
   - CSRF protection
   - Rate limiting
   - Input sanitization
   - SQL injection prevention

2. **Data Privacy**
   - Encrypted storage
   - User data isolation
   - Audit logging
   - GDPR compliance

## Testing Strategy

### Unit Tests (Future)
```typescript
describe('EventModal', () => {
  it('validates required title field', () => {})
  it('creates event with correct data', () => {})
  it('updates existing event', () => {})
  it('deletes event with confirmation', () => {})
})
```

### Integration Tests (Future)
```typescript
describe('Calendar Event Flow', () => {
  it('creates event via drag and drop', () => {})
  it('persists event to localStorage', () => {})
  it('loads event on page refresh', () => {})
})
```

### E2E Tests (Future)
```typescript
describe('User Journey', () => {
  it('completes full event lifecycle', () => {})
})
```

## Deployment Considerations

### Build Process

```bash
npm run build
```

Output: Optimized static files in `dist/` directory

### Hosting Options

1. **Vercel** (Recommended)
   - Zero configuration
   - Automatic deployments
   - CDN distribution
   - Free tier available

2. **Netlify**
   - Similar to Vercel
   - Built-in form handling
   - Split testing

3. **GitHub Pages**
   - Free hosting
   - Custom domain support
   - Requires manual deployment

### Environment Variables

```env
VITE_API_URL=http://localhost:3000 (future)
VITE_APP_NAME=Google Calendar Clone
```

## Maintenance and Scalability

### Code Maintainability

- **TypeScript**: Strong typing prevents errors
- **ESLint**: Enforces code consistency
- **Component structure**: Clear separation of concerns
- **Documentation**: Inline comments and external docs

### Scalability Considerations

1. **State Management**
   - Current: Context API (good for small-medium apps)
   - Future: Redux or Zustand for larger scale

2. **Data Layer**
   - Current: localStorage (single user)
   - Future: REST API with database

3. **Performance**
   - Current: Client-side rendering
   - Future: Server-side rendering for SEO

4. **Features**
   - Modular architecture allows easy feature addition
   - Type system ensures changes don't break existing code

## Lessons Learned

### What Went Well

1. Component architecture scales well
2. TypeScript caught many potential bugs
3. react-big-calendar provided solid foundation
4. Context API sufficient for current complexity
5. localStorage provides good UX without backend

### Challenges Faced

1. Date serialization/deserialization complexity
2. react-big-calendar customization limitations
3. Managing multiple modal states
4. CSS specificity conflicts with library styles
5. Type definitions for external libraries

### Solutions Implemented

1. Centralized date parsing logic in useEffect hooks
2. Custom wrapper components for calendar views
3. Single source of truth for modal visibility
4. Scoped CSS with component-specific classes
5. Custom type definitions where needed

## Conclusion

This architecture provides a solid foundation for a calendar application with room for growth. The modular design, type safety, and clear separation of concerns make it maintainable and extensible. Future enhancements can be added incrementally without major refactoring.

