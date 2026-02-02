import { useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';

export default function CustomerWebsite() {
  const [websiteUrl, setWebsiteUrl] = useState('http://localhost:5173');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleOpenInNewTab = () => {
    window.open(websiteUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Customer Website</h1>
          <p className="text-gray-600 mt-1">Preview the customer-facing e-commerce website</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleRefresh}
            className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <RefreshCw className="w-5 h-5 mr-2" />
            Refresh
          </button>
          <button
            onClick={handleOpenInNewTab}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ExternalLink className="w-5 h-5 mr-2" />
            Open in New Tab
          </button>
        </div>
      </div>

      {/* URL Input */}
      <div className="bg-white rounded-lg shadow p-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Website URL
        </label>
        <div className="flex space-x-2">
          <input
            type="text"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="http://localhost:5173"
          />
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Make sure the customer website is running. Start it with: <code className="bg-gray-100 px-2 py-1 rounded">cd customer-website && npm run dev</code>
        </p>
      </div>

      {/* Website Preview */}
      <div className="bg-white rounded-lg shadow overflow-hidden" style={{ height: 'calc(100vh - 300px)' }}>
        <iframe
          key={refreshKey}
          src={websiteUrl}
          className="w-full h-full border-0"
          title="Customer Website Preview"
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-top-navigation"
        />
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">How to use:</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
          <li>Navigate to the customer-website directory</li>
          <li>Run <code className="bg-blue-100 px-1 rounded">npm install</code> (first time only)</li>
          <li>Run <code className="bg-blue-100 px-1 rounded">npm run dev</code> to start the website</li>
          <li>The website will be available at <code className="bg-blue-100 px-1 rounded">http://localhost:5173</code></li>
          <li>Use the preview above or click "Open in New Tab" for a better experience</li>
        </ol>
      </div>
    </div>
  );
}
