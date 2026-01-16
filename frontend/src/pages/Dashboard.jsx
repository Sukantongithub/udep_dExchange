import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const data = [
  { month: "Jan", storage: 4000, queries: 2400, users: 240 },
  { month: "Feb", storage: 3000, queries: 1398, users: 221 },
  { month: "Mar", storage: 2000, queries: 9800, users: 229 },
  { month: "Apr", storage: 2780, queries: 3908, users: 200 },
];

export default function Dashboard() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome to UDEP Control Plane</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm font-semibold">Total Storage</p>
          <p className="text-3xl font-bold text-primary mt-2">2.4 TB</p>
          <p className="text-green-600 text-xs mt-2">↑ 12% from last month</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm font-semibold">API Calls</p>
          <p className="text-3xl font-bold text-primary mt-2">1.2M</p>
          <p className="text-green-600 text-xs mt-2">↑ 8% from last month</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm font-semibold">Active Users</p>
          <p className="text-3xl font-bold text-primary mt-2">234</p>
          <p className="text-green-600 text-xs mt-2">↑ 5% from last month</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm font-semibold">Monthly Revenue</p>
          <p className="text-3xl font-bold text-primary mt-2">₹12.5L</p>
          <p className="text-green-600 text-xs mt-2">↑ 15% from last month</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Monthly Usage</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="storage" fill="#3b82f6" />
            <Bar dataKey="queries" fill="#1e40af" />
            <Bar dataKey="users" fill="#06b6d4" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
