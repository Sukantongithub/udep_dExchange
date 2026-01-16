import React from "react";
import { Bell, Lock, User } from "lucide-react";

export default function Settings() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Settings</h1>

      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <User className="text-primary mt-1" size={24} />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Profile</h3>
              <p className="text-gray-600 mb-4">
                Manage your account information
              </p>
              <button className="px-4 py-2 text-primary border border-primary rounded-lg hover:bg-blue-50 transition-colors">
                Edit Profile
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <Lock className="text-primary mt-1" size={24} />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Security</h3>
              <p className="text-gray-600 mb-4">
                Manage passwords and security settings
              </p>
              <button className="px-4 py-2 text-primary border border-primary rounded-lg hover:bg-blue-50 transition-colors">
                Change Password
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <Bell className="text-primary mt-1" size={24} />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Notifications
              </h3>
              <p className="text-gray-600 mb-4">
                Manage notification preferences
              </p>
              <div className="space-y-2">
                <label className="flex items-center space-x-3">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-gray-700">Email notifications</span>
                </label>
                <label className="flex items-center space-x-3">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-gray-700">Alert on API errors</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
