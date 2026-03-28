import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiMapPin,
  FiHome,
  FiTruck,
  FiUsers,
  FiCalendar,
  FiDollarSign,
  FiPlus,
  FiX,
  FiCheckCircle,
  FiClock,
  FiUser,
  FiInfo,
  FiArrowLeft,
} from 'react-icons/fi';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';

const AddCustomPackage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [options, setOptions] = useState(null);
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    user: '',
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
    finalPrice: '',
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [optionsRes, usersRes] = await Promise.all([
        api.get('/admin/custom-packages/options'),
        api.get('/admin/users?limit=100&role=user')
      ]);
      setOptions(optionsRes.data.data);
      setUsers(usersRes.data.data);
    } catch (error) {
      toast.error('Failed to fetch required data');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.user) {
      toast.error('Please select a user');
      return;
    }
    if (!formData.destination) {
      toast.error('Please select a destination');
      return;
    }

    setLoading(true);
    try {
      await api.post('/admin/custom-packages', formData);
      toast.success('Custom package created successfully');
      navigate('/admin/custom-packages');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create custom package');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <Loader fullScreen />;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Add Custom Package</h1>
            <p className="text-gray-600 mt-1">Create a custom package for a customer</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* User Selection */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FiUser className="text-primary-600" />
                Select Customer
              </h3>
              <select
                value={formData.user}
                onChange={(e) => setFormData({ ...formData, user: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Select User</option>
                {users.map(user => (
                  <option key={user._id} value={user._id}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
            </div>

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
                  required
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
                    placeholder="Enter custom destination"
                    value={formData.customLocation}
                    onChange={(e) => setFormData({ ...formData, customLocation: e.target.value })}
                    className="input-field"
                    required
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
                    className={`p-3 border rounded-xl text-left transition-all ${
                      formData.activities.includes(activity.value)
                        ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-500/10'
                        : 'border-gray-200 hover:border-primary-200'
                    }`}
                  >
                    <p className="font-bold text-xs">{activity.label}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Accommodation & Transport */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <FiHome className="text-primary-600" />
                  Accommodation
                </h3>
                <div className="space-y-2">
                  {options?.accommodation?.map(acc => (
                    <button
                      key={acc.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, accommodation: acc.value })}
                      className={`w-full p-3 border rounded-xl text-left flex justify-between items-center transition-all ${
                        formData.accommodation === acc.value
                          ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-500/10'
                          : 'border-gray-200 hover:border-primary-200'
                      }`}
                    >
                      <span className="text-sm font-medium">{acc.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <FiTruck className="text-primary-600" />
                  Transport
                </h3>
                <div className="space-y-4">
                  <div className="flex bg-gray-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, transport: 'with_car' })}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        formData.transport === 'with_car' ? 'bg-white shadow-sm text-primary-600' : 'text-gray-500'
                      }`}
                    >
                      With Car
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, transport: 'without_car' })}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        formData.transport === 'without_car' ? 'bg-white shadow-sm text-primary-600' : 'text-gray-500'
                      }`}
                    >
                      No Car
                    </button>
                  </div>
                  {formData.transport === 'with_car' && (
                    <select
                      value={formData.carType}
                      onChange={(e) => setFormData({ ...formData, carType: e.target.value })}
                      className="input-field"
                      required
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
            </div>

            {/* Timeline & Travelers */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Travel Details</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">Start Date</label>
                  <DatePicker
                    selected={formData.duration.startDate}
                    onChange={(date) => handleDateChange(date, formData.duration.endDate)}
                    className="input-field"
                    dateFormat="MMM d, yyyy"
                    minDate={new Date()}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">End Date</label>
                  <DatePicker
                    selected={formData.duration.endDate}
                    onChange={(date) => handleDateChange(formData.duration.startDate, date)}
                    className="input-field"
                    dateFormat="MMM d, yyyy"
                    minDate={formData.duration.startDate}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">Travelers</label>
                  <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-xl border border-gray-200">
                    <button
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, numberOfPeople: Math.max(1, p.numberOfPeople - 1) }))}
                      className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center hover:bg-gray-100"
                    >
                      <FiX className="rotate-45" />
                    </button>
                    <span className="font-bold flex-1 text-center">{formData.numberOfPeople}</span>
                    <button
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, numberOfPeople: p.numberOfPeople + 1 }))}
                      className="w-8 h-8 rounded-lg bg-primary-600 text-white shadow-sm flex items-center justify-center hover:bg-primary-700"
                    >
                      <FiPlus />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Special Requests */}
            <div className="card">
              <h3 className="text-lg font-semibold mb-2">Special Requests</h3>
              <textarea
                value={formData.specialRequests}
                onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                rows={4}
                className="input-field"
                placeholder="Any special notes for this package?"
              />
            </div>
          </div>

          {/* Sidebar Summary & Final Price */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card sticky top-6">
              <h3 className="text-lg font-bold mb-6">Request Summary</h3>
              
              <div className="space-y-4 mb-8 pb-6 border-b">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Accommodation</span>
                  <span className="font-bold">{formData.accommodation ? 'Selected' : 'None'}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Activities</span>
                  <span className="font-bold">{formData.activities.length} selected</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Duration</span>
                  <span className="font-bold">{formData.duration.totalDays} Days</span>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <FiDollarSign className="text-green-600" />
                  Manual Pricing
                </h4>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">Set Final Price (Optional)</label>
                  <input
                    type="number"
                    value={formData.finalPrice}
                    onChange={(e) => setFormData({ ...formData, finalPrice: e.target.value })}
                    placeholder="Enter final price"
                    className="input-field"
                  />
                  <p className="text-[10px] text-gray-400 italic leading-relaxed">
                    You can set the price now or later after creating the request.
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3 mt-4">
                  <FiInfo className="text-blue-600 mt-1 shrink-0" />
                  <p className="text-[10px] text-blue-800 leading-relaxed font-medium">
                    Once created, you can approve the package which will trigger a detailed email to the customer with all itinerary details and the price.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || !formData.destination}
                  className="btn-primary w-full py-4 mt-6 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <FiClock className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <FiCheckCircle className="w-5 h-5" />
                      Create & Save Request
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddCustomPackage;
