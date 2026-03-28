import React, { useState, useEffect } from 'react';
import { FiStar, FiMessageSquare, FiSend } from 'react-icons/fi';
import api from '../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';

const MyReviews = () => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    rating: 5,
    title: '',
    comment: '',
    reviewType: 'package',
    itemId: ''
  });
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetchItemsToReview(formData.reviewType);
  }, [formData.reviewType]);

  const fetchItemsToReview = async (type) => {
    setLoading(true);
    try {
      // In a real application, we would fetch the user's completed bookings.
      // For this implementation, we will fetch generic active items based on type,
      // or rely on a specific endpoint if it exists.
      // Since no user-specific "my items" endpoint is guaranteed, we fetch general items.
      const endpoint = type === 'package' ? '/packages' : type === 'hotel' ? '/public/hotels' : '/public/cars';
      const response = await api.get(endpoint);
      
      const fetchedItems = response.data.data || [];
      setItems(fetchedItems);
      if (fetchedItems.length > 0) {
        setFormData(prev => ({ ...prev, itemId: fetchedItems[0]._id }));
      } else {
        setFormData(prev => ({ ...prev, itemId: '' }));
      }
    } catch (error) {
      toast.error(`Failed to fetch ${type}s`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRatingClick = (rating) => {
    setFormData(prev => ({ ...prev, rating }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.itemId) {
      toast.error('Please select an item to review');
      return;
    }
    if (!formData.comment) {
      toast.error('Please provide a comment');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/user/reviews', formData);
      toast.success('Testimonial submitted successfully!');
      setFormData(prev => ({ ...prev, title: '', comment: '', rating: 5 }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Submit a Testimonial</h1>
        <p className="text-gray-600 mt-1">Share your experience with K2ZEN Adventures.</p>
      </div>

      <div className="card max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="input-label">What are you reviewing?</label>
            <select
              name="reviewType"
              value={formData.reviewType}
              onChange={handleInputChange}
              className="input-field"
            >
              <option value="package">Tour Package</option>
              <option value="hotel">Hotel</option>
              <option value="car">Car</option>
            </select>
          </div>

          <div>
            <label className="input-label">Select Item</label>
            {loading ? (
              <div className="text-sm text-gray-500">Loading items...</div>
            ) : (
              <select
                name="itemId"
                value={formData.itemId}
                onChange={handleInputChange}
                className="input-field"
                required
              >
                {items.length === 0 && <option value="">No items found</option>}
                {items.map(item => (
                  <option key={item._id} value={item._id}>
                     {item.name || item.title || item.model || 'Unknown Item'}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="input-label">Rating</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRatingClick(star)}
                  className="focus:outline-none"
                >
                  <FiStar
                    className={`w-8 h-8 ${
                      star <= formData.rating
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    } transition-colors`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="input-label">Review Title (Optional)</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="input-field"
              placeholder="e.g., Amazing experience!"
            />
          </div>

          <div>
            <label className="input-label">Review Comment</label>
            <textarea
              name="comment"
              value={formData.comment}
              onChange={handleInputChange}
              rows="4"
              required
              className="input-field"
              placeholder="Tell us what you liked about your booking..."
            ></textarea>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={submitting || !formData.itemId}
              className="btn-primary"
            >
              <FiSend className="w-4 h-4 mr-2" />
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MyReviews;
