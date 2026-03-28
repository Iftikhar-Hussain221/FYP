import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiTrash2,
  FiMail,
  FiPhone,
  FiUser,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiSend,
  FiPaperclip,
  FiCalendar,
  FiTag,
  FiMessageSquare,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { formatDate, formatDateTime } from '../../../utils/formatters';

const ContactDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [contact, setContact] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchContactDetails();
  }, [id]);

  const fetchContactDetails = async () => {
    try {
      const response = await api.get(`/admin/contacts/${id}`);
      setContact(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch contact details');
      navigate('/admin/contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/contacts/${id}`);
      toast.success('Message deleted successfully');
      navigate('/admin/contacts');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete message');
    }
  };

  const handleStatusUpdate = async (status) => {
    try {
      await api.patch(`/admin/contacts/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      fetchContactDetails();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handlePriorityUpdate = async (priority) => {
    try {
      await api.patch(`/admin/contacts/${id}/priority`, { priority });
      toast.success(`Priority updated to ${priority}`);
      fetchContactDetails();
    } catch (error) {
      toast.error('Failed to update priority');
    }
  };

  const handleAssign = async () => {
    const adminId = prompt('Enter admin user ID to assign:');
    if (!adminId) return;
    
    try {
      await api.patch(`/admin/contacts/${id}/assign`, { assignedTo: adminId });
      toast.success('Contact assigned successfully');
      fetchContactDetails();
    } catch (error) {
      toast.error('Failed to assign contact');
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) {
      toast.error('Please enter a reply message');
      return;
    }

    setSending(true);
    try {
      await api.post(`/admin/contacts/${id}/reply`, { 
        message: replyText 
      });
      toast.success('Reply sent successfully');
      setReplyText('');
      fetchContactDetails();
    } catch (error) {
      toast.error('Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'urgent':
        return <FiAlertCircle className="w-5 h-5 text-red-500" />;
      case 'high':
        return <FiAlertCircle className="w-5 h-5 text-orange-500" />;
      case 'medium':
        return <FiClock className="w-5 h-5 text-yellow-500" />;
      case 'low':
        return <FiClock className="w-5 h-5 text-green-500" />;
      default:
        return <FiTag className="w-5 h-5 text-gray-500" />;
    }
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
            onClick={() => navigate('/admin/contacts')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Contact Message</h1>
            <p className="text-gray-600 mt-1">ID: {contact._id}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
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
        {/* Left Column - Message Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Message Card */}
          <div className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                  <FiUser className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{contact.name}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <a href={`mailto:${contact.email}`} className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                      <FiMail className="w-3 h-3" />
                      {contact.email}
                    </a>
                    {contact.phone && (
                      <a href={`tel:${contact.phone}`} className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                        <FiPhone className="w-3 h-3" />
                        {contact.phone}
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <StatusBadge status={contact.status} />
            </div>

            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{contact.subject}</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 whitespace-pre-wrap">{contact.message}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-500 border-t pt-4">
              <div className="flex items-center gap-1">
                <FiCalendar className="w-4 h-4" />
                {formatDateTime(contact.createdAt)}
              </div>
              {contact.user && (
                <div className="flex items-center gap-1">
                  <FiUser className="w-4 h-4" />
                  Registered User
                </div>
              )}
            </div>
          </div>

          {/* Reply Section */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Reply to Message</h3>
            
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              rows={5}
              className="input-field mb-3"
              placeholder="Type your reply here..."
            />
            
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setReplyText('')}
                className="btn-secondary"
                disabled={sending}
              >
                Clear
              </button>
              <button
                onClick={handleSendReply}
                disabled={sending || !replyText.trim()}
                className="btn-primary"
              >
                <FiSend className="w-4 h-4 mr-2" />
                {sending ? 'Sending...' : 'Send Reply'}
              </button>
            </div>

            {/* Previous Replies */}
            {contact.replies && contact.replies.length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium mb-3">Previous Replies</h4>
                <div className="space-y-3">
                  {contact.replies.map((reply, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium">{reply.repliedBy?.name}</p>
                        <p className="text-xs text-gray-500">{formatDateTime(reply.repliedAt)}</p>
                      </div>
                      <p className="text-sm text-gray-700">{reply.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Status & Priority */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Status & Priority</h3>
            
            <div className="space-y-4">
              <div>
                <label className="input-label">Status</label>
                <select
                  value={contact.status}
                  onChange={(e) => handleStatusUpdate(e.target.value)}
                  className="input-field"
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="input-label">Priority</label>
                <select
                  value={contact.priority}
                  onChange={(e) => handlePriorityUpdate(e.target.value)}
                  className="input-field"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                {getPriorityIcon(contact.priority)}
                <span className={`text-sm capitalize ${
                  contact.priority === 'urgent' ? 'text-red-600 font-medium' :
                  contact.priority === 'high' ? 'text-orange-600' :
                  contact.priority === 'medium' ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  Current Priority: {contact.priority}
                </span>
              </div>
            </div>
          </div>

          {/* Assignment */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Assignment</h3>
            
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500 mb-1">Assigned To</p>
                {contact.assignedTo ? (
                  <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                    <FiUser className="w-4 h-4 text-primary-600" />
                    <span className="font-medium">{contact.assignedTo.name}</span>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">Unassigned</p>
                )}
              </div>

              {!contact.assignedTo && (
                <button
                  onClick={handleAssign}
                  className="btn-secondary w-full"
                >
                  <FiUser className="w-4 h-4 mr-2" />
                  Assign to Admin
                </button>
              )}

              {contact.resolvedAt && (
                <div className="mt-3 p-2 bg-green-50 rounded">
                  <p className="text-sm text-green-700">
                    Resolved on {formatDateTime(contact.resolvedAt)}
                  </p>
                  {contact.resolvedBy && (
                    <p className="text-xs text-green-600 mt-1">
                      by {contact.resolvedBy.name}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Contact Info */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
            
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <FiMail className="w-4 h-4 text-gray-400" />
                <a href={`mailto:${contact.email}`} className="text-sm text-primary-600 hover:underline">
                  {contact.email}
                </a>
              </div>
              
              {contact.phone && (
                <div className="flex items-center gap-2">
                  <FiPhone className="w-4 h-4 text-gray-400" />
                  <a href={`tel:${contact.phone}`} className="text-sm text-primary-600 hover:underline">
                    {contact.phone}
                  </a>
                </div>
              )}

              {contact.user && (
                <div className="mt-3 p-2 bg-blue-50 rounded">
                  <p className="text-xs text-blue-700 mb-1">Registered User</p>
                  <p className="text-sm font-medium">{contact.user.name}</p>
                  <p className="text-xs text-blue-600">{contact.user.email}</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button
                onClick={() => window.location.href = `mailto:${contact.email}`}
                className="w-full btn-secondary justify-start"
              >
                <FiMail className="w-4 h-4 mr-2" />
                Send Email
              </button>
              {contact.phone && (
                <button
                  onClick={() => window.location.href = `tel:${contact.phone}`}
                  className="w-full btn-secondary justify-start"
                >
                  <FiPhone className="w-4 h-4 mr-2" />
                  Call Now
                </button>
              )}
              {contact.status !== 'resolved' && (
                <button
                  onClick={() => handleStatusUpdate('resolved')}
                  className="w-full btn-success justify-start"
                >
                  <FiCheckCircle className="w-4 h-4 mr-2" />
                  Mark Resolved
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
        title="Delete Message"
        message="Are you sure you want to delete this message? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
};

export default ContactDetails;