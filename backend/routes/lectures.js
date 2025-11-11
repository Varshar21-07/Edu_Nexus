const express = require('express');
const router = express.Router();
const Lecture = require('../models/lecture');
const Course = require('../models/course');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/lectures/course/:courseId
// @desc    Get all lectures for a course
// @access  Public
router.get('/course/:courseId', async (req, res) => {
  try {
    const lectures = await Lecture.find({ course: req.params.courseId }).sort('order');
    res.json(lectures);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/lectures
// @desc    Create a new lecture
// @access  Private (Instructor/Admin)
router.post('/', protect, authorize('instructor', 'admin'), async (req, res) => {
  try {
    const lecture = await Lecture.create(req.body);
    
    await Course.findByIdAndUpdate(
      req.body.course,
      { $push: { lectures: lecture._id } }
    );

    res.status(201).json(lecture);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/lectures/:id
// @desc    Update lecture
// @access  Private (Instructor/Admin)
router.put('/:id', protect, authorize('instructor', 'admin'), async (req, res) => {
  try {
    const lecture = await Lecture.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' });
    }

    res.json(lecture);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/lectures/:id
// @desc    Delete lecture
// @access  Private (Instructor/Admin)
router.delete('/:id', protect, authorize('instructor', 'admin'), async (req, res) => {
  try {
    const lecture = await Lecture.findById(req.params.id);

    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' });
    }

    await Course.findByIdAndUpdate(
      lecture.course,
      { $pull: { lectures: lecture._id } }
    );

    await lecture.deleteOne();
    res.json({ message: 'Lecture removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;