import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiMapPin,
  FiHome,
  FiTruck,
  FiUsers,
  FiCalendar,
  FiInfo,
  FiCheckCircle,
  FiClock,
} from 'react-icons/fi';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import api from '../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';

const CustomPackage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [options, setOptions] = useState(null);
  const [formData, setFormData] = useState({
    destination: '',
    customLocation: '',
    activities: [],
    accommodation: '',
    transport: 'without_car',
    carType: '',
    duration: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      totalDays: 7,
    },
    numberOfPeople: 2,
    specialRequests: '',
  });

  useEffect(() => {
    fetchOptions();
  }, []);

  const fetchOptions = async () => {
    try {
      const response = await api.get('/user/custom-packages/options');
      setOptions(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch package options');
    } finally {
      setFetching(false);
    }
  };

  const handleDestinationChange = (e) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      destination: value,
      customLocation: value === 'other' ? prev.customLocation : '',
    }));
  };

  const handleActivityToggle = (activity) => {
    setFormData(prev => ({
      ...prev,
      activities: prev.activities.includes(activity)
        ? prev.activities.filter(a => a !== activity)
        : [...prev.activities, activity],
    }));
  };

  const handleDateChange = (startDate, endDate) => {
    const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    setFormData(prev => ({
      ...prev,
      duration: {
        startDate,
        endDate,
        totalDays: totalDays > 0 ? totalDays : 1,
      },
    }));
  };

  const handleSubmit = async () => {
    if (!formData.destination) {
      toast.error('Please select a destination');
      return;
    }
    if (!formData.accommodation) {
      toast.error('Please select accommodation type');
      return;
    }
    if (formData.activities.length === 0) {
      toast.error('Please select at least one activity');
      return;
    }

    setLoading(true);
    try {
      await api.post('/user/custom-packages', formData);
      toast.success('Custom package request submitted successfully!');
      navigate('/user/bookings');
    } catch (error) {
      toast.error('Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <Loader fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create Custom Package</h1>
        <p className="text-gray-600 mt-1">Design your perfect adventure. Our team will review your request and set a price.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Destination */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FiMapPin className="text-primary-600" />
              Destination
            </h3>
            <div className="space-y-3">
              <select
                value={formData.destination}
                onChange={handleDestinationChange}
                className="input-field"
              >
                <option value="">Select Destination</option>
                {options?.destinations?.map(dest => (
                  <option key={dest.value} value={dest.value}>
                    {dest.label}
                  </option>
                ))}
              </select>
              {formData.destination === 'other' && (
                <input
                  type="text"
                  placeholder="Enter your destination"
                  value={formData.customLocation}
                  onChange={(e) => setFormData(prev => ({ ...prev, customLocation: e.target.value }))}
                  className="input-field"
                />
              )}
            </div>
          </div>

          {/* Activities */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Activities</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {options?.activities?.map(activity => (
                <button
                  key={activity.value}
                  type="button"
                  onClick={() => handleActivityToggle(activity.value)}
                  className={`p-3 border rounded-lg text-left transition-colors ${
                    formData.activities.includes(activity.value)
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <p className="font-medium text-sm">{activity.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Accommodation */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FiHome className="text-primary-600" />
              Accommodation
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {options?.accommodation?.map(acc => (
                <button
                  key={acc.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, accommodation: acc.value }))}
                  className={`p-3 border rounded-lg text-left transition-colors ${
                    formData.accommodation === acc.value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <p className="font-medium text-sm">{acc.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Transport */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FiTruck className="text-primary-600" />
              Transport
            </h3>
            <div className="space-y-4">
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="transport"
                    value="with_car"
                    checked={formData.transport === 'with_car'}
                    onChange={(e) => setFormData(prev => ({ ...prev, transport: e.target.value }))}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span>With Car</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="transport"
                    value="without_car"
                    checked={formData.transport === 'without_car'}
                    onChange={(e) => setFormData(prev => ({ ...prev, transport: e.target.value }))}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span>Without Car</span>
                </label>
              </div>

              {formData.transport === 'with_car' && (
                <select
                  value={formData.carType}
                  onChange={(e) => setFormData(prev => ({ ...prev, carType: e.target.value }))}
                  className="input-field"
                >
                  <option value="">Select Car Type</option>
                  {options?.carTypes?.map(car => (
                    <option key={car.value} value={car.value}>
                      {car.label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Duration & People */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Duration & Travelers</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">Start Date</label>
                <DatePicker
                  selected={formData.duration.startDate}
                  onChange={(date) => handleDateChange(date, formData.duration.endDate)}
                  className="input-field"
                  dateFormat="yyyy-MM-dd"
                  minDate={new Date()}
                />
              </div>
              <div>
                <label className="input-label">End Date</label>
                <DatePicker
                  selected={formData.duration.endDate}
                  onChange={(date) => handleDateChange(formData.duration.startDate, date)}
                  className="input-field"
                  dateFormat="yyyy-MM-dd"
                  minDate={formData.duration.startDate}
                />
              </div>
              <div>
                <label className="input-label">Number of People</label>
                <div className="flex items-center gap-2">
                  <FiUsers className="text-gray-400" />
                  <input
                    type="number"
                    value={formData.numberOfPeople}
                    onChange={(e) => setFormData(prev => ({ ...prev, numberOfPeople: parseInt(e.target.value) || 1 }))}
                    className="input-field"
                    min="1"
                    max="20"
                  />
                </div>
              </div>
              <div>
                <label className="input-label">Total Days</label>
                <p className="text-lg font-semibold mt-1">{formData.duration.totalDays} days</p>
              </div>
            </div>
          </div>

          {/* Special Requests */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <FiInfo className="text-primary-600" />
              Special Requests
            </h3>
            <textarea
              value={formData.specialRequests}
              onChange={(e) => setFormData(prev => ({ ...prev, specialRequests: e.target.value }))}
              rows={4}
              className="input-field"
              placeholder="Any special requirements or preferences?"
            />
          </div>
        </div>

        {/* Summary Sidebar */}
        <div className="space-y-6">
          <div className="card sticky top-6">
            <h3 className="text-lg font-semibold mb-4">Request Summary</h3>
            
            <div className="space-y-3 mb-6 pb-6 border-b">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Destination</span>
                <span className="font-medium">
                  {options?.destinations?.find(d => d.value === formData.destination)?.label || 'Not selected'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Activities</span>
                <span className="font-medium">{formData.activities.length} selected</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Accommodation</span>
                <span className="font-medium">
                  {options?.accommodation?.find(a => a.value === formData.accommodation)?.label || 'Not selected'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Transport</span>
                <span className="font-medium capitalize">{formData.transport.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Duration</span>
                <span className="font-medium">{formData.duration.totalDays} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Travelers</span>
                <span className="font-medium">{formData.numberOfPeople} persons</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
                <FiClock className="text-blue-600 mt-1 shrink-0" />
                <p className="text-xs text-blue-800 leading-relaxed">
                  Submit your request and our team will review the details. We will set the final price and notify you via email.
                </p>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary w-full py-3 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <FiCheckCircle />
                    <span>Submit Request</span>
                  </>
                )}
              </button>
              
              <p className="text-[10px] text-gray-500 text-center italic">
                * No immediate payment required.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomPackage;