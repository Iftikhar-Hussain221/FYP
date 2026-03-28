import React, { useState, useEffect } from 'react';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiEye,
  FiDollarSign,
  FiUsers,
  FiHome,
  FiCheckCircle,
  FiXCircle,
  FiClock,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import StatusBadge from '../../../components/common/StatusBadge';
import { formatCurrency } from '../../../utils/formatters';

const Rooms = () => {
  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState([]);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    type: 'double',
    name: '',
    description: '',
    pricePerNight: '',
    capacity: 2,
    bedType: 'Double',
    amenities: [],
    totalRooms: '',
    availableRooms: '',
    isActive: true,
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await api.get('/partner/hotels/rooms');
      setRooms(response.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.pricePerNight || !formData.totalRooms) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      if (editingRoom) {
        await api.put(`/partner/hotels/rooms/${editingRoom._id}`, formData);
        toast.success('Room updated successfully');
      } else {
        await api.post('/partner/hotels/rooms', formData);
        toast.success('Room added successfully');
      }
      setShowAddModal(false);
      setEditingRoom(null);
      setFormData({
        type: 'double',
        name: '',
        description: '',
        pricePerNight: '',
        capacity: 2,
        bedType: 'Double',
        amenities: [],
        totalRooms: '',
        availableRooms: '',
        isActive: true,
      });
      fetchRooms();
    } catch (error) {
      toast.error(editingRoom ? 'Failed to update room' : 'Failed to add room');
    }
  };

  const handleEdit = (room) => {
    setEditingRoom(room);
    setFormData(room);
    setShowAddModal(true);
  };

  const handleToggleStatus = async (roomId, currentStatus) => {
    try {
      await api.patch(`/partner/hotels/rooms/${roomId}/toggle-status`);
      toast.success(`Room ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      fetchRooms();
    } catch (error) {
      toast.error('Failed to update room status');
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
          <h1 className="text-2xl font-bold text-gray-900">Room Management</h1>
          <p className="text-gray-600 mt-1">Manage your hotel rooms and availability</p>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => (
          <div key={room._id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-lg">{room.name}</h3>
                <p className="text-sm text-gray-500 capitalize">{room.type} Room</p>
              </div>
              <StatusBadge status={room.isActive ? 'active' : 'inactive'} />
            </div>

            <div className="space-y-3 mb-4">
              <p className="text-gray-600 text-sm line-clamp-2">{room.description}</p>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <FiDollarSign className="text-green-600" />
                  <span className="font-semibold">{formatCurrency(room.pricePerNight)}</span>
                  <span className="text-xs text-gray-500">/night</span>
                </div>
                <div className="flex items-center gap-1">
                  <FiUsers className="text-blue-600" />
                  <span>{room.capacity} pax</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Total:</span>
                  <span className="ml-1 font-medium">{room.totalRooms}</span>
                </div>
                <div>
                  <span className="text-gray-500">Available:</span>
                  <span className="ml-1 font-medium text-green-600">{room.availableRooms}</span>
                </div>
              </div>

              {room.amenities?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {room.amenities.slice(0, 3).map((amenity, i) => (
                    <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {amenity}
                    </span>
                  ))}
                  {room.amenities.length > 3 && (
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      +{room.amenities.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t">
              <button
                onClick={() => handleEdit(room)}
                className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                title="Edit"
              >
                <FiEdit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleToggleStatus(room._id, room.isActive)}
                className={`p-1 rounded ${room.isActive
                    ? 'text-orange-600 hover:bg-orange-50'
                    : 'text-green-600 hover:bg-green-50'
                  }`}
                title={room.isActive ? 'Deactivate' : 'Activate'}
              >
                {room.isActive ? <FiXCircle className="w-4 h-4" /> : <FiCheckCircle className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ))}

        {rooms.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            No rooms available. Please contact admin to add rooms for your hotel.
          </div>
        )}
      </div>

      {/* Edit Room Modal */}
      {editingRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">
                Edit Room
              </h3>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Room Type *</label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="single">Single</option>
                      <option value="double">Double</option>
                      <option value="twin">Twin</option>
                      <option value="suite">Suite</option>
                      <option value="deluxe">Deluxe</option>
                      <option value="dormitory">Dormitory</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Room Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="e.g., Deluxe Mountain View"
                    />
                  </div>
                </div>

                <div>
                  <label className="input-label">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="input-field"
                    placeholder="Describe the room..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Price per Night (PKR) *</label>
                    <input
                      type="number"
                      name="pricePerNight"
                      value={formData.pricePerNight}
                      onChange={handleInputChange}
                      className="input-field"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="input-label">Capacity</label>
                    <input
                      type="number"
                      name="capacity"
                      value={formData.capacity}
                      onChange={handleInputChange}
                      className="input-field"
                      min="1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Bed Type</label>
                    <input
                      type="text"
                      name="bedType"
                      value={formData.bedType}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="e.g., King, Twin"
                    />
                  </div>
                  <div>
                    <label className="input-label">Total Rooms *</label>
                    <input
                      type="number"
                      name="totalRooms"
                      value={formData.totalRooms}
                      onChange={handleInputChange}
                      className="input-field"
                      min="1"
                    />
                  </div>
                </div>

                <div>
                  <label className="input-label">Status</label>
                  <div className="flex items-center gap-4 mt-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="isActive"
                        checked={formData.isActive === true}
                        onChange={() => setFormData(prev => ({ ...prev, isActive: true }))}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span>Active</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="isActive"
                        checked={formData.isActive === false}
                        onChange={() => setFormData(prev => ({ ...prev, isActive: false }))}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span>Inactive</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => {
                    setEditingRoom(null);
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="btn-primary"
                >
                  Update Room
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Rooms;