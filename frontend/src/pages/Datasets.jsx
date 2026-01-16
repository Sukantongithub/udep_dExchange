import React, { useState } from "react";
import { Search, Download, Trash2, Eye } from "lucide-react";

export default function Datasets() {
  const [datasets] = useState([
    {
      id: 1,
      name: "Healthcare Statistics",
      owner: "Hospital A",
      size: "245 GB",
      records: "1.2M",
      created: "2024-01-10",
      privacy: "Anonymized",
    },
    {
      id: 2,
      name: "E-commerce Trends",
      owner: "RetailCo",
      size: "128 GB",
      records: "500K",
      created: "2024-01-08",
      privacy: "Aggregated",
    },
  ]);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Datasets</h1>

        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search datasets..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
            />
          </div>
          <button className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition-colors">
            Filter
          </button>
        </div>
      </div>

      <div className="grid gap-6">
        {datasets.map((ds) => (
          <div
            key={ds.id}
            className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{ds.name}</h3>
                <p className="text-sm text-gray-600">by {ds.owner}</p>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full font-semibold">
                {ds.privacy}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-6 text-sm">
              <div>
                <p className="text-gray-600">Size</p>
                <p className="font-semibold text-gray-900">{ds.size}</p>
              </div>
              <div>
                <p className="text-gray-600">Records</p>
                <p className="font-semibold text-gray-900">{ds.records}</p>
              </div>
              <div>
                <p className="text-gray-600">Created</p>
                <p className="font-semibold text-gray-900">{ds.created}</p>
              </div>
              <div>
                <p className="text-gray-600">Status</p>
                <p className="font-semibold text-green-600">Active</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex items-center space-x-2 px-4 py-2 text-primary border border-primary rounded-lg hover:bg-blue-50 transition-colors">
                <Eye size={18} />
                <span>Preview</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Download size={18} />
                <span>Download</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors">
                <Trash2 size={18} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
