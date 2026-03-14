import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

const Dashboard = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  const categories = ['Conference', 'Workshop', 'Concert', 'Sports', 'Meetup', 'Other'];

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      const { data } = await API.get('/events', { params });
      setEvents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents();
  };

  return (
    <div className="dashboard">
        {/* Add this Hero section at the top of the return */}
<div style={{
  textAlign: 'center',
  padding: '3rem 1rem 1rem',
  animation: 'slideUp 0.6s ease forwards'
}}>
  <h1 style={{
    fontSize: 'clamp(2rem, 5vw, 3.5rem)',
    fontWeight: 900,
    background: 'linear-gradient(135deg, #fff, #a78bfa, #f472b6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    marginBottom: '0.5rem',
    lineHeight: 1.2
  }}>
    Discover Amazing Events
  </h1>
  <p style={{ color: '#94a3b8', fontSize: '1.05rem', marginBottom: '1.5rem' }}>
    Find, create and RSVP to events happening near you 🚀
  </p>
</div>

      <div className="dashboard-header">
        <h1>🎉 Upcoming Events</h1>
        <form onSubmit={handleSearch} className="search-bar">
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      <div className="category-filters">
        <button
          className={`filter-btn ${category === '' ? 'active' : ''}`}
          onClick={() => setCategory('')}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            className={`filter-btn ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <p>No events found. <Link to="/create-event">Create one!</Link></p>
        </div>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <div className="event-card" key={event._id}>
              <div className="event-card-header">
                <span className="event-category">{event.category}</span>
                <span className="event-capacity">
                  👥 {event.attendees.length}/{event.capacity}
                </span>
              </div>
              <h3>{event.title}</h3>
              <p className="event-desc">
                {event.description.substring(0, 100)}...
              </p>
              <div className="event-meta">
                <span>📍 {event.location}</span>
                <span>📅 {new Date(event.date).toLocaleDateString()}</span>
              </div>
              <div className="event-footer">
                <span className="organizer">By {event.organizer?.name}</span>
                <Link to={`/events/${event._id}`} className="btn-secondary">
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
