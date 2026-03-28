import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiTrash2,
  FiStar,
  FiUser,
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiThumbsUp,
  FiMessageSquare,
  FiMail,
  FiPhone,
  FiImage,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { formatDate, formatDateTime } from '../../../utils/formatters';

const ReviewDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState(null);
  const [userReviews, setUserReviews] = useState([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [showResponseForm, setShowResponseForm] = useState(false);

  useEffect(() => {
    fetchReviewDetails();
  }, [id]);

  const fetchReviewDetails = async () => {
    try {
      const response = await api.get(`/admin/reviews/${id}`);
      setReview(response.data.data.review);
      setUserReviews(response.data.data.userReviews || []);
    } catch (error) {
      toast.error('Failed to fetch review details');
      navigate('/admin/reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/reviews/${id}`);
      toast.success('Review deleted successfully');
      navigate('/admin/reviews');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete review');
    }
  };

  // Manual status update functions removed as per automated approval logic

  const handleSubmitResponse = async () => {
    if (!responseText.trim()) {
      toast.error('Please enter a response');
      return;
    }

    try {
      await api.post(`/admin/reviews/${id}/respond`, { 
        response: responseText 
      });
      toast.success('Response added successfully');
      setShowResponseForm(false);
      setResponseText('');
      fetchReviewDetails();
    } catch (error) {
      toast.error('Failed to add response');
    }
  };

  const getItemLink = () => {
    if (!review?.itemId) return '#';
    
    switch (review.reviewType) {
      case 'package':
        return `/admin/packages/${review.itemId._id}`;
      case 'hotel':
        return `/admin/hotels/${review.itemId._id}`;
      case 'car':
        return `/admin/cars/${review.itemId._id}`;
      default:
        return '#';
    }
  };

  const getItemName = () => {
    if (!review?.itemId) return 'Unknown Item';
    
    switch (review.reviewType) {
      case 'package':
        return review.itemId.title;
      case 'hotel':
        return review.itemId.name;
      case 'car':
        return `${review.itemId.make} ${review.itemId.model}`;
      default:
        return 'Item';
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <FiStar
            key={i}
            className={`w-5 h-5 ${
              i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/reviews')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Review Details</h1>
            <p className="text-gray-600 mt-1">ID: {review._id}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Removed manual Approve/Reject buttons as per automated approval logic */}
          <button
            onClick={() => setShowDeleteDialog(true)}
            className="btn-danger"
          >
            <FiTrash2 className="w-4 h-4 mr-2" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Review Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Review Card */}
          <div className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                  <FiUser className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{review.user?.name}</p>
                  <p className="text-sm text-gray-500">{review.user?.email}</p>
                </div>
              </div>
              {review.verified && (
                <span className="badge badge-success">Verified Purchase</span>
              )}
            </div>

            <div className="mb-4">
              <div className="flex items-center gap-3 mb-2">
                {renderStars(review.rating)}
                <span className="text-sm text-gray-600">{review.rating}.0 out of 5</span>
              </div>
              {review.title && (
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{review.title}</h3>
              )}
              <p className="text-gray-700">{review.comment}</p>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-500 border-t pt-4">
              <div className="flex items-center gap-1">
                <FiCalendar className="w-4 h-4" />
                {formatDate(review.createdAt)}
              </div>
              <div className="flex items-center gap-1">
                <FiClock className="w-4 h-4" />
                {new Date(review.createdAt).toLocaleTimeString()}
              </div>
              <div className="flex items-center gap-1">
                <FiThumbsUp className="w-4 h-4" />
                {review.helpful || 0} found helpful
              </div>
            </div>

            {review.images && review.images.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium mb-2">Review Images</p>
                <div className="flex gap-2">
                  {review.images.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`Review ${index + 1}`}
                      className="w-20 h-20 object-cover rounded-lg border cursor-pointer hover:opacity-75"
                      onClick={() => window.open(image, '_blank')}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Pros & Cons */}
          {(review.pros?.length > 0 || review.cons?.length > 0) && (
            <div className="card">
              <div className="grid grid-cols-2 gap-4">
                {review.pros?.length > 0 && (
                  <div>
                    <h4 className="font-medium text-green-600 mb-2">Pros</h4>
                    <ul className="space-y-1">
                      {review.pros.map((pro, index) => (
                        <li key={index} className="text-sm text-gray-700 flex items-center gap-2">
                          <FiCheckCircle className="text-green-500 w-4 h-4" />
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {review.cons?.length > 0 && (
                  <div>
                    <h4 className="font-medium text-red-600 mb-2">Cons</h4>
                    <ul className="space-y-1">
                      {review.cons.map((con, index) => (
                        <li key={index} className="text-sm text-gray-700 flex items-center gap-2">
                          <FiXCircle className="text-red-500 w-4 h-4" />
                          {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Admin Response */}
          {review.response ? (
            <div className="card bg-blue-50">
              <h4 className="font-medium mb-2">Admin Response</h4>
              <p className="text-gray-700 mb-2">{review.response.text}</p>
              <p className="text-xs text-gray-500">
                Responded by {review.response.respondedBy?.name} on{' '}
                {formatDateTime(review.response.respondedAt)}
              </p>
            </div>
          ) : (
            !showResponseForm ? (
              <button
                onClick={() => setShowResponseForm(true)}
                className="btn-secondary w-full"
              >
                <FiMessageSquare className="w-4 h-4 mr-2" />
                Add Response
              </button>
            ) : (
              <div className="card">
                <h4 className="font-medium mb-3">Add Response</h4>
                <textarea
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  rows={4}
                  className="input-field mb-3"
                  placeholder="Enter your response..."
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowResponseForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitResponse}
                    className="btn-primary"
                  >
                    Submit Response
                  </button>
                </div>
              </div>
            )
          )}
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Item Information */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Reviewed Item</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Type</span>
                <StatusBadge status={review.reviewType} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Item</span>
                <Link to={getItemLink()} className="text-sm text-primary-600 hover:underline">
                  {getItemName()}
                </Link>
              </div>
              {review.booking && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Booking</span>
                  <Link
                    to={`/admin/bookings/${review.booking._id}`}
                    className="text-sm text-primary-600 hover:underline"
                  >
                    {review.booking.bookingId}
                  </Link>
                </div>
              )}
            </div>
          </div>


          {/* User's Other Reviews */}
          {userReviews.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">User's Other Reviews</h3>
              <div className="space-y-3">
                {userReviews.slice(0, 3).map((userReview) => (
                  <Link
                    key={userReview._id}
                    to={`/admin/reviews/${userReview._id}`}
                    className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {renderStars(userReview.rating)}
                    </div>
                    <p className="text-sm text-gray-700 truncate">{userReview.comment}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(userReview.createdAt)}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button
                onClick={() => window.location.href = `mailto:${review.user?.email}`}
                className="w-full btn-secondary justify-start"
              >
                <FiMail className="w-4 h-4 mr-2" />
                Email User
              </button>
              {review.user?.phone && (
                <button
                  onClick={() => window.location.href = `tel:${review.user.phone}`}
                  className="w-full btn-secondary justify-start"
                >
                  <FiPhone className="w-4 h-4 mr-2" />
                  Call User
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Review"
        message="Are you sure you want to delete this review? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default ReviewDetails;