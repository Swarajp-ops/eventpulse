import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    date: '', capacity: '', category: 'Other', image: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const categories = ['Conference', 'Workshop', 'Concert', 'Sports', 'Meetup', 'Other'];

  useEffect(() => {
    const fetch = async () => {
      const { data } = await API.get(`/events/${id}`);
      setForm({
        title: data.title,
        description: data.description,
        location: data.location,
        date: data.date?.slice(0, 16),
        capacity: data.capacity,
        category: data.category,
        image: data.image || '',
      });
    };
    fetch();
  }, [id]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.put(`/events/${id}`, form);
      navigate(`/events/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">
        <h2>✏️ Edit Event</h2>
        {error && <p className="error-msg">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Title</label>
            <input type="text" name="title" value={form.title} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" rows="4" value={form.description} onChange={handleChange} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Location</label>
              <input type="text" name="location" value={form.location} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Date & Time</label>
              <input type="datetime-local" name="date" value={form.date} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Capacity</label>
              <input type="number" name="capacity" value={form.capacity} onChange={handleChange} required min="1" />
            </div>
          </div>
          <div className="form-group">
            <label>Image URL</label>
            <input type="url" name="image" value={form.image} onChange={handleChange} />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Updating...' : 'Update Event'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditEvent;
