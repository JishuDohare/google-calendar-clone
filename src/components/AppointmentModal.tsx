import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, Users, Repeat, Settings, Save } from 'lucide-react';
import { useCalendar } from '../contexts/CalendarContext';
import { Appointment, AppointmentFormData } from '../types/appointment';
import './AppointmentModal.css';

const AppointmentModal: React.FC = () => {
  const { state, addAppointment, updateAppointment, setShowAppointmentModal, setSelectedAppointment } = useCalendar();
  const [formData, setFormData] = useState<AppointmentFormData>({
    title: '',
    description: '',
    start: new Date(),
    end: new Date(Date.now() + 60 * 60 * 1000), // 1 hour later
    duration: 60,
    location: '',
    attendees: [],
    recurring: {
      enabled: false,
      frequency: 'weekly',
      interval: 1,
      endDate: null,
    },
    bookingSettings: {
      allowBooking: true,
      advanceBookingDays: 60,
      minNoticeHours: 4,
    },
  });

  useEffect(() => {
    if (state.selectedAppointment) {
      setFormData({
        title: state.selectedAppointment.title,
        description: state.selectedAppointment.description || '',
        start: state.selectedAppointment.start,
        end: state.selectedAppointment.end,
        duration: state.selectedAppointment.duration,
        location: state.selectedAppointment.location || '',
        attendees: state.selectedAppointment.attendees || [],
        recurring: {
          enabled: !!state.selectedAppointment.recurring,
          frequency: state.selectedAppointment.recurring?.frequency || 'weekly',
          interval: state.selectedAppointment.recurring?.interval || 1,
          endDate: state.selectedAppointment.recurring?.endDate || null,
        },
        bookingSettings: {
          allowBooking: state.selectedAppointment.bookingSettings?.allowBooking ?? true,
          advanceBookingDays: state.selectedAppointment.bookingSettings?.advanceBookingDays ?? 60,
          minNoticeHours: state.selectedAppointment.bookingSettings?.minNoticeHours ?? 4,
        },
      });
    } else {
      const now = new Date();
      setFormData({
        title: '',
        description: '',
        start: now,
        end: new Date(now.getTime() + 60 * 60 * 1000),
        duration: 60,
        location: '',
        attendees: [],
        recurring: {
          enabled: false,
          frequency: 'weekly',
          interval: 1,
          endDate: null,
        },
        bookingSettings: {
          allowBooking: true,
          advanceBookingDays: 60,
          minNoticeHours: 4,
        },
      });
    }
  }, [state.selectedAppointment]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) return;

    const appointmentData: Appointment = {
      id: state.selectedAppointment?.id || Date.now().toString(),
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      start: formData.start,
      end: formData.end,
      duration: formData.duration,
      location: formData.location.trim() || undefined,
      attendees: formData.attendees,
      status: state.selectedAppointment?.status || 'available',
      recurring: formData.recurring.enabled ? {
        frequency: formData.recurring.frequency,
        interval: formData.recurring.interval,
        endDate: formData.recurring.endDate || undefined,
      } : undefined,
      bookingSettings: formData.bookingSettings,
      color: state.selectedAppointment?.color || '#4285f4',
    };

    if (state.selectedAppointment) {
      updateAppointment(state.selectedAppointment.id, appointmentData);
    } else {
      addAppointment(appointmentData);
    }

    handleClose();
  };

  const handleClose = () => {
    setSelectedAppointment(null);
    setShowAppointmentModal(false);
  };

  const formatDateTime = (date: Date) => {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  };

  const handleStartTimeChange = (value: string) => {
    const newStart = new Date(value);
    const newEnd = new Date(newStart.getTime() + formData.duration * 60000);
    setFormData({
      ...formData,
      start: newStart,
      end: newEnd,
    });
  };

  const handleDurationChange = (duration: number) => {
    const newEnd = new Date(formData.start.getTime() + duration * 60000);
    setFormData({
      ...formData,
      duration,
      end: newEnd,
    });
  };

  const handleAttendeesChange = (value: string) => {
    const attendees = value.split(',').map(email => email.trim()).filter(email => email);
    setFormData({ ...formData, attendees });
  };

  if (!state.showAppointmentModal) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content appointment-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-tabs">
            <div className="tab active">
              <Calendar size={16} />
              Appointment Schedule
            </div>
          </div>
          <button className="close-btn" onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <input
              type="text"
              placeholder="Add title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="title-input"
              autoFocus
            />
          </div>

          <div className="form-section">
            <h3 className="section-title">Appointment Details</h3>
            
            <div className="form-row">
              <div className="form-group">
                <div className="input-label">
                  <Calendar size={16} />
                  <span>Start time</span>
                </div>
                <input
                  type="datetime-local"
                  value={formatDateTime(formData.start)}
                  onChange={(e) => handleStartTimeChange(e.target.value)}
                  className="datetime-input"
                />
              </div>

              <div className="form-group">
                <div className="input-label">
                  <Clock size={16} />
                  <span>Duration</span>
                </div>
                <select
                  value={formData.duration}
                  onChange={(e) => handleDurationChange(Number(e.target.value))}
                  className="duration-select"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={90}>1.5 hours</option>
                  <option value={120}>2 hours</option>
                  <option value={180}>3 hours</option>
                  <option value={240}>4 hours</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <div className="input-label">
                <MapPin size={16} />
                <span>Location</span>
              </div>
              <input
                type="text"
                placeholder="Add location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="location-input"
              />
            </div>

            <div className="form-group">
              <div className="input-label">
                <Users size={16} />
                <span>Attendees (comma-separated emails)</span>
              </div>
              <input
                type="text"
                placeholder="email1@example.com, email2@example.com"
                value={formData.attendees.join(', ')}
                onChange={(e) => handleAttendeesChange(e.target.value)}
                className="attendees-input"
              />
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-title">Recurring Settings</h3>
            
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.recurring.enabled}
                  onChange={(e) => setFormData({
                    ...formData,
                    recurring: { ...formData.recurring, enabled: e.target.checked }
                  })}
                />
                <span>Repeat appointment</span>
              </label>
            </div>

            {formData.recurring.enabled && (
              <div className="form-row">
                <div className="form-group">
                  <div className="input-label">
                    <Repeat size={16} />
                    <span>Frequency</span>
                  </div>
                  <select
                    value={formData.recurring.frequency}
                    onChange={(e) => setFormData({
                      ...formData,
                      recurring: {
                        ...formData.recurring,
                        frequency: e.target.value as 'daily' | 'weekly' | 'monthly'
                      }
                    })}
                    className="frequency-select"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div className="form-group">
                  <div className="input-label">
                    <span>Every</span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    value={formData.recurring.interval}
                    onChange={(e) => setFormData({
                      ...formData,
                      recurring: {
                        ...formData.recurring,
                        interval: Number(e.target.value)
                      }
                    })}
                    className="interval-input"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="form-section">
            <h3 className="section-title">Booking Settings</h3>
            
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.bookingSettings.allowBooking}
                  onChange={(e) => setFormData({
                    ...formData,
                    bookingSettings: {
                      ...formData.bookingSettings,
                      allowBooking: e.target.checked
                    }
                  })}
                />
                <span>Allow others to book this appointment</span>
              </label>
            </div>

            {formData.bookingSettings.allowBooking && (
              <div className="form-row">
                <div className="form-group">
                  <div className="input-label">
                    <Settings size={16} />
                    <span>Advance booking (days)</span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={formData.bookingSettings.advanceBookingDays}
                    onChange={(e) => setFormData({
                      ...formData,
                      bookingSettings: {
                        ...formData.bookingSettings,
                        advanceBookingDays: Number(e.target.value)
                      }
                    })}
                    className="booking-input"
                  />
                </div>

                <div className="form-group">
                  <div className="input-label">
                    <Clock size={16} />
                    <span>Min notice (hours)</span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="168"
                    value={formData.bookingSettings.minNoticeHours}
                    onChange={(e) => setFormData({
                      ...formData,
                      bookingSettings: {
                        ...formData.bookingSettings,
                        minNoticeHours: Number(e.target.value)
                      }
                    })}
                    className="booking-input"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="form-group">
            <div className="input-label">
              <span>Description</span>
            </div>
            <textarea
              placeholder="Add description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="description-textarea"
              rows={3}
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={handleClose} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="save-btn">
              <Save size={16} />
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppointmentModal;
