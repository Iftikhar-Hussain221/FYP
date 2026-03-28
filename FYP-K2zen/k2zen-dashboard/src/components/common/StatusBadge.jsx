import React from 'react';

const StatusBadge = ({ status, type = 'default' }) => {
  const getStatusConfig = () => {
    const statusMap = {
      // General statuses
      pending: { className: 'badge-warning', label: 'Pending' },
      confirmed: { className: 'badge-success', label: 'Confirmed' },
      approved: { className: 'badge-success', label: 'Approved' },
      rejected: { className: 'badge-danger', label: 'Rejected' },
      cancelled: { className: 'badge-danger', label: 'Cancelled' },
      completed: { className: 'badge-info', label: 'Completed' },
      refunded: { className: 'badge-purple', label: 'Refunded' },
      active: { className: 'badge-success', label: 'Active' },
      inactive: { className: 'badge-warning', label: 'Inactive' },
      blocked: { className: 'badge-danger', label: 'Blocked' },
      paid: { className: 'badge-success', label: 'Paid' },
      unpaid: { className: 'badge-warning', label: 'Unpaid' },
      failed: { className: 'badge-danger', label: 'Failed' },
      cash_pending: { className: 'badge-warning', label: 'Cash Pending' },
      cash_received: { className: 'badge-success', label: 'Cash Received' },

      // Default
      default: { className: 'badge-info', label: status || 'Unknown' },
    };

    return statusMap[status?.toLowerCase()] || statusMap.default;
  };

  const config = getStatusConfig();

  return (
    <span className={`badge ${config.className}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;