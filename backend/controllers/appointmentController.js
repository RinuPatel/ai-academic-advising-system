const db = require('../config/db');

exports.createAppointment = async (req, res) => {
  try {

    const studentId = req.user.id;

    const {
      advisorId,
      appointmentDate,
      appointmentTime,
      reason
    } = req.body;

    const result = await db.query(
      `
      INSERT INTO appointment_request
      (
        student_id,
        advisor_id,
        appointment_date,
        appointment_time,
        reason
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [
        studentId,
        advisorId,
        appointmentDate,
        appointmentTime,
        reason
      ]
    );

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: result.rows[0]
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: 'Failed to book appointment'
    });
  }
};