const db = require('../config/db');

exports.getRecommendations = async (req, res) => {
    try {

        // Demo student ID
        const studentId = 1;

        // Get student info
        const studentResult = await db.query(
            `
            SELECT *
            FROM student
            WHERE student_id = $1
            `,
            [studentId]
        );

        const student = studentResult.rows[0];

        // Get completed courses
        const completedResult = await db.query(
            `
            SELECT c.code
            FROM student_course sc
            JOIN course c
              ON c.course_id = sc.course_id
            WHERE sc.student_id = $1
            AND sc.status = 'completed'
            `,
            [studentId]
        );

        const completedCourses = completedResult.rows.map(
            (row) => row.code
        );

        // Get all courses
        const coursesResult = await db.query(`
            SELECT *
            FROM course
        `);

        // Get prerequisites
        const prerequisiteResult = await db.query(`
            SELECT
                cp.course_id,
                c.code AS prerequisite_code
            FROM course_prerequisite cp
            JOIN course c
              ON c.course_id = cp.prereq_course_id
        `);

        // Build prerequisite map
        const prerequisiteMap = {};

        prerequisiteResult.rows.forEach((row) => {

            if (!prerequisiteMap[row.course_id]) {
                prerequisiteMap[row.course_id] = [];
            }

            prerequisiteMap[row.course_id].push(
                row.prerequisite_code
            );
        });

        // Build recommendations
        const recommendations = coursesResult.rows.map((course) => {

            let score = 60;

            // GPA bonus
            if (student.gpa >= 3.0) {
                score += 20;
            }

            // Semester bonus
            if (course.semester === 'Fall') {
                score += 10;
            }

            // Completed course penalty
            if (completedCourses.includes(course.code)) {
                score -= 40;
            }

            return {
                id: course.course_id,

                code: course.code,

                name: course.name,

                description:
                    course.description ||
                    'Course recommendation',

                credits: course.credits || 3,

                semester:
                    course.semester || 'Fall',

                prerequisites:
                    prerequisiteMap[course.course_id] || [],

                score,

                reason:
                    completedCourses.includes(course.code)
                        ? 'You already completed this course.'
                        : 'Recommended based on your academic profile and completed courses.'
            };
        });

        // Remove completed courses
        const filteredRecommendations =
            recommendations.filter(
                (course) => course.score > 40
            );

        // Sort by highest score
        filteredRecommendations.sort(
            (a, b) => b.score - a.score
        );

        res.json(filteredRecommendations);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message:
                'Failed to generate recommendations'
        });
    }
};