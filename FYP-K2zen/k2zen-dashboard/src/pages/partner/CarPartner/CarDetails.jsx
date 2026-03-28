import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
    FiArrowLeft,
    FiEdit,
    FiUsers,
    FiDollarSign,
    FiMapPin,
    FiCheckCircle,
    FiXCircle,
    FiClock,
    FiCalendar,
    FiStar,
    FiEye,
    FiShield,
    FiFileText,
    FiBriefcase,
    FiImage
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import { formatCurrency, formatDate, getImageUrl } from '../../../utils/formatters';

const CarDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [car, setCar] = useState(null);
    const [recentBookings, setRecentBookings] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const [selectedImage, setSelectedImage] = useState(null);

    useEffect(() => {
        fetchCarDetails();
    }, [id]);

    const fetchCarDetails = async () => {
        try {
            const response = await api.get(`/partner/cars/${id}`);
            setCar(response.data.data.car);
            setRecentBookings(response.data.data.recentBookings || []);
        } catch (error) {
            toast.error('Failed to fetch car details');
            navigate('/partner/cars');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleAvailability = async () => {
        try {
            await api.patch(`/partner/cars/${id}/availability`, {
                availability: !car.availability
            });
            toast.success(`Car marked as ${!car.availability ? 'available' : 'unavailable'}`);
            fetchCarDetails();
        } catch (error) {
            toast.error('Failed to update availability');
        }
    };



    if (loading) {
        return <Loader fullScreen />;
    }

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'specs', label: 'Specifications' },
        { id: 'features', label: 'Features' },
        { id: 'insurance', label: 'Insurance' },
        { id: 'bookings', label: 'Recent Bookings' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/partner/cars')}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                        <FiArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            {car.make} {car.model} ({car.year})
                        </h1>
                        <p className="text-gray-600 mt-1 flex items-center gap-2">
                            <FiFileText className="w-4 h-4" />
                            Reg: {car.registrationNumber}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Link
                        to={`/partner/car/edit/${id}`}
                        className="btn-secondary"
                    >
                        <FiEdit className="w-4 h-4 mr-2" />
                        Edit Profile
                    </Link>
                    <button
                        onClick={handleToggleAvailability}
                        className={`btn-${car.availability ? 'warning' : 'success'}`}
                    >
                        {car.availability ? (
                            <>
                                <FiXCircle className="w-4 h-4 mr-2" />
                                Mark Unavailable
                            </>
                        ) : (
                            <>
                                <FiCheckCircle className="w-4 h-4 mr-2" />
                                Mark Available
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Basic Stats Summary (Partner only) */}
            <div className="card bg-gradient-to-r from-primary-50 to-primary-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-primary-200 flex items-center justify-center">
                            <FiCheckCircle className="w-6 h-6 text-primary-700" />
                        </div>
                        <div>
                            <p className="text-sm text-primary-700">Car Status & Verification</p>
                            <div className="flex items-center gap-2 mt-1">
                                <StatusBadge status={car.verified ? 'verified' : 'pending'} />
                                <StatusBadge status={car.isActive ? 'active' : 'inactive'} />
                                <StatusBadge status={car.availability ? 'available' : 'unavailable'} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="stat-card">
                    <div className="flex items-center gap-2 mb-2">
                        <FiDollarSign className="text-green-600" />
                        <span className="text-sm text-gray-600">Price per Day</span>
                    </div>
                    <p className="text-2xl font-bold">{formatCurrency(car.pricePerDay)}</p>
                    {car.priceWithDriver && (
                        <p className="text-xs text-green-600 mt-1">
                            With driver: {formatCurrency(car.priceWithDriver)}
                        </p>
                    )}
                </div>
                <div className="stat-card">
                    <div className="flex items-center gap-2 mb-2">
                        <FiUsers className="text-blue-600" />
                        <span className="text-sm text-gray-600">Capacity</span>
                    </div>
                    <p className="text-2xl font-bold">{car.capacity?.seats} seats</p>
                    <p className="text-xs text-gray-500">{car.capacity?.luggage} luggage pieces</p>
                </div>
                <div className="stat-card">
                    <div className="flex items-center gap-2 mb-2">
                        <FiMapPin className="text-purple-600" />
                        <span className="text-sm text-gray-600">Location</span>
                    </div>
                    <p className="text-lg font-bold">{car.location?.city || 'N/A'}</p>
                    <p className="text-xs text-gray-500">{car.location?.address || 'No address'}</p>
                </div>
                <div className="stat-card">
                    <div className="flex items-center gap-2 mb-2">
                        <FiCalendar className="text-orange-600" />
                        <span className="text-sm text-gray-600">Total Bookings</span>
                    </div>
                    <p className="text-2xl font-bold">{car.bookingCount || 0}</p>
                </div>
            </div>

            {/* Image Gallery */}
            <div className="card">
                <h3 className="text-lg font-semibold mb-4">Gallery</h3>
                <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
                    {car.featuredImage && (
                        <div
                            className="relative cursor-pointer"
                            onClick={() => setSelectedImage(getImageUrl(car.featuredImage.url))}
                        >
                            <img
                                src={getImageUrl(car.featuredImage.url)}
                                alt="Featured"
                                className="w-full h-24 object-cover rounded-lg border-2 border-primary-500"
                            />
                            <span className="absolute top-1 left-1 bg-primary-600 text-white text-xs px-2 py-1 rounded">
                                Featured
                            </span>
                        </div>
                    )}
                    {car.images?.map((image, index) => (
                        <img
                            key={index}
                            src={getImageUrl(image.url)}
                            alt={`Car ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-75 transition-opacity"
                            onClick={() => setSelectedImage(getImageUrl(image.url))}
                        />
                    ))}
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="flex gap-8">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`pb-4 px-1 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                                    ? 'border-primary-600 text-primary-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            <div className="card">
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        <div>
                            <h4 className="font-medium mb-2">Description</h4>
                            <p className="text-gray-600">{car.description || 'No description provided.'}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <h4 className="font-medium mb-2">Basic Details</h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Category:</span>
                                        <span className="font-medium capitalize">{car.category}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Transmission:</span>
                                        <span className="font-medium capitalize">{car.transmission}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Fuel Type:</span>
                                        <span className="font-medium capitalize">{car.fuelType}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Driver Option:</span>
                                        <span className="font-medium capitalize">
                                            {car.driverOption?.replace('_', ' ')}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-medium mb-2">Pricing Details</h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Base Price:</span>
                                        <span className="font-medium">{formatCurrency(car.pricePerDay)}/day</span>
                                    </div>
                                    {car.priceWithDriver && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">With Driver:</span>
                                            <span className="font-medium">{formatCurrency(car.priceWithDriver)}/day</span>
                                        </div>
                                    )}
                                    {car.priceWithoutDriver && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Without Driver:</span>
                                            <span className="font-medium">{formatCurrency(car.priceWithoutDriver)}/day</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'specs' && (
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-medium mb-3">Capacity</h4>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                    <FiUsers className="text-blue-600" />
                                    <div>
                                        <p className="text-sm text-gray-500">Seating Capacity</p>
                                        <p className="font-medium">{car.capacity?.seats} persons</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                    <FiBriefcase className="text-blue-600" />
                                    <div>
                                        <p className="text-sm text-gray-500">Luggage Capacity</p>
                                        <p className="font-medium">{car.capacity?.luggage} pieces</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-medium mb-3">Technical Specifications</h4>
                            <div className="space-y-3">
                                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                                    <span className="text-gray-500">Transmission</span>
                                    <span className="font-medium capitalize">{car.transmission}</span>
                                </div>
                                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                                    <span className="text-gray-500">Fuel Type</span>
                                    <span className="font-medium capitalize">{car.fuelType}</span>
                                </div>
                                <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                                    <span className="text-gray-500">Driver Option</span>
                                    <span className="font-medium capitalize">{car.driverOption?.replace('_', ' ')}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'features' && (
                    <div>
                        <h4 className="font-medium mb-3">Features & Amenities</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {car.features?.map((feature, index) => (
                                <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                                    <FiCheckCircle className="text-green-500" />
                                    <span className="text-sm">{feature}</span>
                                </div>
                            ))}
                            {(!car.features || car.features.length === 0) && (
                                <p className="text-gray-500 col-span-3">No features listed.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'insurance' && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                            <FiShield className="text-blue-600 w-6 h-6" />
                            <div>
                                <p className="font-medium">Insurance Information</p>
                                <p className="text-sm text-gray-600">
                                    {car.insuranceInfo?.provider || 'No insurance provider specified'}
                                </p>
                            </div>
                        </div>

                        {car.insuranceInfo?.provider && (
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500">Policy Number</p>
                                    <p className="font-medium">{car.insuranceInfo.policyNumber || 'N/A'}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500">Expiry Date</p>
                                    <p className="font-medium">
                                        {car.insuranceInfo.expiryDate ? formatDate(car.insuranceInfo.expiryDate) : 'N/A'}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'bookings' && (
                    <div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                    <tr>
                                        <th className="table-header">Booking ID</th>
                                        <th className="table-header">Customer</th>
                                        <th className="table-header">Start Date</th>
                                        <th className="table-header">End Date</th>
                                        <th className="table-header">Days</th>
                                        <th className="table-header">Amount</th>
                                        <th className="table-header">Status</th>
                                        <th className="table-header">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {recentBookings.map((booking) => (
                                        <tr key={booking._id}>
                                            <td className="table-cell font-medium">{booking.bookingId}</td>
                                            <td className="table-cell">{booking.user?.name}</td>
                                            <td className="table-cell">{formatDate(booking.bookingDetails?.startDate)}</td>
                                            <td className="table-cell">{formatDate(booking.bookingDetails?.endDate)}</td>
                                            <td className="table-cell">{booking.bookingDetails?.numberOfDays}</td>
                                            <td className="table-cell">{formatCurrency(booking.finalAmount)}</td>
                                            <td className="table-cell">
                                                <StatusBadge status={booking.bookingStatus} />
                                            </td>
                                            <td className="table-cell">
                                                <Link
                                                    to={`/partner/bookings/${booking._id}`}
                                                    className="text-primary-600 hover:text-primary-800"
                                                >
                                                    <FiEye className="w-4 h-4" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {recentBookings.length === 0 && (
                            <p className="text-center text-gray-500 py-4">No recent bookings</p>
                        )}
                    </div>
                )}
            </div>

            {/* Unavailable Dates Section */}
            {car.unavailableDates && car.unavailableDates.length > 0 && (
                <div className="card">
                    <h3 className="text-lg font-semibold mb-4">Unavailable Dates</h3>
                    <div className="space-y-2">
                        {car.unavailableDates.map((date, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <FiClock className="text-orange-500" />
                                    <span>
                                        {formatDate(date.startDate)} - {formatDate(date.endDate)}
                                    </span>
                                </div>
                                {date.reason && (
                                    <span className="text-sm text-gray-500">Reason: {date.reason}</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Image Preview Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
                    onClick={() => setSelectedImage(null)}
                >
                    <img
                        src={selectedImage}
                        alt="Preview"
                        className="max-w-full max-h-full rounded-lg"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </div>
    );
};

export default CarDetails;
