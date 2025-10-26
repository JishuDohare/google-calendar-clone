# Google Calendar Clone

A high-fidelity, full-stack clone of Google Calendar built with React, TypeScript, and modern web technologies. This application replicates the core functionality of Google Calendar with smooth interactions, responsive design, and persistent data storage.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Setup and Installation](#setup-and-installation)
- [Usage](#usage)
- [Business Logic and Edge Cases](#business-logic-and-edge-cases)
- [Animations and Interactions](#animations-and-interactions)
- [Future Enhancements](#future-enhancements)
- [Project Structure](#project-structure)

## Features

### Core Functionality

- **Multiple Calendar Views**
  - Month View: Traditional grid layout showing the entire month
  - Week View: Detailed weekly schedule with time slots
  - Day View: Focused single-day view with hourly breakdown
  - Year View: Annual overview for long-term planning
  - Agenda View: List-based schedule view

- **Event Management**
  - Create events via drag-and-drop or manual entry
  - Edit existing events with full detail modification
  - Delete events with confirmation
  - Support for all-day and timed events
  - Event categories with color coding
  - Location and description fields
  - Attendee management

- **Task Management**
  - Create and manage tasks with priorities
  - Set due dates for tasks
  - Mark tasks as complete/incomplete
  - Priority levels: High, Medium, Low
  - Visual integration with calendar events

- **Appointment Scheduling**
  - Create appointment slots
  - Mark availability status
  - Set recurring appointments
  - Configure booking settings
  - Define advance booking parameters

- **User Interface**
  - Responsive sidebar with mini calendar
  - Category filtering system
  - Search functionality for events
  - Dark mode support
  - Smooth transitions and animations
  - Interactive date navigation
  - Settings dropdown with view controls

### Additional Features

- Persistent data storage using localStorage
- Real-time event updates
- Interactive mini calendar for quick navigation
- Event color customization by category
- Today's events summary
- Upcoming events preview
- Collapsible sidebar

## Technology Stack

### Frontend

- **React 18**: Core UI library for component-based architecture
- **TypeScript**: Type-safe development for better code quality
- **Vite**: Fast build tool and development server
- **react-big-calendar**: Calendar component library for view rendering
- **date-fns**: Modern date utility library
- **lucide-react**: Icon library for UI elements
- **CSS3**: Custom styling with modern CSS features

### State Management

- **React Context API**: Global state management
- **useReducer Hook**: Complex state logic handling
- **localStorage**: Client-side data persistence

### Development Tools

- **ESLint**: Code quality and consistency
- **npm**: Package management

## Architecture

### Component Hierarchy

```
App
├── Header
│   ├── Navigation Controls
│   ├── Date Display
│   └── Settings Dropdown
├── Sidebar
│   ├── Mini Calendar
│   ├── Create Dropdown
│   ├── Search
│   ├── Category Filter
│   ├── Today's Events
│   └── Upcoming Events
├── Calendar (Main View)
│   ├── Month View
│   ├── Week View
│   ├── Day View
│   ├── Year View
│   └── Agenda View
└── Modals
    ├── Event Modal
    ├── Task Modal
    └── Appointment Modal
```

### State Management Architecture

The application uses React Context API with useReducer for centralized state management:

- **CalendarContext**: Global state provider
- **CalendarReducer**: State mutation logic
- **Actions**: Type-safe action creators
- **Selectors**: Derived state computations

### Data Flow

1. **User Interaction**: User triggers an action (create, edit, delete)
2. **Action Dispatch**: Component dispatches action to reducer
3. **State Update**: Reducer processes action and updates state
4. **Persistence**: useEffect hook saves state to localStorage
5. **UI Update**: React re-renders affected components
6. **View Sync**: Calendar library reflects new state

### Data Models

#### Event
```typescript
{
  id: string
  title: string
  start: Date
  end: Date
  allDay: boolean
  description: string
  category: EventCategory
  location: string
  attendees: string[]
  color: string
}
```

#### Task
```typescript
{
  id: string
  title: string
  description: string
  dueDate: Date
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  category: string
  color: string
  createdAt: Date
  updatedAt: Date
}
```

#### Appointment
```typescript
{
  id: string
  title: string
  start: Date
  end: Date
  duration: number
  status: 'available' | 'booked' | 'cancelled'
  recurring: RecurringConfig
  bookingSettings: BookingConfig
}
```

## Setup and Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation Steps

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd google-calendar-clone
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Open in Browser**
   Navigate to `http://localhost:5173` (default Vite port)

### Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist` directory.

### Run Production Build Locally

```bash
npm run preview
```

## Usage

### Creating Events

**Method 1: Drag and Drop**
1. Click and drag on the calendar to select a time range
2. Event creation modal opens automatically
3. Fill in event details
4. Click "Save" to create the event

**Method 2: Create Button**
1. Click the "Create" button in the sidebar
2. Select "Event" from the dropdown
3. Fill in event details
4. Click "Save" to create the event

### Editing Events

1. Click on any existing event
2. Event modal opens with current details
3. Modify any fields as needed
4. Click "Update" to save changes

### Deleting Events

1. Click on the event to open the modal
2. Click the "Delete" button
3. Confirm deletion in the dialog
4. Event is removed from calendar

### Changing Views

1. Click the settings gear icon in the top-right
2. Select desired view from the dropdown:
   - Day
   - Week
   - Month
   - Year
   - Schedule (Agenda)

### Using the Mini Calendar

1. Located at the top of the sidebar
2. Click any date to navigate to that day
3. Use arrow buttons to change months
4. Today's date is highlighted in blue
5. Selected date shows with a light blue background

### Filtering by Category

1. Use the Categories section in the sidebar
2. Check/uncheck categories to filter events
3. Only events from selected categories will display

### Dark Mode

1. Click the settings gear icon
2. Select "Dark theme" from the dropdown
3. Interface switches to dark color scheme

## Business Logic and Edge Cases

### Event Overlap Handling

- **Visual Stacking**: Overlapping events are displayed side-by-side
- **Time Slots**: react-big-calendar handles layout calculations
- **Click Priority**: Most recent event appears on top

### All-Day Events

- **Separate Display**: All-day events shown in dedicated row
- **Date Handling**: Time components set to midnight
- **Multi-day Support**: Events spanning multiple days display correctly

### Recurring Appointments (Foundation)

- **Data Structure**: Recurring configuration stored in appointment object
- **Frequency Options**: Daily, weekly, monthly intervals
- **End Conditions**: Configurable end dates for series
- **Future Enhancement**: Full recurring event generation planned

### Date and Time Handling

- **Time Zone**: All dates stored in user's local timezone
- **ISO Format**: Dates serialized to ISO strings for storage
- **Parsing**: Dates reconstructed from strings on load
- **Validation**: Start time must be before end time

### Data Persistence

- **localStorage**: Events, tasks, and appointments saved locally
- **Automatic Sync**: Changes saved immediately via useEffect
- **Load on Mount**: Data restored on application startup
- **Error Handling**: Try-catch blocks prevent data corruption

### Edge Cases Handled

1. **Empty Title**: Validation prevents creating events without titles
2. **Past Dates**: System allows creating events in the past
3. **Invalid Time Range**: End time automatically adjusted if before start
4. **Missing Categories**: Default category assigned if none selected
5. **localStorage Quota**: JSON parsing errors caught and logged
6. **Missing Dates**: Tasks can exist without due dates
7. **Duplicate IDs**: Timestamp-based IDs prevent collisions
8. **Modal State**: Proper cleanup prevents stale data in forms

## Animations and Interactions

### Transition Effects

- **Modal Animations**: Smooth fade-in/fade-out with backdrop
- **Dropdown Menus**: Slide-down animation with opacity transition
- **Hover States**: Color transitions on interactive elements
- **Button Clicks**: Subtle scale and shadow effects
- **View Changes**: Smooth content transitions

### Interactive Elements

- **Drag and Drop**: react-big-calendar provides native drag support
- **Click Handlers**: Event bubbling properly managed
- **Keyboard Support**: Enter key submits forms, Escape closes modals
- **Focus States**: Clear visual indicators for accessibility
- **Loading States**: Smooth transitions during state updates

### CSS Techniques

```css
/* Smooth transitions on all interactive elements */
transition: all 0.2s ease;

/* Modal backdrop fade */
opacity: 0 → 1 with backdrop-filter

/* Hover effects */
transform: scale(1.02) on buttons

/* Color transitions */
background-color with 0.3s duration
```

### Performance Optimizations

- **React.memo**: Prevent unnecessary re-renders
- **useCallback**: Memoize event handlers
- **Lazy Loading**: Components loaded on demand
- **Debouncing**: Search input debounced for performance
- **Virtual Scrolling**: Large event lists efficiently rendered

## Future Enhancements

### Backend Integration

- **REST API**: Replace localStorage with API calls
- **Authentication**: User login and account management
- **Multi-user Support**: Share calendars with other users
- **Real-time Sync**: WebSocket for live updates
- **Cloud Storage**: PostgreSQL or MongoDB database

### Feature Additions

- **Recurring Events**: Full implementation of recurring event generation
- **Event Reminders**: Email and push notifications
- **Calendar Sharing**: Invite users to view/edit calendars
- **Import/Export**: iCal and CSV format support
- **Drag-to-Reschedule**: Move events by dragging
- **Time Zone Support**: Multiple timezone display
- **Event Attachments**: File uploads for events
- **Meeting Links**: Integration with video conferencing
- **Calendar Subscriptions**: Import external calendars
- **Mobile App**: Native iOS and Android apps

### UI/UX Improvements

- **Advanced Search**: Filter by date range, category, attendees
- **Keyboard Shortcuts**: Full keyboard navigation
- **Print View**: Printer-friendly calendar layouts
- **Custom Themes**: User-defined color schemes
- **Event Templates**: Quick event creation from templates
- **Natural Language Input**: "Meeting tomorrow at 3pm"
- **Conflict Detection**: Warn about overlapping events
- **Busy/Free Indicators**: Visual availability status

### Technical Improvements

- **Unit Tests**: Jest and React Testing Library
- **E2E Tests**: Cypress or Playwright
- **CI/CD Pipeline**: Automated testing and deployment
- **Error Boundaries**: Graceful error handling
- **Performance Monitoring**: Analytics and metrics
- **Accessibility**: WCAG 2.1 AA compliance
- **PWA Support**: Offline functionality and installation
- **Code Splitting**: Optimize bundle size

## Project Structure

```
google-calendar-clone/
├── public/
│   └── vite.svg                 # Application favicon
├── src/
│   ├── components/              # React components
│   │   ├── AppointmentModal.tsx # Appointment creation/edit modal
│   │   ├── AppointmentModal.css
│   │   ├── Calendar.tsx         # Main calendar view component
│   │   ├── Calendar.css
│   │   ├── EventModal.tsx       # Event creation/edit modal
│   │   ├── EventModal.css
│   │   ├── Header.tsx           # Top navigation bar
│   │   ├── Header.css
│   │   ├── ScheduleView.tsx     # Agenda/list view
│   │   ├── ScheduleView.css
│   │   ├── Sidebar.tsx          # Left sidebar with mini calendar
│   │   ├── Sidebar.css
│   │   ├── TaskModal.tsx        # Task creation/edit modal
│   │   ├── TaskModal.css
│   │   ├── YearView.tsx         # Year overview component
│   │   └── YearView.css
│   ├── contexts/                # React Context providers
│   │   └── CalendarContext.tsx  # Global state management
│   ├── types/                   # TypeScript type definitions
│   │   ├── index.ts             # Main type exports
│   │   ├── appointment.ts
│   │   ├── calendar.ts
│   │   ├── context.ts
│   │   ├── event.ts
│   │   ├── task.ts
│   │   └── utils.ts
│   ├── utils/                   # Utility functions
│   │   └── calendarUtils.ts     # Date/event helper functions
│   ├── App.tsx                  # Root application component
│   ├── App.css                  # Global application styles
│   ├── main.tsx                 # Application entry point
│   └── index.css                # Base CSS styles
├── .gitignore
├── eslint.config.js             # ESLint configuration
├── index.html                   # HTML template
├── package.json                 # Dependencies and scripts
├── package-lock.json
├── tsconfig.json                # TypeScript configuration
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts               # Vite build configuration
├── README.md                    # This file
└── ARCHITECTURE.md              # Detailed architecture documentation

```

## Contributing

This project was created as a demonstration of full-stack development capabilities. For improvements or suggestions:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request with detailed description

## License

This project is for educational and demonstration purposes.

## Acknowledgments

- React and the React team for the excellent framework
- react-big-calendar maintainers for the calendar component
- date-fns team for the date manipulation library
- Google Calendar for design inspiration
