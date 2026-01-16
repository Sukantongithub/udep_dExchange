import React, { useState, useRef } from "react";
import {
  Upload as UploadIcon,
  AlertCircle,
  CheckCircle,
  Loader,
} from "lucide-react";
import { datasetsAPI } from "../api";
import { logger } from "../utils/logger";

export default function Upload() {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "general",
    priceModel: "free",
    priceAmount: 0,
    isPublic: false,
    tags: "",
  });

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleFileSelect = (files) => {
    if (files && files[0]) {
      const selectedFile = files[0];
      const allowedTypes = [
        "text/csv",
        "application/json",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ];

      if (!allowedTypes.includes(selectedFile.type)) {
        setError("Invalid file type. Allowed: CSV, JSON, Excel");
        return;
      }

      if (selectedFile.size > 100 * 1024 * 1024) {
        setError("File too large. Maximum 100MB");
        return;
      }

      setFile(selectedFile);
      setError("");
      setSuccess(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a file to upload");
      return;
    }

    if (!formData.title.trim()) {
      setError("Please enter a dataset title");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const formDataObj = new FormData();
      formDataObj.append("file", file);
      formDataObj.append("title", formData.title);
      formDataObj.append("description", formData.description);
      formDataObj.append("category", formData.category);
      formDataObj.append("priceModel", formData.priceModel);
      formDataObj.append("priceAmount", formData.priceAmount);
      formDataObj.append("isPublic", formData.isPublic);
      formDataObj.append("tags", formData.tags);

      const response = await datasetsAPI.upload(formDataObj);

      setSuccess(true);
      setFile(null);
      setFormData({
        title: "",
        description: "",
        category: "general",
        priceModel: "free",
        priceAmount: 0,
        isPublic: false,
        tags: "",
      });

      setTimeout(() => {
        setSuccess(false);
      }, 5000);
    } catch (err) {
      setError(err.response?.data?.error || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Upload Dataset</h1>
      <p className="text-gray-600 mb-8">Share your data on the UDEP platform</p>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* Left: File Upload */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Select File
            </h2>

            {/* Error Messages */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-green-800">
                  Dataset uploaded successfully!
                </p>
              </div>
            )}

            {/* Drag & Drop Zone */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                dragActive
                  ? "border-indigo-600 bg-indigo-50"
                  : "border-gray-300 hover:border-indigo-600"
              }`}
            >
              {file ? (
                <>
                  <CheckCircle
                    className="mx-auto text-green-600 mb-4"
                    size={48}
                  />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {file.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                  >
                    Change file
                  </button>
                </>
              ) : (
                <>
                  <UploadIcon
                    className="mx-auto text-gray-400 mb-4"
                    size={48}
                  />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Upload Dataset
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Drag and drop CSV, JSON, or Excel files here
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                  >
                    Select File
                  </button>
                </>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              hidden
              onChange={(e) => handleFileSelect(e.target.files)}
              accept=".csv,.json,.xlsx,.xls"
            />

            <p className="mt-6 text-xs text-gray-500">
              Supported formats: CSV, JSON, Excel (XLS, XLSX) • Maximum file
              size: 100 MB
            </p>
          </div>
        </div>

        {/* Right: Form Details */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-8 sticky top-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Dataset Details
            </h2>

            {/* Title */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Sales Data 2025"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                required
              />
            </div>

            {/* Description */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your dataset..."
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Category */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              >
                <option value="general">General</option>
                <option value="finance">Finance</option>
                <option value="healthcare">Healthcare</option>
                <option value="ecommerce">E-Commerce</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Price Model */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price Model
              </label>
              <select
                name="priceModel"
                value={formData.priceModel}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              >
                <option value="free">Free</option>
                <option value="paid">Paid (One-time)</option>
                <option value="subscription">Subscription</option>
              </select>
            </div>

            {/* Price Amount */}
            {formData.priceModel !== "free" && (
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price ($)
                </label>
                <input
                  type="number"
                  name="priceAmount"
                  value={formData.priceAmount}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>
            )}

            {/* Tags */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                placeholder="comma, separated, tags"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Public Toggle */}
            <div className="mb-6 flex items-center gap-3">
              <input
                type="checkbox"
                name="isPublic"
                id="isPublic"
                checked={formData.isPublic}
                onChange={handleInputChange}
                className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
              />
              <label htmlFor="isPublic" className="text-sm text-gray-700">
                Make this dataset public
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!file || uploading}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <UploadIcon className="w-5 h-5" />
                  Upload Dataset
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
