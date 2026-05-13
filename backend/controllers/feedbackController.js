const db = require('../config/db');

exports.submitFeedback = async (req, res) => {

  try {

    const studentId = req.user.id;

    const {
      rating,
      message
    } = req.body;

    const positiveWords = [
      'good',
      'great',
      'excellent',
      'helpful',
      'amazing',
      'easy',
      'nice'
    ];

    const negativeWords = [
      'bad',
      'poor',
      'confusing',
      'terrible',
      'slow',
      'worst',
      'issue'
    ];

    const text =
      message.toLowerCase();

    let positiveCount = 0;
    let negativeCount = 0;

    positiveWords.forEach((word) => {

      if (text.includes(word)) {
        positiveCount++;
      }

    });

    negativeWords.forEach((word) => {

      if (text.includes(word)) {
        negativeCount++;
      }

    });

    let sentiment = 'neutral';

    if (positiveCount > negativeCount) {
      sentiment = 'positive';
    }

    if (negativeCount > positiveCount) {
      sentiment = 'negative';
    }

    const result = await db.query(
      `
      INSERT INTO feedback
      (
        student_id,
        rating,
        message,
        sentiment
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [
        studentId,
        rating,
        message,
        sentiment
      ]
    );

    res.status(201).json({
      message: 'Feedback submitted',
      feedback: result.rows[0]
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: 'Failed to submit feedback'
    });

  }

};