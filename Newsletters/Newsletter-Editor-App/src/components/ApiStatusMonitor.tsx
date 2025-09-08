import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  RefreshCw, 
  Wifi,
  WifiOff,
  Activity,
  Clock
} from 'lucide-react';

interface ApiStatus {
  name: string;
  endpoint: string;
  status: 'online' | 'offline' | 'checking' | 'warning';
  responseTime?: number;
  error?: string;
  lastChecked?: Date;
}

interface ApiStatusMonitorProps {
  className?: string;
  showDetails?: boolean;
}

export function ApiStatusMonitor({ className = '', showDetails = false }: ApiStatusMonitorProps) {
  const [apiStatuses, setApiStatuses] = useState<ApiStatus[]>([
    { name: 'Backend API', endpoint: '/health', status: 'checking' },
    { name: 'Perplexity AI', endpoint: '/perplexity', status: 'checking' },
    { name: 'DeepAI Image', endpoint: '/deepai', status: 'checking' }
  ]);

  const [isChecking, setIsChecking] = useState(false);
  const [lastFullCheck, setLastFullCheck] = useState<Date | null>(null);

  const checkApiStatus = async (api: ApiStatus): Promise<ApiStatus> => {
    const startTime = Date.now();
    
    try {
      // Compute API base: env override -> localhost -> relative
      const API_BASE = (import.meta as any)?.env?.VITE_API_BASE
        || (typeof window !== 'undefined' && window.location.hostname === 'localhost'
          ? 'http://localhost:5000/api'
          : '/api');

      // Use the test-apis endpoint for comprehensive status
      const response = await fetch(`${API_BASE}/test-apis`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      const responseTime = Date.now() - startTime;

      if (response.ok) {
        const data = await response.json();
        
        // Map API names to response data
        let apiData;
        if (api.name === 'Backend API') {
          apiData = data.backend;
        } else if (api.name === 'Perplexity AI') {
          apiData = data.perplexity;
        } else if (api.name === 'DeepAI Image') {
          apiData = data.deepai;
        }

        return {
          ...api,
          status: apiData?.status || 'unknown',
          responseTime,
          error: apiData?.error || undefined,
          lastChecked: new Date()
        };
      } else {
        const errorText = await response.text().catch(() => 'Unknown error');
        return {
          ...api,
          status: 'offline',
          responseTime,
          error: `Backend unavailable: HTTP ${response.status}`,
          lastChecked: new Date()
        };
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        ...api,
        status: 'offline',
        responseTime,
        error: error instanceof Error ? error.message : 'Connection failed',
        lastChecked: new Date()
      };
    }
  };

  const checkAllApis = async () => {
    setIsChecking(true);
    
    const updatedStatuses = await Promise.all(
      apiStatuses.map(api => checkApiStatus({ ...api, status: 'checking' }))
    );
    
    setApiStatuses(updatedStatuses);
    setLastFullCheck(new Date());
    setIsChecking(false);
  };

  useEffect(() => {
    // Initial check
    checkAllApis();
    
    // Set up periodic checks every 30 seconds
    const interval = setInterval(checkAllApis, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const getOverallStatus = () => {
    if (apiStatuses.some(api => api.status === 'checking')) return 'checking';
    if (apiStatuses.some(api => api.status === 'offline')) return 'offline';
    if (apiStatuses.some(api => api.status === 'warning')) return 'warning';
    return 'online';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'offline':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'checking':
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'offline':
        return 'bg-red-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'checking':
        return 'bg-blue-500';
      default:
        return 'bg-gray-400';
    }
  };

  const overallStatus = getOverallStatus();

  if (!showDetails) {
    // Compact mode - just show overall status indicator
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className={`w-3 h-3 rounded-full ${getStatusColor(overallStatus)} ${
          overallStatus === 'checking' ? 'animate-pulse' : ''
        }`} />
        <span className="text-sm font-medium text-gray-600">
          {overallStatus === 'online' && 'All APIs Online'}
          {overallStatus === 'offline' && 'APIs Offline'}
          {overallStatus === 'warning' && 'API Issues'}
          {overallStatus === 'checking' && 'Checking...'}
        </span>
      </div>
    );
  }

  return (
    <Card className={`p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {overallStatus === 'online' ? (
              <Wifi className="w-5 h-5 text-green-500" />
            ) : (
              <WifiOff className="w-5 h-5 text-red-500" />
            )}
            <h3 className="font-semibold text-gray-900">API Status Monitor</h3>
          </div>
          <Badge 
            className={`${
              overallStatus === 'online' ? 'bg-green-100 text-green-800' :
              overallStatus === 'warning' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}
          >
            {overallStatus === 'online' && 'All Systems Operational'}
            {overallStatus === 'warning' && 'Partial Outage'}
            {overallStatus === 'offline' && 'Service Disruption'}
            {overallStatus === 'checking' && 'Checking Status...'}
          </Badge>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={checkAllApis}
          disabled={isChecking}
          className="border-primary text-primary hover:bg-primary hover:text-white"
        >
          {isChecking ? (
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Activity className="w-4 h-4 mr-2" />
          )}
          Refresh
        </Button>
      </div>

      <div className="space-y-4">
        {apiStatuses.map((api, index) => (
          <motion.div
            key={api.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
          >
            <div className="flex items-center gap-3">
              {getStatusIcon(api.status)}
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900">{api.name}</span>
                  {api.responseTime && (
                    <span className="text-xs text-gray-500">
                      ({api.responseTime}ms)
                    </span>
                  )}
                </div>
                {api.error && (
                  <p className="text-xs text-red-600 mt-1 max-w-md truncate">
                    Error: {api.error}
                  </p>
                )}
                {api.lastChecked && !api.error && (
                  <p className="text-xs text-gray-500 mt-1">
                    Last checked: {api.lastChecked.toLocaleTimeString()}
                  </p>
                )}
              </div>
            </div>
            
            <Badge 
              variant="outline" 
              className={`
                ${api.status === 'online' ? 'border-green-500 text-green-700' : ''}
                ${api.status === 'offline' ? 'border-red-500 text-red-700' : ''}
                ${api.status === 'warning' ? 'border-yellow-500 text-yellow-700' : ''}
                ${api.status === 'checking' ? 'border-blue-500 text-blue-700' : ''}
              `}
            >
              {api.status.charAt(0).toUpperCase() + api.status.slice(1)}
            </Badge>
          </motion.div>
        ))}
      </div>

      {lastFullCheck && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            Last system check: {lastFullCheck.toLocaleString()}
          </p>
        </div>
      )}
    </Card>
  );
}
