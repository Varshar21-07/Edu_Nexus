const express = require('express');
const router = express.Router();
const Course = require('../models/course');
const User = require('../models/user');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/enrollments/:courseId
// @desc    Enroll in a course
// @access  Private (Student)
router.post('/:courseId', protect, authorize('student'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.enrolledStudents.includes(req.user._id)) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    course.enrolledStudents.push(req.user._id);
    await course.save();

    await User.findByIdAndUpdate(
      req.user._id,
      { $push: { enrolledCourses: course._id } }
    );

    res.json({ message: 'Successfully enrolled', course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/enrollments/my-courses
// @desc    Get enrolled courses
// @access  Private (Student)
router.get('/my-courses', protect, authorize('student'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'enrolledCourses',
      populate: {
        path: 'instructor',
        select: 'name email'
      }
    });

    res.json(user.enrolledCourses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;


