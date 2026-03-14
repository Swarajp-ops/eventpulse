const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/authMiddleware');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  rsvpEvent,
  cancelRsvp,
  getMyEvents,
} = require('../controllers/eventController');

router.get('/', getEvents);
router.get('/my/organized', protect, getMyEvents);
router.get('/:id', getEventById);

router.post(
  '/',
  protect,
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('location').notEmpty().withMessage('Location is required'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('capacity')
      .isInt({ min: 1 })
      .withMessage('Capacity must be at least 1'),
  ],
  createEvent
);

router.put('/:id', protect, updateEvent);
router.delete('/:id', protect, deleteEvent);
router.post('/:id/rsvp', protect, rsvpEvent);
router.delete('/:id/rsvp', protect, cancelRsvp);

module.exports = router;
