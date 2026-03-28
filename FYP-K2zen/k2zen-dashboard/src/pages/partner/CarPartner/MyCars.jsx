import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEdit,
  FiTrash2,
  FiEye,
  FiPlus,
  FiUsers,
  FiDollarSign,
  FiMapPin,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiImage
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import { formatCurrency } from '../../../utils/formatters';

const MyCars = () => {
  const [loading, setLoading] = useState(true);
  const [cars, setCars] = useState([]);

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const response = await api.get('/partner/cars');
      setCars(response.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch cars');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async (carId, currentStatus) => {
    try {
      await api.patch(`/partner/cars/${carId}/availability`, {
        availability: !currentStatus
      });
      toast.success(`Car marked as ${!currentStatus ? 'available' : 'unavailable'}`);
      fetchCars();
    } catch (error) {
      toast.error('Failed to update availability');
    }
  };



  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Cars</h1>
          <p className="text-gray-600 mt-1">Manage your car fleet</p>
        </div>
      </div>

      {/* Cars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cars.map((car) => (
          <div key={car._id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-lg bg-gray-50 text-gray-400 flex items-center justify-center border">
                  <FiImage className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">
                    {car.make} {car.model}
                  </h3>
                  <p className="text-sm text-gray-500">{car.year} • {car.registrationNumber}</p>
                </div>
              </div>
              <StatusBadge status={car.isActive ? 'active' : 'inactive'} />
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <FiUsers className="text-blue-600" />
                  <span>{car.capacity?.seats} seats</span>
                </div>
                <div className="flex items-center gap-1">
                  <FiDollarSign className="text-green-600" />
                  <span className="font-semibold">{formatCurrency(car.pricePerDay)}</span>
                  <span className="text-xs text-gray-500">/day</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm">
                <div>
                  <span className="text-gray-500 capitalize">{car.transmission}</span>
                </div>
                <div>
                  <span className="text-gray-500 capitalize">{car.fuelType}</span>
                </div>
                <div>
                  <span className={`badge ${car.availability ? 'badge-success' : 'badge-warning'}`}>
                    {car.availability ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>

              {car.location?.city && (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <FiMapPin className="w-4 h-4" />
                  <span>{car.location.city}</span>
                </div>
              )}

              {car.features?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {car.features.slice(0, 3).map((feature, i) => (
                    <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {feature}
                    </span>
                  ))}
                  {car.features.length > 3 && (
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      +{car.features.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t">
              <Link
                to={`/partner/car/${car._id}`}
                className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                title="View Details"
              >
                <FiEye className="w-4 h-4" />
              </Link>
              <Link
                to={`/partner/car/edit/${car._id}`}
                className="p-1 text-green-600 hover:bg-green-50 rounded"
                title="Edit"
              >
                <FiEdit className="w-4 h-4" />
              </Link>
              <button
                onClick={() => handleToggleAvailability(car._id, car.availability)}
                className={`p-1 rounded ${car.availability
                  ? 'text-orange-600 hover:bg-orange-50'
                  : 'text-green-600 hover:bg-green-50'
                  }`}
                title={car.availability ? 'Mark Unavailable' : 'Mark Available'}
              >
                {car.availability ? <FiXCircle className="w-4 h-4" /> : <FiCheckCircle className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ))}

        {cars.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            No cars assigned yet. Please contact the administrator to assign cars to your account.
          </div>
        )}
      </div>


    </div>
  );
};

export default MyCars;