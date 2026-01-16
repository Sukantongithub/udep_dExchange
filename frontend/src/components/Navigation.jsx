import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Database, Upload, Settings, LogOut, User } from "lucide-react";
import { useAuthStore } from "../store";

export default function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { path: "/", icon: Home, label: "Dashboard" },
    { path: "/datasets", icon: Database, label: "Datasets" },
    { path: "/upload", icon: Upload, label: "Upload" },
    { path: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <nav className="w-64 bg-white border-r border-gray-200 p-6 shadow-sm flex flex-col h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-indigo-600">UDEP</h1>
        <p className="text-sm text-gray-600">Data Exchange</p>
      </div>

      <ul className="space-y-2 flex-1">
        {navItems.map(({ path, icon: Icon, label }) => (
          <li key={path}>
            <Link
              to={path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(path)
                  ? "bg-indigo-600 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      {/* User Info */}
      {user && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.fullName || user.email}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      )}

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
      >
        <LogOut size={20} />
        <span>Logout</span>
      </button>
    </nav>
  );
}
