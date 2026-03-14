import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const EventDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchEvent = async () => {
    try {
      const { data } = await API.get(`/events/${id}`);
      setEvent(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEvent(); }, [id]);

  const isAttending = event?.attendees?.some((a) => a._id === user?._id);
  const isOrganizer = event?.organizer?._id === user?._id;

  const handleRsvp = async () => {
    try {
      await API.post(`/events/${id}/rsvp`);
      setMessage('✅ RSVP Successful!');
      fetchEvent();
    } catch (err) {
      setMessage(err.response?.data?.message || 'RSVP failed');
    }
  };

  const handleCancelRsvp = async () => {
    try {
      await API.delete(`/events/${id}/rsvp`);
      setMessage('❌ RSVP Cancelled');
      fetchEvent();
    } catch (err) {
      setMessage('Cancel failed');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await API.delete(`/events/${id}`);
      navigate('/');
    } catch (err) {
      setMessage('Delete failed');
    }
  };

  if (loading) return <div className="loading">Loading event...</div>;
  if (!event) return <div className="loading">Event not found.</div>;

  return (
    <div className="event-detail">
      {event.image && (
        <img src={event.image} alt={event.title} className="event-banner" />
      )}
      <div className="event-detail-content">
        <div className="event-detail-header">
          <span className="event-category">{event.category}</span>
          <h1>{event.title}</h1>
        </div>

        {message && <p className="success-msg">{message}</p>}

        <div className="event-info-grid">
          <div className="info-item">📍 <strong>Location:</strong> {event.location}</div>
          <div className="info-item">📅 <strong>Date:</strong> {new Date(event.date).toLocaleString()}</div>
          <div className="info-item">👥 <strong>Capacity:</strong> {event.attendees.length} / {event.capacity}</div>
          <div className="info-item">🎤 <strong>Organizer:</strong> {event.organizer?.name}</div>
        </div>

        <div className="event-description">
          <h3>About This Event</h3>
          <p>{event.description}</p>
        </div>

        <div className="event-attendees">
          <h3>Attendees ({event.attendees.length})</h3>
          <div className="attendee-list">
            {event.attendees.map((a) => (
              <span key={a._id} className="attendee-badge">{a.name}</span>
            ))}
          </div>
        </div>

        <div className="event-actions">
          {user && !isOrganizer && (
            isAttending ? (
              <button onClick={handleCancelRsvp} className="btn-danger">
                Cancel RSVP
              </button>
            ) : (
              <button
                onClick={handleRsvp}
                className="btn-primary"
                disabled={event.attendees.length >= event.capacity}
              >
                {event.attendees.length >= event.capacity ? 'Fully Booked' : 'RSVP Now'}
              </button>
            )
          )}

          {isOrganizer && (
            <div className="organizer-actions">
              <Link to={`/edit-event/${event._id}`} className="btn-secondary">
                ✏️ Edit Event
              </Link>
              <button onClick={handleDelete} className="btn-danger">
                🗑️ Delete Event
              </button>
            </div>
          )}

          {!user && (
            <p>
              <Link to="/login">Login</Link> to RSVP for this event
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
