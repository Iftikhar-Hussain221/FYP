import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowLeft,
  FiSave,
  FiServer,
  FiDatabase,
  FiCloud,
  FiClock,
  FiAlertCircle,
  FiActivity,
  FiCpu,
  FiHardDrive,
  FiWifi,
  FiShield,
} from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import Loader from '../../../components/common/Loader';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const SystemSettings = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [systemInfo, setSystemInfo] = useState({
    version: '1.0.0',
    environment: 'production',
    serverTime: new Date().toISOString(),
    uptime: '15 days 7 hours',
    memory: {
      total: 8192,
      used: 4256,
      free: 3936,
      usagePercentage: 52,
    },
    cpu: {
      cores: 4,
      usage: 35,
      load: [2.5, 3.1, 2.8],
    },
    database: {
      status: 'connected',
      connections: 12,
      size: 256,
      queriesPerSecond: 45,
    },
    cache: {
      status: 'connected',
      hits: 15234,
      misses: 1234,
      hitRate: 92.5,
    },
  });

  const [performanceData, setPerformanceData] = useState([
    { time: '00:00', cpu: 25, memory: 40, requests: 120 },
    { time: '01:00', cpu: 22, memory: 38, requests: 95 },
    { time: '02:00', cpu: 20, memory: 35, requests: 80 },
    { time: '03:00', cpu: 18, memory: 33, requests: 65 },
    { time: '04:00', cpu: 15, memory: 30, requests: 50 },
    { time: '05:00', cpu: 17, memory: 32, requests: 70 },
    { time: '06:00', cpu: 25, memory: 38, requests: 110 },
    { time: '07:00', cpu: 35, memory: 45, requests: 180 },
    { time: '08:00', cpu: 45, memory: 55, requests: 250 },
    { time: '09:00', cpu: 55, memory: 65, requests: 320 },
    { time: '10:00', cpu: 60, memory: 70, requests: 380 },
    { time: '11:00', cpu: 58, memory: 68, requests: 350 },
  ]);

  useEffect(() => {
    fetchSystemInfo();
  }, []);

  const fetchSystemInfo = async () => {
    try {
      // In a real app, fetch from API
      // const response = await api.get('/admin/system/info');
      // setSystemInfo(response.data);
      
      // Simulate API call
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    } catch (error) {
      toast.error('Failed to fetch system information');
      setLoading(false);
    }
  };

  const handleMaintenanceMode = () => {
    if (window.confirm('Enable maintenance mode? Users will not be able to access the site.')) {
      toast.success('Maintenance mode enabled');
    }
  };

  const handleClearCache = () => {
    if (window.confirm('Clear all system cache?')) {
      toast.success('Cache cleared successfully');
    }
  };

  const handleRestartService = () => {
    if (window.confirm('Restart application services? This may cause brief downtime.')) {
      toast.success('Services restarted');
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  const StatCard = ({ icon: Icon, title, value, subvalue, color = 'blue' }) => {
    const colors = {
      blue: 'bg-blue-50 text-blue-600',
      green: 'bg-green-50 text-green-600',
      yellow: 'bg-yellow-50 text-yellow-600',
      red: 'bg-red-50 text-red-600',
      purple: 'bg-purple-50 text-purple-600',
    };

    return (
      <div className="stat-card">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-600">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {subvalue && <p className="text-xs text-gray-500 mt-1">{subvalue}</p>}
          </div>
          <div className={`p-3 rounded-lg ${colors[color]}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </div>
    );
  };

  const ProgressBar = ({ percentage, label, color = 'blue' }) => {
    const colors = {
      blue: 'bg-blue-600',
      green: 'bg-green-600',
      yellow: 'bg-yellow-600',
      red: 'bg-red-600',
    };

    return (
      <div>
        <div className="flex justify-between text-sm mb-1">
          <span>{label}</span>
          <span className="font-medium">{percentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`${colors[color]} h-2 rounded-full transition-all duration-300`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/settings')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <FiArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600 mt-1">Monitor and configure system parameters</p>
        </div>
      </div>

      {/* System Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          icon={FiServer}
          title="Environment"
          value={systemInfo.environment}
          subvalue={`Version ${systemInfo.version}`}
          color="blue"
        />
        <StatCard
          icon={FiClock}
          title="Uptime"
          value={systemInfo.uptime}
          subvalue="Last restart: 15 days ago"
          color="green"
        />
        <StatCard
          icon={FiActivity}
          title="Database"
          value={`${systemInfo.database.connections} connections`}
          subvalue={`${systemInfo.database.queriesPerSecond} queries/sec`}
          color="purple"
        />
        <StatCard
          icon={FiShield}
          title="Cache Hit Rate"
          value={`${systemInfo.cache.hitRate}%`}
          subvalue={`${systemInfo.cache.hits.toLocaleString()} hits`}
          color="yellow"
        />
      </div>

      {/* Performance Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Performance Metrics (Last 12 Hours)</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="time" stroke="#6B7280" fontSize={12} />
              <YAxis yAxisId="left" stroke="#6B7280" fontSize={12} />
              <YAxis yAxisId="right" orientation="right" stroke="#6B7280" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="cpu"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={false}
                name="CPU %"
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="memory"
                stroke="#10B981"
                strokeWidth={2}
                dot={false}
                name="Memory %"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="requests"
                stroke="#F59E0B"
                strokeWidth={2}
                dot={false}
                name="Requests"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Resource Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CPU & Memory */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Resource Usage</h3>
          <div className="space-y-6">
            <ProgressBar
              percentage={systemInfo.cpu.usage}
              label="CPU Usage"
              color={systemInfo.cpu.usage > 80 ? 'red' : systemInfo.cpu.usage > 60 ? 'yellow' : 'blue'}
            />
            <ProgressBar
              percentage={systemInfo.memory.usagePercentage}
              label="Memory Usage"
              color={systemInfo.memory.usagePercentage > 80 ? 'red' : systemInfo.memory.usagePercentage > 60 ? 'yellow' : 'green'}
            />
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Total Memory</p>
                <p className="text-lg font-bold">{systemInfo.memory.total} MB</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Free Memory</p>
                <p className="text-lg font-bold text-green-600">{systemInfo.memory.free} MB</p>
              </div>
            </div>
          </div>
        </div>

        {/* Database Stats */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Database Statistics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <FiDatabase className="text-primary-600" />
                <span className="text-sm">Connection Status</span>
              </div>
              <span className="badge badge-success">Connected</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500">Active Connections</p>
                <p className="text-xl font-bold">{systemInfo.database.connections}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500">Database Size</p>
                <p className="text-xl font-bold">{systemInfo.database.size} MB</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500">Queries/sec</p>
                <p className="text-xl font-bold">{systemInfo.database.queriesPerSecond}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500">Cache Hit Rate</p>
                <p className="text-xl font-bold text-green-600">{systemInfo.cache.hitRate}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">System Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={handleMaintenanceMode}
            className="p-4 border rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            <FiAlertCircle className="w-6 h-6 text-yellow-500 mb-2" />
            <h4 className="font-medium">Maintenance Mode</h4>
            <p className="text-sm text-gray-500 mt-1">Enable maintenance mode for updates</p>
          </button>

          <button
            onClick={handleClearCache}
            className="p-4 border rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            <FiCpu className="w-6 h-6 text-blue-500 mb-2" />
            <h4 className="font-medium">Clear Cache</h4>
            <p className="text-sm text-gray-500 mt-1">Clear all system cache</p>
          </button>

          <button
            onClick={handleRestartService}
            className="p-4 border rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            <FiHardDrive className="w-6 h-6 text-purple-500 mb-2" />
            <h4 className="font-medium">Restart Services</h4>
            <p className="text-sm text-gray-500 mt-1">Restart application services</p>
          </button>
        </div>
      </div>

      {/* Logs */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">System Logs</h3>
          <button className="btn-secondary text-sm">
            <FiRefreshCw className="w-3 h-3 mr-2" />
            Refresh
          </button>
        </div>
        <div className="bg-gray-900 text-gray-100 rounded-lg p-4 font-mono text-sm overflow-x-auto">
          <p className="text-green-400">[2024-03-20 10:30:45] INFO: Application started successfully</p>
          <p className="text-blue-400">[2024-03-20 10:30:46] INFO: Database connected</p>
          <p className="text-yellow-400">[2024-03-20 09:15:22] WARN: High memory usage detected (75%)</p>
          <p className="text-green-400">[2024-03-20 08:00:00] INFO: Cache cleared automatically</p>
          <p className="text-red-400">[2024-03-19 23:45:12] ERROR: Failed to send email: timeout</p>
          <p className="text-green-400">[2024-03-19 22:30:00] INFO: Backup completed successfully</p>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button className="btn-primary">
          <FiSave className="w-4 h-4 mr-2" />
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default SystemSettings;