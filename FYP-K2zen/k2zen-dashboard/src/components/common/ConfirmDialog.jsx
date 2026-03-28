import React from 'react';
import Modal from './Modal';

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger',
}) => {
  const colors = {
    danger: {
      confirm: 'bg-red-600 hover:bg-red-700',
      icon: 'text-red-600',
    },
    warning: {
      confirm: 'bg-yellow-600 hover:bg-yellow-700',
      icon: 'text-yellow-600',
    },
    success: {
      confirm: 'bg-green-600 hover:bg-green-700',
      icon: 'text-green-600',
    },
    info: {
      confirm: 'bg-blue-600 hover:bg-blue-700',
      icon: 'text-blue-600',
    },
  };

  const footer = (
    <>
      <button
        onClick={onClose}
        className="btn-secondary"
      >
        {cancelText}
      </button>
      <button
        onClick={onConfirm}
        className={`btn-primary ${colors[type].confirm}`}
      >
        {confirmText}
      </button>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={footer}
      size="sm"
    >
      <div className="text-center">
        <div className={`mb-4 ${colors[type].icon}`}>
          <svg
            className="mx-auto h-12 w-12"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <p className="text-gray-600">{message}</p>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;