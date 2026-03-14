const Event = require('../models/Event');
const { validationResult } = require('express-validator');

// @desc   Get all events
// @route  GET /api/events
const getEvents = async (req, res) => {
  try {
    const { category, search } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const events = await Event.find(filter)
      .populate('organizer', 'name email')
      .sort({ date: 1 });

    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get single event
// @route  GET /api/events/:id
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email')
      .populate('attendees', 'name email');

    if (!event) return res.status(404).json({ message: 'Event not found' });

    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Create event
// @route  POST /api/events
const createEvent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  const { title, description, location, date, capacity, category, image } =
    req.body;
  try {
    const event = await Event.create({
      title,
      description,
      location,
      date,
      capacity,
      category,
      image,
      organizer: req.user._id,
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Update event
// @route  PUT /api/events/:id
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.organizer.toString() !== req.user._id.toString())
      return res
        .status(403)
        .json({ message: 'Not authorized to update this event' });

    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Delete event
// @route  DELETE /api/events/:id
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.organizer.toString() !== req.user._id.toString())
      return res
        .status(403)
        .json({ message: 'Not authorized to delete this event' });

    await event.deleteOne();
    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   RSVP to event
// @route  POST /api/events/:id/rsvp
const rsvpEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.attendees.includes(req.user._id))
      return res
        .status(400)
        .json({ message: 'Already registered for this event' });

    if (event.attendees.length >= event.capacity)
      return res.status(400).json({ message: 'Event is fully booked' });

    event.attendees.push(req.user._id);
    await event.save();

    res.status(200).json({ message: 'RSVP successful!', event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Cancel RSVP
// @route  DELETE /api/events/:id/rsvp
const cancelRsvp = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    event.attendees = event.attendees.filter(
      (a) => a.toString() !== req.user._id.toString()
    );
    await event.save();

    res.status(200).json({ message: 'RSVP cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get my events (organized)
// @route  GET /api/events/my/organized
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({
      createdAt: -1,
    });
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  rsvpEvent,
  cancelRsvp,
  getMyEvents,
};
