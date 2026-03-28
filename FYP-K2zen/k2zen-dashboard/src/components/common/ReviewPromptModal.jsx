import React, { useState, useEffect } from 'react';
import { FiStar, FiX } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const ReviewPromptModal = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkReviewStatus = async () => {
      // Only check for user role
      if (user?.role !== 'user') return;
      
      try {
        const response = await api.get('/user/reviews/status');
        const hasReviewed = response.data.data.hasSubmittedReview;
        
        // Show modal if they haven't submitted a review yet
        // In a real app, you might want to throttle this (e.g. only once a day)
        // using localStorage or cookies. For now, we'll just check if they haven't
        // dismissed it in this session.
        const dismissed = sessionStorage.getItem('reviewPromptDismissed');
        if (!hasReviewed && !dismissed) {
          // Add a small delay so it doesn't pop up immediately on login
          setTimeout(() => setIsOpen(true), 2000);
        }
      } catch (error) {
        console.error('Failed to check review status', error);
      }
    };

    if (user) {
      checkReviewStatus();
    }
  }, [user]);

  const handleDismiss = () => {
    setIsOpen(false);
    sessionStorage.setItem('reviewPromptDismissed', 'true');
  };

  const handleGoToReviews = () => {
    setIsOpen(false);
    navigate('/user/my-reviews');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={handleDismiss}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <button 
          onClick={handleDismiss}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <FiX className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="mx-auto w-16 h-16 bg-yellow-50 text-yellow-500 rounded-full flex items-center justify-center mb-4 shadow-sm shadow-yellow-100">
            <FiStar className="w-8 h-8 fill-current" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
            How was your experience?
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            We noticed you haven't left a review yet. Sharing your experience helps us improve and helps other travelers make better choices!
          </p>
        </div>

        <div className="space-y-3">
          <button 
            onClick={handleGoToReviews}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-2xl transition-all shadow-lg shadow-emerald-600/20"
          >
            Leave a Review Now
            <FiStar className="w-4 h-4 fill-current" />
          </button>
          
          <button 
            onClick={handleDismiss}
            className="w-full text-slate-500 hover:text-slate-700 font-semibold py-3 px-4 rounded-xl transition-colors hover:bg-slate-50"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewPromptModal;
