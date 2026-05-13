import { useEffect, useState } from 'react';

import PageShell from '../../components/common/PageShell';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';

import toast from 'react-hot-toast';

import { api } from '../../services/api';

interface Advisor {
    advisor_id: number;
    first_name: string;
    last_name: string;
    department: string;
}

const AppointmentsPage = () => {

    const [advisors, setAdvisors] =
        useState<Advisor[]>([]);

    const [selectedAdvisor, setSelectedAdvisor] =
        useState('');

    const [date, setDate] = useState('');

    const [time, setTime] = useState('');

    const [reason, setReason] = useState('');

    const [loading, setLoading] =
        useState(false);

    useEffect(() => {

        const fetchAdvisors = async () => {

            try {

                const response =
                    await api.get('/api/advisor/all');

                setAdvisors(response.data.advisors);

            } catch (error) {

                console.error(error);

            }

        };

        fetchAdvisors();

    }, []);

    const handleBookAppointment = async () => {

        try {

            setLoading(true);

            const response = await api.post(
                '/api/appointments',
                {
                    advisorId: Number(selectedAdvisor),

                    appointmentDate: date,

                    appointmentTime: time,

                    reason
                }
            );

            console.log(response.data);

            toast.success(
                'Appointment booked successfully'
            );

            // Reset fields
            setSelectedAdvisor('');
            setDate('');
            setTime('');
            setReason('');

        } catch (error) {

            console.error(error);

            toast.error(
                'Failed to book appointment'
            );

        } finally {

            setLoading(false);

        }

    };

    return (

        <PageShell
            title="Book Appointment"
            subtitle="Schedule a meeting with your academic advisor."
            className="page-appointments"
            contentClassName="max-w-[88rem]"
            actions={
                <Badge
                    label="Student Portal"
                    variant="info"
                />
            }
        >

            <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">

                {/* Booking Form */}
                <Card className="space-y-6 p-6">

                    <div>

                        <h2 className="text-xl font-semibold">
                            Schedule Meeting
                        </h2>

                        <p className="mt-1 text-sm text-muted">
                            Choose advisor, preferred date,
                            and time slot.
                        </p>

                    </div>

                    <Select
                        label="Select Advisor"
                        value={selectedAdvisor}
                        onChange={(event) =>
                            setSelectedAdvisor(
                                event.target.value
                            )
                        }
                        options={[
                            {
                                value: '',
                                label: 'Choose advisor'
                            },

                            ...advisors.map((advisor) => ({
                                value:
                                    advisor.advisor_id.toString(),

                                label:
                                    `${advisor.first_name} ${advisor.last_name}`
                            }))
                        ]}
                    />

                    <Input
                        label="Meeting Date"
                        type="date"
                        value={date}
                        onChange={(event) =>
                            setDate(event.target.value)
                        }
                    />

                    <Select
                        label="Select Time Slot"
                        value={time}
                        onChange={(event) =>
                            setTime(event.target.value)
                        }
                        options={[
                            {
                                value: '',
                                label: 'Choose time slot'
                            },
                            {
                                value: '09:00 AM',
                                label: '09:00 AM'
                            },
                            {
                                value: '11:00 AM',
                                label: '11:00 AM'
                            },
                            {
                                value: '02:00 PM',
                                label: '02:00 PM'
                            },
                            {
                                value: '04:00 PM',
                                label: '04:00 PM'
                            }
                        ]}
                    />

                    <Input
                        label="Purpose of Meeting"
                        placeholder="Example: Course registration guidance"
                        value={reason}
                        onChange={(event) =>
                            setReason(event.target.value)
                        }
                    />

                    <Button
                        className="w-full"
                        onClick={handleBookAppointment}
                        isLoading={loading}
                    >
                        Book Appointment
                    </Button>

                </Card>

                {/* Advisor List */}
                <div className="space-y-5">

                    {advisors.map((advisor) => (

                        <Card
                            key={advisor.advisor_id}
                            className="space-y-4 p-5"
                        >

                            <div className="flex items-start justify-between gap-3">

                                <div>

                                    <h2 className="text-lg font-semibold">

                                        {advisor.first_name}
                                        {' '}
                                        {advisor.last_name}

                                    </h2>

                                    <p className="text-sm text-muted">
                                        {advisor.department}
                                    </p>

                                </div>

                                <Badge
                                    label="Available"
                                    variant="success"
                                />

                            </div>

                            <div className="soft-panel p-3">

                                <p className="text-xs uppercase tracking-wider text-muted">
                                    Advisor Support
                                </p>

                                <p className="mt-2 text-sm">
                                    Academic planning,
                                    course recommendations,
                                    graduation guidance,
                                    and semester advising.
                                </p>

                            </div>

                            <Button
                                variant="secondary"
                                className="w-full"
                            >
                                View Schedule
                            </Button>

                        </Card>

                    ))}

                </div>

            </div>

        </PageShell>

    );

};

export default AppointmentsPage;