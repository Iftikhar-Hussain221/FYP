export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const USER_ROLES = {
    ADMIN: 'admin',
    HOTEL_PARTNER: 'hotel_partner',
    CAR_PARTNER: 'car_partner',
    USER: 'user',
};

export const BOOKING_STATUS = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    APPROVED: 'approved',
    CANCELLED: 'cancelled',
    COMPLETED: 'completed',
};

export const PAYMENT_STATUS = {
    PAID: 'paid',
    UNPAID: 'unpaid',
    REFUNDED: 'refunded',
    FAILED: 'failed',
};
