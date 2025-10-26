import React from 'react';
import { CalendarProvider, useCalendar } from './contexts/CalendarContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Calendar from './components/Calendar';
import EventModal from './components/EventModal';
import TaskModal from './components/TaskModal';
import AppointmentModal from './components/AppointmentModal';
import './App.css';

function AppContent() {
  const { state } = useCalendar();

  return (
    <div className={`app ${state.isDarkMode ? 'dark' : ''}`}>
      <Header />
      <div className="app-content">
        <Sidebar />
        <main className="main-content">
          <Calendar />
        </main>
      </div>
      
      <EventModal />
      <TaskModal />
      <AppointmentModal />
    </div>
  );
}

function App() {
  return (
    <CalendarProvider>
      <AppContent />
    </CalendarProvider>
  );
}

export default App;