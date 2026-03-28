import React, { useState, useEffect } from 'react';
import {
  FiCalendar,
  FiClock,
  FiPlus,
  FiX,
  FiXCircle,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import { formatDate } from '../../../utils/formatters';

const Availability = () => {
  const [loading, setLoading] = useState(true);
  const [cars, setCars] = useState([]);
  const [selectedCar, setSelectedCar] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(),
    endDate: new Date(),
  });
  const [reason, setReason] = useState('');

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const response = await api.get('/partner/cars');
      setCars(response.data.data || []);
      if (response.data.data?.length > 0) {
        setSelectedCar(response.data.data[0]);
      }
    } catch (error) {
      toast.error('Failed to fetch cars');
    } finally {
      setLoading(false);
    }
  };

  const handleAddUnavailableDate = async () => {
    if (!selectedCar) {
      toast.error('Please select a car');
      return;
    }

    if (!dateRange.startDate || !dateRange.endDate) {
      toast.error('Please select date range');
      return;
    }

    try {
      await api.patch(`/partner/cars/${selectedCar._id}/availability`, {
        unavailableDates: [{
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          reason,
        }]
      });
      toast.success('Unavailable dates added');
      setShowAddModal(false);
      setReason('');
      fetchCars();
    } catch (error) {
      toast.error('Failed to add unavailable dates');
    }
  };

  const handleRemoveDate = async (carId, dateId) => {
    try {
      await api.delete(`/partner/cars/${carId}/unavailable-dates/${dateId}`);
      toast.success('Date removed successfully');
      fetchCars();
    } catch (error) {
      toast.error('Failed to remove date');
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Car Availability</h1>
        <p className="text-gray-600 mt-1">Manage availability for your cars</p>
      </div>

      {/* Car Selector */}
      <div className="card">
        <label className="input-label">Select Car</label>
        <select
          value={selectedCar?._id || ''}
          onChange={(e) => {
            const car = cars.find(c => c._id === e.target.value);
            setSelectedCar(car);
          }}
          className="input-field max-w-md"
        >
          {cars.map((car) => (
            <option key={car._id} value={car._id}>
              {car.make} {car.model} - {car.registrationNumber}
            </option>
          ))}
        </select>
      </div>

      {selectedCar && (
        <>
          {/* Current Status */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-2">Current Status</h3>
                <p className="text-gray-600">
                  This car is currently{' '}
                  <span className={`font-semibold ${selectedCar.availability ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedCar.availability ? 'AVAILABLE' : 'UNAVAILABLE'}
                  </span>
                </p>
              </div>
              <button
                onClick={() => handleToggleAvailability(selectedCar._id, selectedCar.availability)}
                className={`btn-${selectedCar.availability ? 'warning' : 'success'}`}
              >
                {selectedCar.availability ? (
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

          {/* Unavailable Dates */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Unavailable Dates</h3>
              <button
                onClick={() => setShowAddModal(true)}
                className="btn-primary text-sm"
              >
                <FiPlus className="w-4 h-4 mr-2" />
                Add Unavailable Dates
              </button>
            </div>

            {selectedCar.unavailableDates?.length > 0 ? (
              <div className="space-y-3">
                {selectedCar.unavailableDates.map((date) => (
                  <div
                    key={date._id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <FiCalendar className="text-red-500 w-5 h-5" />
                      <div>
                        <p className="font-medium">
                          {formatDate(date.startDate)} - {formatDate(date.endDate)}
                        </p>
                        {date.reason && (
                          <p className="text-sm text-gray-500">Reason: {date.reason}</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveDate(selectedCar._id, date._id)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-4">
                No unavailable dates set. Click "Add Unavailable Dates" to block out dates.
              </p>
            )}
          </div>

          {/* Calendar View */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Availability Calendar</h3>
            <div className="bg-gray-50 p-4 rounded-lg min-h-[400px] flex items-center justify-center">
              <p className="text-gray-500">
                Calendar view would be displayed here showing booked and unavailable dates
              </p>
            </div>
          </div>
        </>
      )}

      {/* Add Unavailable Dates Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Add Unavailable Dates</h3>

            <div className="space-y-4">
              <div>
                <label className="input-label">Date Range</label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-gray-500">Start Date</label>
                    <DatePicker
                      selected={dateRange.startDate}
                      onChange={(date) => setDateRange(prev => ({ ...prev, startDate: date }))}
                      className="input-field"
                      dateFormat="yyyy-MM-dd"
                      minDate={new Date()}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">End Date</label>
                    <DatePicker
                      selected={dateRange.endDate}
                      onChange={(date) => setDateRange(prev => ({ ...prev, endDate: date }))}
                      className="input-field"
                      dateFormat="yyyy-MM-dd"
                      minDate={dateRange.startDate}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="input-label">Reason (Optional)</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="input-field"
                  placeholder="e.g., Maintenance, Already booked"
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddUnavailableDate}
                  className="btn-primary"
                >
                  Add Dates
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Availability;