import React, { useState, useEffect } from 'react';
import {
  FiSave,
  FiRefreshCw,
  FiDollarSign,
  FiClock,
  FiMail,
  FiGlobe,
  FiShield,
  FiBell,
  FiLock,
  FiEye,
  FiEyeOff,
  FiToggleLeft,
  FiToggleRight,
  FiPlus,
  FiX,
  FiEdit,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    general: {},
    payment: {},
    booking: {},
    email: {},
    seo: {},
    security: {},
  });
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [resetKey, setResetKey] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const [general, payment, booking, email, seo] = await Promise.all([
        api.get('/admin/settings/general'),
        api.get('/admin/settings/payment'),
        api.get('/admin/settings/booking'),
        api.get('/admin/settings/email'),
        api.get('/admin/settings/seo'),
      ]);

      setSettings({
        general: general.data.data || {},
        payment: payment.data.data || {},
        booking: booking.data.data || {},
        email: email.data.data || {},
        seo: seo.data.data || {},
        security: {
          twoFactorAuth: { value: false, label: 'Two-Factor Authentication' },
          sessionTimeout: { value: 30, label: 'Session Timeout (minutes)' },
          maxLoginAttempts: { value: 5, label: 'Max Login Attempts' },
          passwordExpiry: { value: 90, label: 'Password Expiry (days)' },
        },
      });
    } catch (error) {
      toast.error('Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (category, key, value) => {
    setSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: {
          ...prev[category][key],
          value,
        },
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Prepare settings for bulk update
      const bulkSettings = [];
      
      Object.entries(settings).forEach(([category, categorySettings]) => {
        Object.entries(categorySettings).forEach(([key, setting]) => {
          bulkSettings.push({
            key: `${category}.${key}`,
            value: setting.value,
          });
        });
      });

      await api.post('/admin/settings/bulk-update', { settings: bulkSettings });
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (key) => {
    try {
      await api.post(`/admin/settings/${key}/reset`);
      toast.success('Setting reset to default');
      fetchSettings();
    } catch (error) {
      toast.error('Failed to reset setting');
    }
    setShowResetDialog(false);
  };

  const handleInitializeDefaults = async () => {
    if (!window.confirm('This will initialize all default settings. Continue?')) return;
    
    try {
      await api.post('/admin/settings/init');
      toast.success('Default settings initialized');
      fetchSettings();
    } catch (error) {
      toast.error('Failed to initialize settings');
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: FiGlobe },
    { id: 'payment', label: 'Payment', icon: FiDollarSign },
    { id: 'booking', label: 'Booking', icon: FiClock },
    { id: 'email', label: 'Email', icon: FiMail },
    { id: 'seo', label: 'SEO', icon: FiEye },
    { id: 'security', label: 'Security', icon: FiShield },
  ];

  const renderSettingInput = (category, key, setting) => {
    const type = setting.type || typeof setting.value;

    switch (type) {
      case 'boolean':
        return (
          <button
            type="button"
            onClick={() => handleSettingChange(category, key, !setting.value)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              setting.value ? 'bg-primary-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                setting.value ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        );

      case 'number':
        return (
          <input
            type="number"
            value={setting.value}
            onChange={(e) => handleSettingChange(category, key, parseFloat(e.target.value))}
            className="input-field w-32"
            min="0"
            step={key.includes('tax') ? '0.1' : '1'}
          />
        );

      case 'array':
        return (
          <ArrayInput
            value={setting.value}
            onChange={(newValue) => handleSettingChange(category, key, newValue)}
            options={setting.options}
          />
        );

      case 'object':
        return (
          <ObjectInput
            value={setting.value}
            onChange={(newValue) => handleSettingChange(category, key, newValue)}
          />
        );

      default:
        return (
          <input
            type={key.includes('password') || key.includes('secret') ? 'password' : 'text'}
            value={setting.value}
            onChange={(e) => handleSettingChange(category, key, e.target.value)}
            className="input-field flex-1"
            placeholder={setting.label}
          />
        );
    }
  };

  const renderSettingsSection = (category, title) => {
    const categorySettings = settings[category];
    if (!categorySettings) return null;

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <div className="space-y-4">
          {Object.entries(categorySettings).map(([key, setting]) => (
            <div key={key} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <label className="font-medium text-gray-700">{setting.label}</label>
                {setting.description && (
                  <p className="text-sm text-gray-500 mt-1">{setting.description}</p>
                )}
              </div>
              <div className="flex items-center gap-3 ml-4">
                {renderSettingInput(category, key, setting)}
                <button
                  onClick={() => {
                    setResetKey(`${category}.${key}`);
                    setShowResetDialog(true);
                  }}
                  className="p-1 text-gray-400 hover:text-gray-600"
                  title="Reset to default"
                >
                  <FiRefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-1">Configure system settings and preferences</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleInitializeDefaults}
            className="btn-secondary"
          >
            <FiRefreshCw className="w-4 h-4 mr-2" />
            Initialize Defaults
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary"
          >
            <FiSave className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-2 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Settings Content */}
      <div className="card">
        {activeTab === 'general' && (
          <div className="space-y-8">
            {renderSettingsSection('general', 'General Settings')}
          </div>
        )}

        {activeTab === 'payment' && (
          <div className="space-y-8">
            {renderSettingsSection('payment', 'Payment Settings')}
            
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Payment Gateways</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">Stripe</h4>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                  <p className="text-sm text-gray-500">Accept payments via Stripe</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">PayPal</h4>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                  <p className="text-sm text-gray-500">Accept payments via PayPal</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'booking' && (
          <div className="space-y-8">
            {renderSettingsSection('booking', 'Booking Settings')}
            
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Booking Rules</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <label className="font-medium">Allow same-day bookings</label>
                    <p className="text-sm text-gray-500">Let customers book on the same day</p>
                  </div>
                  <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary-600">
                    <span className="inline-block h-4 w-4 transform translate-x-6 rounded-full bg-white" />
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <label className="font-medium">Require payment confirmation</label>
                    <p className="text-sm text-gray-500">Bookings require payment to be confirmed</p>
                  </div>
                  <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200">
                    <span className="inline-block h-4 w-4 transform translate-x-1 rounded-full bg-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'email' && (
          <div className="space-y-8">
            {renderSettingsSection('email', 'Email Configuration')}
            
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Email Templates</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">Welcome Email</h4>
                  <p className="text-sm text-gray-500 mb-3">Sent to new users after registration</p>
                  <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                    Edit Template
                  </button>
                </div>
                
                <div className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">Booking Confirmation</h4>
                  <p className="text-sm text-gray-500 mb-3">Sent when booking is confirmed</p>
                  <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                    Edit Template
                  </button>
                </div>
                
                <div className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">Payment Receipt</h4>
                  <p className="text-sm text-gray-500 mb-3">Sent after successful payment</p>
                  <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                    Edit Template
                  </button>
                </div>
                
                <div className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                  <h4 className="font-medium mb-2">Password Reset</h4>
                  <p className="text-sm text-gray-500 mb-3">Sent for password reset requests</p>
                  <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                    Edit Template
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Test Email</h3>
              <div className="flex gap-3">
                <input
                  type="email"
                  placeholder="Enter email address to send test"
                  className="input-field flex-1"
                />
                <button className="btn-secondary">
                  <FiMail className="w-4 h-4 mr-2" />
                  Send Test
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'seo' && (
          <div className="space-y-8">
            {renderSettingsSection('seo', 'SEO Settings')}
            
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Sitemap</h3>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Generate Sitemap</p>
                  <p className="text-sm text-gray-500">Last generated: 2024-03-20 10:30 AM</p>
                </div>
                <button className="btn-secondary">
                  <FiRefreshCw className="w-4 h-4 mr-2" />
                  Generate Now
                </button>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Robots.txt</h3>
              <textarea
                rows={6}
                className="input-field font-mono text-sm"
                defaultValue="User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/"
              />
              <button className="mt-3 btn-primary">Save robots.txt</button>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Security Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <label className="font-medium">Two-Factor Authentication</label>
                    <p className="text-sm text-gray-500">Require 2FA for admin accounts</p>
                  </div>
                  <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200">
                    <span className="inline-block h-4 w-4 transform translate-x-1 rounded-full bg-white" />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <label className="font-medium">Session Timeout (minutes)</label>
                    <p className="text-sm text-gray-500">Auto logout after inactivity</p>
                  </div>
                  <input
                    type="number"
                    defaultValue={30}
                    className="input-field w-20"
                    min="5"
                    max="480"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <label className="font-medium">Max Login Attempts</label>
                    <p className="text-sm text-gray-500">Before account lockout</p>
                  </div>
                  <input
                    type="number"
                    defaultValue={5}
                    className="input-field w-16"
                    min="3"
                    max="10"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <label className="font-medium">Password Expiry (days)</label>
                    <p className="text-sm text-gray-500">Force password change after</p>
                  </div>
                  <input
                    type="number"
                    defaultValue={90}
                    className="input-field w-20"
                    min="30"
                    max="365"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">API Security</h3>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <label className="font-medium">API Keys</label>
                    <button className="btn-primary text-sm py-1">
                      <FiPlus className="w-3 h-3 mr-1" />
                      Generate New Key
                    </button>
                  </div>
                  <div className="space-y-2 mt-3">
                    <div className="flex items-center justify-between p-2 bg-white rounded border">
                      <code className="text-sm">live_sk_xxxxxxxxxxxxxxxxxxxxxxxx</code>
                      <div className="flex gap-2">
                        <button className="text-gray-400 hover:text-gray-600">
                          <FiEye className="w-4 h-4" />
                        </button>
                        <button className="text-gray-400 hover:text-red-600">
                          <FiX className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-white rounded border">
                      <code className="text-sm">test_sk_xxxxxxxxxxxxxxxxxxxxxxxx</code>
                      <div className="flex gap-2">
                        <button className="text-gray-400 hover:text-gray-600">
                          <FiEye className="w-4 h-4" />
                        </button>
                        <button className="text-gray-400 hover:text-red-600">
                          <FiX className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <label className="font-medium block mb-2">IP Whitelist</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="Enter IP address"
                      className="input-field flex-1"
                    />
                    <button className="btn-secondary">Add</button>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between p-2 bg-white rounded border">
                      <span>192.168.1.100</span>
                      <button className="text-red-500 hover:text-red-700">
                        <FiX className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-white rounded border">
                      <span>10.0.0.50</span>
                      <button className="text-red-500 hover:text-red-700">
                        <FiX className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Audit Log</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">2024-03-20 10:30:45</span>
                    <span>Admin user logged in</span>
                    <span className="text-gray-500">IP: 192.168.1.100</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">2024-03-20 09:15:22</span>
                    <span>Settings updated</span>
                    <span className="text-gray-500">IP: 192.168.1.100</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">2024-03-19 18:20:10</span>
                    <span>New user registered</span>
                    <span className="text-gray-500">IP: 10.0.0.50</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reset Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showResetDialog}
        onClose={() => setShowResetDialog(false)}
        onConfirm={() => handleReset(resetKey)}
        title="Reset Setting"
        message="Are you sure you want to reset this setting to its default value?"
        confirmText="Reset"
        cancelText="Cancel"
        type="warning"
      />
    </div>
  );
};

// Array Input Component
const ArrayInput = ({ value = [], onChange, options = [] }) => {
  const [newItem, setNewItem] = useState('');

  const handleAdd = () => {
    if (newItem.trim() && !value.includes(newItem.trim())) {
      onChange([...value, newItem.trim()]);
      setNewItem('');
    }
  };

  const handleRemove = (index) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {options.length > 0 ? (
          <select
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            className="input-field flex-1"
          >
            <option value="">Select option</option>
            {options.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            className="input-field flex-1"
            placeholder="Add item..."
            onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
          />
        )}
        <button
          type="button"
          onClick={handleAdd}
          className="btn-primary"
        >
          <FiPlus className="w-4 h-4" />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {value.map((item, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
          >
            {item}
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="hover:text-blue-900"
            >
              <FiX className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

// Object Input Component
const ObjectInput = ({ value = {}, onChange }) => {
  const [entries, setEntries] = useState(Object.entries(value));

  const handleAdd = () => {
    setEntries([...entries, ['', '']]);
  };

  const handleChange = (index, field, newValue) => {
    const newEntries = [...entries];
    newEntries[index][field === 'key' ? 0 : 1] = newValue;
    setEntries(newEntries);
    onChange(Object.fromEntries(newEntries.filter(([k]) => k.trim())));
  };

  const handleRemove = (index) => {
    const newEntries = entries.filter((_, i) => i !== index);
    setEntries(newEntries);
    onChange(Object.fromEntries(newEntries.filter(([k]) => k.trim())));
  };

  return (
    <div className="space-y-2">
      {entries.map(([key, val], index) => (
        <div key={index} className="flex gap-2">
          <input
            type="text"
            value={key}
            onChange={(e) => handleChange(index, 'key', e.target.value)}
            className="input-field w-32 text-sm"
            placeholder="Key"
          />
          <input
            type="text"
            value={val}
            onChange={(e) => handleChange(index, 'value', e.target.value)}
            className="input-field flex-1 text-sm"
            placeholder="Value"
          />
          <button
            type="button"
            onClick={() => handleRemove(index)}
            className="p-2 text-red-500 hover:text-red-700"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={handleAdd}
        className="btn-secondary text-sm w-full"
      >
        <FiPlus className="w-4 h-4 mr-2" />
        Add Field
      </button>
    </div>
  );
};

export default Settings;