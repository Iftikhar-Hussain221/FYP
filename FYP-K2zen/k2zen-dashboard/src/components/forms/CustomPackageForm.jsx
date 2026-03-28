import React, { useState } from 'react';
import { FiSave, FiCalendar, FiUsers, FiMapPin, FiActivity } from 'react-icons/fi';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

const CustomPackageForm = ({ onSubmit, loading = false, initialData = {} }) => {
  const [formData, setFormData] = useState({
    destination: initialData.destination || '',
    customLocation: initialData.customLocation || '',
    activities: initialData.activities || [],
    accommodation: initialData.accommodation || 'standard_hotel',
    transport: initialData.transport || 'without_car',
    carType: initialData.carType || '',
    duration: {
      startDate: initialData.duration?.startDate ? new Date(initialData.duration.startDate) : null,
      endDate: initialData.duration?.endDate ? new Date(initialData.duration.endDate) : null,
      totalDays: initialData.duration?.totalDays || 1,
    },
    numberOfPeople: initialData.numberOfPeople || 1,
    specialRequests: initialData.specialRequests || '',
  });

  // Available options (no prices)
  const destinations = [
    { value: 'skardu', label: 'Skardu' },
    { value: 'hunza', label: 'Hunza' },
    { value: 'naran', label: 'Naran' },
    { value: 'fairy_meadows', label: 'Fairy Meadows' },
    { value: 'kashmir', label: 'Kashmir' },
    { value: 'other', label: 'Other (Custom Location)' },
  ];

  const activitiesList = [
    { value: 'hiking', label: 'Hiking', icon: '🥾' },
    { value: 'camping', label: 'Camping', icon: '⛺' },
    { value: 'jeep_safari', label: 'Jeep Safari', icon: '🚙' },
    { value: 'river_rafting', label: 'River Rafting', icon: '🚣' },
    { value: 'snow_trekking', label: 'Snow Trekking', icon: '⛷️' },
    { value: 'sightseeing', label: 'Sightseeing', icon: '🏞️' },
    { value: 'fishing', label: 'Fishing', icon: '🎣' },
    { value: 'photography', label: 'Photography Tour', icon: '📸' },
  ];

  const accommodationTypes = [
    { value: 'standard_hotel', label: 'Standard Hotel' },
    { value: 'deluxe_hotel', label: 'Deluxe Hotel' },
    { value: 'luxury_resort', label: 'Luxury Resort' },
    { value: 'camping', label: 'Camping' },
    { value: 'budget_hotel', label: 'Budget Hotel' },
  ];

  const carTypes = [
    { value: 'jeep', label: 'Jeep' },
    { value: 'sedan', label: 'Sedan' },
    { value: 'suv', label: 'SUV' },
    { value: 'minibus', label: 'Minibus' },
    { value: 'coaster', label: 'Coaster' },
    { value: 'luxury_suv', label: 'Luxury SUV' },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateChange = (field, date) => {
    setFormData((prev) => {
      const newDuration = {
        ...prev.duration,
        [field]: date,
      };

      if (newDuration.startDate && newDuration.endDate) {
        const diffTime = Math.abs(newDuration.endDate - newDuration.startDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        newDuration.totalDays = diffDays;
      }

      return {
        ...prev,
        duration: newDuration,
      };
    });
  };

  const handleActivityToggle = (activity) => {
    setFormData((prev) => {
      const activities = prev.activities.includes(activity)
        ? prev.activities.filter(a => a !== activity)
        : [...prev.activities, activity];
      return { ...prev, activities };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Destination */}
      <div className="form-section">
        <h4 className="form-section-title flex items-center gap-2">
          <FiMapPin className="w-4 h-4" /> Destination
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="input-label">Select Destination *</label>
            <select
              name="destination"
              value={formData.destination}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Choose destination</option>
              {destinations.map((dest) => (
                <option key={dest.value} value={dest.value}>
                  {dest.label}
                </option>
              ))}
            </select>
          </div>
          {formData.destination === 'other' && (
            <div>
              <label className="input-label">Custom Location</label>
              <input
                type="text"
                name="customLocation"
                value={formData.customLocation}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter location name"
                required={formData.destination === 'other'}
              />
            </div>
          )}
        </div>
      </div>

      {/* Activities */}
      <div className="form-section">
        <h4 className="form-section-title flex items-center gap-2">
          <FiActivity className="w-4 h-4" /> Activities
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {activitiesList.map((activity) => (
            <button
              key={activity.value}
              type="button"
              onClick={() => handleActivityToggle(activity.value)}
              className={`p-3 rounded-lg border-2 transition-all ${
                formData.activities.includes(activity.value)
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-gray-200 hover:border-primary-200 hover:bg-gray-50'
              }`}
            >
              <span className="text-2xl mb-1 block">{activity.icon}</span>
              <span className="text-sm font-medium">{activity.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Accommodation & Transport */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Accommodation */}
        <div className="form-section">
          <h4 className="form-section-title">Accommodation</h4>
          <div className="space-y-3">
            {accommodationTypes.map((acc) => (
              <label
                key={acc.value}
                className={`block p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  formData.accommodation === acc.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-primary-200'
                }`}
              >
                <input
                  type="radio"
                  name="accommodation"
                  value={acc.value}
                  checked={formData.accommodation === acc.value}
                  onChange={handleChange}
                  className="hidden"
                />
                <span className="font-medium">{acc.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Transport */}
        <div className="form-section">
          <h4 className="form-section-title">Transport</h4>
          <div className="space-y-3">
            <label
              className={`block p-3 rounded-lg border-2 cursor-pointer transition-all ${
                formData.transport === 'without_car'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-200'
              }`}
            >
              <input
                type="radio"
                name="transport"
                value="without_car"
                checked={formData.transport === 'without_car'}
                onChange={handleChange}
                className="hidden"
              />
              <span className="font-medium">Without Car</span>
            </label>

            <label
              className={`block p-3 rounded-lg border-2 cursor-pointer transition-all ${
                formData.transport === 'with_car'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-200'
              }`}
            >
              <input
                type="radio"
                name="transport"
                value="with_car"
                checked={formData.transport === 'with_car'}
                onChange={handleChange}
                className="hidden"
              />
              <span className="font-medium">With Car</span>
            </label>

            {formData.transport === 'with_car' && (
              <div className="mt-3 pl-4">
                <label className="input-label">Select Car Type</label>
                <select
                  name="carType"
                  value={formData.carType}
                  onChange={handleChange}
                  className="input-field"
                  required={formData.transport === 'with_car'}
                >
                  <option value="">Choose car type</option>
                  {carTypes.map((car) => (
                    <option key={car.value} value={car.value}>
                      {car.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Duration & People */}
      <div className="form-section">
        <h4 className="form-section-title flex items-center gap-2">
          <FiCalendar className="w-4 h-4" /> Duration & Participants
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="input-label">Start Date</label>
            <DatePicker
              selected={formData.duration.startDate}
              onChange={(date) => handleDateChange('startDate', date)}
              selectsStart
              startDate={formData.duration.startDate}
              endDate={formData.duration.endDate}
              minDate={new Date()}
              className="input-field"
              placeholderText="Select start date"
              dateFormat="yyyy-MM-dd"
            />
          </div>
          <div>
            <label className="input-label">End Date</label>
            <DatePicker
              selected={formData.duration.endDate}
              onChange={(date) => handleDateChange('endDate', date)}
              selectsEnd
              startDate={formData.duration.startDate}
              endDate={formData.duration.endDate}
              minDate={formData.duration.startDate}
              className="input-field"
              placeholderText="Select end date"
              dateFormat="yyyy-MM-dd"
            />
          </div>
          <div>
            <label className="input-label flex items-center gap-2">
              <FiUsers className="w-4 h-4" /> Number of People
            </label>
            <input
              type="number"
              name="numberOfPeople"
              value={formData.numberOfPeople}
              onChange={handleChange}
              className="input-field"
              min="1"
              max="50"
              required
            />
          </div>
        </div>
        {formData.duration.startDate && formData.duration.endDate && (
          <p className="text-sm text-gray-600 mt-2">
            Total Duration: {formData.duration.totalDays} days
          </p>
        )}
      </div>

      {/* Special Requests */}
      <div className="form-section">
        <h4 className="form-section-title">Special Requests</h4>
        <textarea
          name="specialRequests"
          value={formData.specialRequests}
          onChange={handleChange}
          rows={3}
          className="input-field"
          placeholder="Any special requirements? (e.g., dietary restrictions, accessibility needs, specific accommodations...)"
        />
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          <FiSave className="w-4 h-4 mr-2" />
          {loading ? 'Submitting...' : initialData._id ? 'Update Request' : 'Submit Custom Package'}
        </button>
      </div>
    </form>
  );
};

export default CustomPackageForm;