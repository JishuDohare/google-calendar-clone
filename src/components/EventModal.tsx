import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useCalendar } from '../contexts/CalendarContext';
import type { EventFormData } from '../types/event';
import { createEvent, getDefaultEventCategories } from '../utils/calendarUtils';
import './EventModal.css';

const EventModal: React.FC = () => {
  const { state, addEvent, updateEvent, deleteEvent, setShowEventModal, setSelectedEvent } = useCalendar();
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    start: new Date(),
    end: new Date(Date.now() + 60 * 60 * 1000), // 1 hour later
    allDay: false,
    description: '',
    category: '',
    location: '',
    attendees: [],
  });
  const [attendeeInput, setAttendeeInput] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const categories = getDefaultEventCategories();

  useEffect(() => {
    if (state.selectedEvent) {
      if (state.selectedEvent.id && state.selectedEvent.title) {
        // Editing existing event
        setIsEditing(true);
        setFormData({
          title: state.selectedEvent.title,
          start: state.selectedEvent.start,
          end: state.selectedEvent.end,
          allDay: state.selectedEvent.allDay || false,
          description: state.selectedEvent.description || '',
          category: state.selectedEvent.category?.id || '',
          location: state.selectedEvent.location || '',
          attendees: state.selectedEvent.attendees || [],
        });
      } else {
        // Creating new event
        setIsEditing(false);
        setFormData({
          title: '',
          start: state.selectedEvent.start,
          end: state.selectedEvent.end,
          allDay: false,
          description: '',
          category: '',
          location: '',
          attendees: [],
        });
      }
    }
  }, [state.selectedEvent]);

  const handleInputChange = (field: keyof EventFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAllDayChange = (allDay: boolean) => {
    setFormData(prev => ({
      ...prev,
      allDay,
      start: allDay ? new Date(prev.start.getFullYear(), prev.start.getMonth(), prev.start.getDate()) : prev.start,
      end: allDay ? new Date(prev.end.getFullYear(), prev.end.getMonth(), prev.end.getDate()) : prev.end,
    }));
  };

  const handleAddAttendee = () => {
    if (attendeeInput.trim()) {
      setFormData(prev => ({
        ...prev,
        attendees: [...prev.attendees, attendeeInput.trim()],
      }));
      setAttendeeInput('');
    }
  };

  const handleRemoveAttendee = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attendees: prev.attendees.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('Please enter a title for the event');
      return;
    }

    const selectedCategory = categories.find(cat => cat.id === formData.category);
    const eventData = {
      ...formData,
      category: selectedCategory,
      color: selectedCategory?.color || '#4285f4',
    };

    if (isEditing && state.selectedEvent) {
      updateEvent(state.selectedEvent.id, createEvent(eventData));
    } else {
      addEvent(createEvent(eventData));
    }

    handleClose();
  };

  const handleDelete = () => {
    if (isEditing && state.selectedEvent && state.selectedEvent.id) {
      if (window.confirm('Are you sure you want to delete this event?')) {
        deleteEvent(state.selectedEvent.id);
        handleClose();
      }
    }
  };

  const handleClose = () => {
    setShowEventModal(false);
    setSelectedEvent(null);
    setFormData({
      title: '',
      start: new Date(),
      end: new Date(Date.now() + 60 * 60 * 1000),
      allDay: false,
      description: '',
      category: '',
      location: '',
      attendees: [],
    });
    setAttendeeInput('');
    setIsEditing(false);
  };

  if (!state.showEventModal) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEditing ? 'Edit Event' : 'Create Event'}</h2>
          <button className="close-btn" onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="event-form">
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              type="text"
              value={formData.title}
              onChange={e => handleInputChange('title', e.target.value)}
              placeholder="Add title"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="start-date">Start</label>
              <div className="date-time-input">
                <input
                  id="start-date"
                  type="date"
                  value={formData.start.toISOString().split('T')[0]}
                  onChange={e => handleInputChange('start', new Date(e.target.value + 'T' + formData.start.toTimeString().split('T')[0]))}
                />
                {!formData.allDay && (
                  <input
                    type="time"
                    value={formData.start.toTimeString().slice(0, 5)}
                    onChange={e => {
                      const [hours, minutes] = e.target.value.split(':');
                      const newStart = new Date(formData.start);
                      newStart.setHours(parseInt(hours), parseInt(minutes));
                      handleInputChange('start', newStart);
                    }}
                  />
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="end-date">End</label>
              <div className="date-time-input">
                <input
                  id="end-date"
                  type="date"
                  value={formData.end.toISOString().split('T')[0]}
                  onChange={e => handleInputChange('end', new Date(e.target.value + 'T' + formData.end.toTimeString().split('T')[0]))}
                />
                {!formData.allDay && (
                  <input
                    type="time"
                    value={formData.end.toTimeString().slice(0, 5)}
                    onChange={e => {
                      const [hours, minutes] = e.target.value.split(':');
                      const newEnd = new Date(formData.end);
                      newEnd.setHours(parseInt(hours), parseInt(minutes));
                      handleInputChange('end', newEnd);
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.allDay}
                onChange={e => handleAllDayChange(e.target.checked)}
              />
              <span className="checkmark"></span>
              All day
            </label>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={e => handleInputChange('description', e.target.value)}
              placeholder="Add description"
              rows={3}
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={formData.category}
              onChange={e => handleInputChange('category', e.target.value)}
            >
              <option value="">Select category</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              type="text"
              value={formData.location}
              onChange={e => handleInputChange('location', e.target.value)}
              placeholder="Add location"
            />
          </div>

          <div className="form-group">
            <label>Attendees</label>
            <div className="attendees-input">
              <input
                type="email"
                value={attendeeInput}
                onChange={e => setAttendeeInput(e.target.value)}
                placeholder="Add attendee email"
                onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), handleAddAttendee())}
              />
              <button type="button" onClick={handleAddAttendee} className="add-attendee-btn">
                Add
              </button>
            </div>
            {formData.attendees.length > 0 && (
              <div className="attendees-list">
                {formData.attendees.map((attendee, index) => (
                  <div key={index} className="attendee-item">
                    <span>{attendee}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttendee(index)}
                      className="remove-attendee-btn"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-actions">
            {isEditing && (
              <button type="button" onClick={handleDelete} className="delete-btn">
                Delete
              </button>
            )}
            <div className="action-buttons">
              <button type="button" onClick={handleClose} className="cancel-btn">
                Cancel
              </button>
              <button type="submit" className="save-btn">
                {isEditing ? 'Update' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventModal;
