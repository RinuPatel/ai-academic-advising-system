const db = require('../config/db');

exports.getAnalytics = async (req, res) => {

  try {

    const totalChatsResult = await db.query(`
      SELECT COUNT(*) FROM chat_history
    `);

    const completedCoursesResult = await db.query(`
      SELECT COUNT(*) FROM student_course
      WHERE status = 'completed'
    `);

    const pendingCoursesResult = await db.query(`
      SELECT COUNT(*) FROM student_course
      WHERE status = 'pending'
    `);

    const appointmentsResult = await db.query(`
      SELECT COUNT(*) FROM appointment_request
    `);

    const gpaResult = await db.query(`
      SELECT AVG(gpa) AS average_gpa
      FROM student
    `);

    res.json({
      totalChats:
        Number(totalChatsResult.rows[0].count),

      completedCourses:
        Number(completedCoursesResult.rows[0].count),

      pendingCourses:
        Number(pendingCoursesResult.rows[0].count),

      totalAppointments:
        Number(appointmentsResult.rows[0].count),

      gpa:
        Number(
          gpaResult.rows[0].average_gpa || 0
        ).toFixed(2)
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: 'Failed to fetch analytics'
    });

  }

};