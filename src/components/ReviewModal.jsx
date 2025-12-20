import React, { useState } from 'react';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAuth } from '../contexts/AuthContext';

const ReviewModal = ({ task, collaborator, onClose, onSubmit }) => {
  const { userProfile } = useAuth();
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const review = {
        rating,
        feedback,
        createdAt: new Date()
      };

      // Update task with review and mark as completed
      await updateDoc(doc(db, 'tasks', task.id), {
        review,
        status: 'completed'
      });

      // Update collaborator's reviews array
      const collaboratorRef = doc(db, 'users', collaborator.uid);
      await updateDoc(collaboratorRef, {
        reviews: arrayUnion({
          taskId: task.id,
          rating,
          feedback,
          reviewerId: userProfile.uid,
          reviewerName: userProfile.name,
          createdAt: new Date()
        })
      });

      // Calculate and update new average rating
      const newReviewCount = (collaborator.reviews?.length || 0) + 1;
      const currentTotal = (collaborator.rating || 0) * (collaborator.reviews?.length || 0);
      const newAverage = (currentTotal + rating) / newReviewCount;

      await updateDoc(collaboratorRef, {
        rating: newAverage
      });

      onSubmit();
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-soft-xl p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">Rate Your Collaborator</h2>
        <p className="text-neutral-600 mb-6">How was your experience working with {collaborator.name}?</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Star Rating */}
          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-3">
              Your Rating
            </label>
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="text-5xl transition-transform hover:scale-110 focus:outline-none"
                >
                  <span className={
                    star <= (hoveredRating || rating)
                      ? 'text-yellow-400'
                      : 'text-neutral-300'
                  }>
                    ★
                  </span>
                </button>
              ))}
            </div>
            <p className="text-center text-sm text-neutral-600 mt-2 font-medium">
              {rating === 5 ? 'Excellent!' : rating === 4 ? 'Very Good' : rating === 3 ? 'Good' : rating === 2 ? 'Fair' : 'Needs Improvement'}
            </p>
          </div>

          {/* Feedback Text */}
          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-2">
              Your Feedback
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              required
              rows={4}
              placeholder="Share your experience and thoughts..."
              className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white text-neutral-900 placeholder-neutral-400 focus:border-primary-400 focus:outline-none transition-colors resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting || !feedback.trim()}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-soft"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 px-6 py-3 bg-neutral-100 text-neutral-700 rounded-xl font-semibold hover:bg-neutral-200 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;