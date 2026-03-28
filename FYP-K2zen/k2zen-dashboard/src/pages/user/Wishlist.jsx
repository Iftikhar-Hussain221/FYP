import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiHeart,
  FiPackage,
  FiHome as FiHotel,
  FiTruck,
  FiStar,
  FiTrash2,
  FiShoppingBag,
  FiCalendar,
  FiDollarSign,
} from 'react-icons/fi';
import api from '../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import { formatCurrency } from '../../utils/formatters';

const Wishlist = () => {
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState({
    packages: [],
    hotels: [],
    cars: [],
  });

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const response = await api.get('/user/profile/wishlist');
      setWishlist(response.data.data || {
        packages: [],
        hotels: [],
        cars: [],
      });
    } catch (error) {
      toast.error('Failed to fetch wishlist');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (type, itemId) => {
    try {
      await api.delete(`/user/profile/wishlist/${type}/${itemId}`);
      toast.success('Removed from wishlist');
      fetchWishlist();
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const getItemIcon = (type) => {
    switch (type) {
      case 'package':
        return <FiPackage className="w-8 h-8 text-blue-600" />;
      case 'hotel':
        return <FiHotel className="w-8 h-8 text-green-600" />;
      case 'car':
        return <FiTruck className="w-8 h-8 text-purple-600" />;
      default:
        return null;
    }
  };

  const getItemLink = (type, id) => {
    switch (type) {
      case 'package':
        return `/packages/${id}`;
      case 'hotel':
        return `/hotels/${id}`;
      case 'car':
        return `/cars/${id}`;
      default:
        return '#';
    }
  };

  const getItemPrice = (item, type) => {
    switch (type) {
      case 'package':
        return formatCurrency(item.discountPrice || item.price);
      case 'hotel': {
        const prices = item.rooms?.map(r => r.pricePerNight) || [];
        const minPrice = Math.min(...prices);
        return `${formatCurrency(minPrice)}+`;
      }
      case 'car':
        return formatCurrency(item.pricePerDay);
      default:
        return 'N/A';
    }
  };

  const getItemSubtitle = (item, type) => {
    switch (type) {
      case 'package':
        return `${item.duration} days`;
      case 'hotel':
        return `${item.location?.city}`;
      case 'car':
        return `${item.category} • ${item.transmission}`;
      default:
        return '';
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  const totalItems = (wishlist?.packages?.length || 0) + (wishlist?.hotels?.length || 0) + (wishlist?.cars?.length || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
          <p className="text-gray-600 mt-1">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} saved
          </p>
        </div>
        {totalItems > 0 && (
          <Link
            to="/bookings/new"
            className="btn-primary"
          >
            <FiShoppingBag className="w-4 h-4 mr-2" />
            Book All
          </Link>
        )}
      </div>

      {totalItems === 0 ? (
        <div className="card text-center py-12">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-gray-100 rounded-full">
              <FiHeart className="w-12 h-12 text-gray-400" />
            </div>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Your wishlist is empty</h3>
          <p className="text-gray-600 mb-6">Start adding items you love to your wishlist</p>
          <Link to="/packages" className="btn-primary">
            Browse Packages
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Packages */}
          {wishlist.packages.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FiPackage className="text-blue-600" />
                Tour Packages
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {wishlist.packages.map((item) => (
                  <div key={item._id} className="card hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <Link to={getItemLink('package', item._id)} className="flex-1">
                        <h3 className="font-semibold text-lg hover:text-primary-600">
                          {item.title}
                        </h3>
                      </Link>
                      <button
                        onClick={() => handleRemove('package', item._id)}
                        className="p-1 text-gray-400 hover:text-red-500"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex items-center gap-1">
                        <FiStar className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm">{item.rating || 0}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FiCalendar className="w-4 h-4 text-gray-400" />
                        <span className="text-sm">{item.duration} days</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-bold text-primary-600">
                        {getItemPrice(item, 'package')}
                      </p>
                      <Link
                        to={`/book/package/${item._id}`}
                        className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                      >
                        Book Now →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hotels */}
          {wishlist.hotels.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FiHotel className="text-green-600" />
                Hotels
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {wishlist.hotels.map((item) => (
                  <div key={item._id} className="card hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <Link to={getItemLink('hotel', item._id)} className="flex-1">
                        <h3 className="font-semibold text-lg hover:text-primary-600">
                          {item.name}
                        </h3>
                      </Link>
                      <button
                        onClick={() => handleRemove('hotel', item._id)}
                        className="p-1 text-gray-400 hover:text-red-500"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{item.location?.city}</p>
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <FiStar
                          key={i}
                          className={`w-4 h-4 ${i < item.starRating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-bold text-primary-600">
                        {getItemPrice(item, 'hotel')}
                      </p>
                      <Link
                        to={`/book/hotel/${item._id}`}
                        className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                      >
                        Book Now →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cars */}
          {wishlist.cars.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FiTruck className="text-purple-600" />
                Cars
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {wishlist.cars.map((item) => (
                  <div key={item._id} className="card hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <Link to={getItemLink('car', item._id)} className="flex-1">
                        <h3 className="font-semibold text-lg hover:text-primary-600">
                          {item.make} {item.model} ({item.year})
                        </h3>
                      </Link>
                      <button
                        onClick={() => handleRemove('car', item._id)}
                        className="p-1 text-gray-400 hover:text-red-500"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {item.category} • {item.transmission}
                    </p>
                    <div className="flex items-center gap-4 mb-3">
                      <span className="text-sm">{item.capacity?.seats} seats</span>
                      <span className="text-sm">{item.fuelType}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-bold text-primary-600">
                        {getItemPrice(item, 'car')}/day
                      </p>
                      <Link
                        to={`/book/car/${item._id}`}
                        className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                      >
                        Book Now →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Wishlist;