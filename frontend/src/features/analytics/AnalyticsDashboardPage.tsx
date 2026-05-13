import PageShell from '../../components/common/PageShell';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

import { useEffect, useState } from 'react';

import { getAnalytics } from '../../services/api';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

const weeklyUsageData = [
  { day: 'Mon', chats: 12 },
  { day: 'Tue', chats: 18 },
  { day: 'Wed', chats: 10 },
  { day: 'Thu', chats: 22 },
  { day: 'Fri', chats: 30 },
  { day: 'Sat', chats: 15 },
  { day: 'Sun', chats: 8 }
];

const topicData = [
  {
    topic: 'Course Registration',
    count: 28
  },
  {
    topic: 'Graduation',
    count: 22
  },
  {
    topic: 'Schedule',
    count: 18
  },
  {
    topic: 'GPA',
    count: 12
  }
];

const appointmentData = [
  {
    name: 'Approved',
    value: 12
  },
  {
    name: 'Pending',
    value: 5
  },
  {
    name: 'Rejected',
    value: 2
  }
];

const COLORS = [
  '#22c55e',
  '#facc15',
  '#ef4444'
];

const AnalyticsDashboardPage = () => {

  const [analytics, setAnalytics] = useState({
    totalChats: 0,
    completedCourses: 0,
    pendingCourses: 0,
    totalAppointments: 0,
    gpa: '0.00'
  });

  useEffect(() => {

    const fetchAnalytics = async () => {

      try {

        const response = await getAnalytics();

        console.log('Analytics Data =>', response);

        setAnalytics({
          totalChats: response.totalChats || 0,
          completedCourses: response.completedCourses || 0,
          pendingCourses: response.pendingCourses || 0,
          totalAppointments: response.totalAppointments || 0,
          gpa: response.gpa || '0.00'
        });

      } catch (error) {

        console.error('Analytics Error =>', error);

      }

    };

    fetchAnalytics();

  }, []);

  return (

    <PageShell
      title="Student Interaction Analytics"
      subtitle="Track student engagement, chatbot usage, appointments, and recommendation activity."
      className="page-analytics"
      contentClassName="max-w-[88rem]"
      actions={
        <Badge
          label="Live Analytics"
          variant="success"
        />
      }
    >

      {/* Top Analytics Cards */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">

        <Card className="p-6">

          <p className="text-sm text-muted">
            Total Chat Interactions
          </p>

          <h2 className="mt-3 text-4xl font-bold">
            {analytics.totalChats}
          </h2>

          <p className="mt-2 text-sm text-green-400">
            +18% this week
          </p>

        </Card>

        <Card className="p-6">

          <p className="text-sm text-muted">
            Recommendations Generated
          </p>

          <h2 className="mt-3 text-4xl font-bold">
            {analytics.completedCourses}
          </h2>

          <p className="mt-2 text-sm text-blue-400">
            AI recommendation usage growing
          </p>

        </Card>

        <Card className="p-6">

          <p className="text-sm text-muted">
            Appointments Booked
          </p>

          <h2 className="mt-3 text-4xl font-bold">
            {analytics.totalAppointments}
          </h2>

          <p className="mt-2 text-sm text-yellow-400">
            Advisor meetings scheduled
          </p>

        </Card>

        <Card className="p-6">

          <p className="text-sm text-muted">
            Pending Courses
          </p>

          <h2 className="mt-3 text-4xl font-bold">
            {analytics.pendingCourses}
          </h2>

          <p className="mt-2 text-sm text-purple-400">
            Courses awaiting completion
          </p>

        </Card>

        <Card className="p-6">

          <p className="text-sm text-muted">
            Average GPA
          </p>

          <h2 className="mt-3 text-4xl font-bold">
            {analytics.gpa}
          </h2>

          <p className="mt-2 text-sm text-cyan-400">
            Current academic performance
          </p>

        </Card>

      </div>

      {/* Charts Section */}
      <div className="mt-7 grid gap-6 xl:grid-cols-2">

        {/* Weekly Chat Usage */}
        <Card className="p-6">

          <div className="mb-5">

            <h2 className="text-xl font-semibold">
              Weekly Chatbot Usage
            </h2>

            <p className="mt-1 text-sm text-muted">
              Daily interaction activity with the AI advisor.
            </p>

          </div>

          <div className="h-[320px]">

            <ResponsiveContainer width="100%" height="100%">

              <LineChart data={weeklyUsageData}>

                <XAxis dataKey="day" />

                <YAxis />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="chats"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

        </Card>

        {/* Appointment Status */}
        <Card className="p-6">

          <div className="mb-5">

            <h2 className="text-xl font-semibold">
              Appointment Status
            </h2>

            <p className="mt-1 text-sm text-muted">
              Overview of advisor appointment requests.
            </p>

          </div>

          <div className="h-[320px]">

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={appointmentData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={110}
                  label
                >

                  {appointmentData.map((entry, index) => (

                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />

                  ))}

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

          </div>

        </Card>

      </div>

      {/* Bottom Charts */}
      <div className="mt-7 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">

        {/* Most Asked Topics */}
        <Card className="p-6">

          <div className="mb-5">

            <h2 className="text-xl font-semibold">
              Most Asked Topics
            </h2>

            <p className="mt-1 text-sm text-muted">
              Topics students discuss most frequently with the chatbot.
            </p>

          </div>

          <div className="h-[320px]">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={topicData}>

                <XAxis dataKey="topic" />

                <YAxis />

                <Tooltip />

                <Bar
                  dataKey="count"
                  radius={[10, 10, 0, 0]}
                  fill="#3b82f6"
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </Card>

        {/* Engagement Summary */}
        <Card className="space-y-5 p-6">

          <div>

            <h2 className="text-xl font-semibold">
              Engagement Insights
            </h2>

            <p className="mt-1 text-sm text-muted">
              AI advising system engagement overview.
            </p>

          </div>

          <div className="soft-panel p-4">

            <p className="text-xs uppercase tracking-wider text-muted">
              Most Active Student
            </p>

            <h3 className="mt-2 text-lg font-semibold">
              Ahmed Hassan
            </h3>

            <p className="mt-1 text-sm text-muted">
              124 chatbot interactions this month.
            </p>

          </div>

          <div className="soft-panel p-4">

            <p className="text-xs uppercase tracking-wider text-muted">
              Peak Activity Time
            </p>

            <h3 className="mt-2 text-lg font-semibold">
              2:00 PM – 5:00 PM
            </h3>

            <p className="mt-1 text-sm text-muted">
              Students are most active during afternoon hours.
            </p>

          </div>

          <div className="soft-panel p-4">

            <p className="text-xs uppercase tracking-wider text-muted">
              Average Session Duration
            </p>

            <h3 className="mt-2 text-lg font-semibold">
              12 Minutes
            </h3>

            <p className="mt-1 text-sm text-muted">
              Students actively engage with the advising chatbot.
            </p>

          </div>

        </Card>

      </div>

    </PageShell>

  );
};

export default AnalyticsDashboardPage;