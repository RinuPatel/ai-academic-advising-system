import { useState } from 'react';

import toast from 'react-hot-toast';

import PageShell from '../../components/common/PageShell';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { submitFeedback } from '../../services/api';


const FeedbackPage = () => {

    const [rating, setRating] = useState(5);

    const [message, setMessage] = useState('');

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (
        event: React.FormEvent
    ) => {

        event.preventDefault();

        try {

            setLoading(true);

            await submitFeedback({
                rating,
                message
            });

            toast.success(
                'Feedback submitted successfully'
            );

            setRating(5);

            setMessage('');

        } catch (error) {

            console.error(error);

            toast.error(
                'Failed to submit feedback'
            );

        } finally {

            setLoading(false);

        }

    };

    return (

        <PageShell
            title="Feedback & Sentiment Analysis"
            subtitle="Share your experience with the AI Academic Advisor system."
            className="page-feedback"
            contentClassName="max-w-4xl"
        >

            <Card className="p-6 sm:p-8">

                <form
                    onSubmit={handleSubmit}
                    className="space-y-7"
                >

                    {/* Rating */}
                    <div>

                        <label className="mb-3 block text-sm font-medium text-muted">

                            Rate Your Experience

                        </label>

                        <div className="flex items-center gap-3">

                            {[1, 2, 3, 4, 5].map((star) => (

                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className={`text-4xl transition hover:scale-110 ${rating >= star
                                            ? 'text-yellow-400'
                                            : 'text-gray-500'
                                        }`}
                                >

                                    ★

                                </button>

                            ))}

                        </div>

                    </div>

                    {/* Feedback Message */}
                    <div>

                        <label className="mb-3 block text-sm font-medium text-muted">

                            Your Feedback

                        </label>

                        <textarea
                            rows={6}
                            placeholder="Share your experience with the chatbot, recommendations, appointments, or academic advising system..."
                            value={message}
                            onChange={(event) =>
                                setMessage(event.target.value)
                            }
                            className="
                w-full rounded-2xl border border-[var(--border)]
                bg-[var(--panel)]
                px-4 py-4
                text-sm outline-none
                transition
                focus:border-violet-500
                focus:ring-2 focus:ring-violet-500/20
              "
                            required
                        />

                    </div>

                    {/* Preview */}
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] p-5">

                        <p className="text-sm text-muted">

                            Sentiment Preview

                        </p>

                        <div className="mt-3 flex items-center gap-3">

                            {rating >= 4 && (
                                <span className="rounded-full bg-green-500/15 px-4 py-2 text-sm font-medium text-green-400">
                                    Positive 🙂
                                </span>
                            )}

                            {rating === 3 && (
                                <span className="rounded-full bg-yellow-500/15 px-4 py-2 text-sm font-medium text-yellow-400">
                                    Neutral 😐
                                </span>
                            )}

                            {rating <= 2 && (
                                <span className="rounded-full bg-red-500/15 px-4 py-2 text-sm font-medium text-red-400">
                                    Negative 😞
                                </span>
                            )}

                        </div>

                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end">

                        <Button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-3"
                        >

                            {loading
                                ? 'Submitting...'
                                : 'Submit Feedback'}

                        </Button>

                    </div>

                </form>

            </Card>

        </PageShell>

    );
};

export default FeedbackPage;