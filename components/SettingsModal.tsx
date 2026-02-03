"use client";

import { useState, useEffect } from "react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsUpdate: (settings: { theme: string; backgroundImage: string }) => void;
}

const backgroundImages = [
  {
    name: "Lavender Field",
    url: "https://images.unsplash.com/photo-1499002238440-d264edd596ec?w=1920&q=80",
  },
  {
    name: "Mountain Lake",
    url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80",
  },
  {
    name: "Ocean Sunset",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80",
  },
  {
    name: "Cherry Blossoms",
    url: "https://images.unsplash.com/photo-1522383225653-ed111181a951?w=1920&q=80",
  },
  {
    name: "Northern Lights",
    url: "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?w=1920&q=80",
  },
  {
    name: "Desert Dunes",
    url: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1920&q=80",
  },
];

const themes = [
  { name: "Light", value: "light" },
  { name: "Dark", value: "dark" },
];

export default function SettingsModal({ isOpen, onClose, onSettingsUpdate }: SettingsModalProps) {
  const [theme, setTheme] = useState("light");
  const [backgroundImage, setBackgroundImage] = useState(backgroundImages[0].url);
  const [loading, setLoading] = useState(false);
  const [customUrl, setCustomUrl] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchSettings();
    }
  }, [isOpen]);

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/settings");
      if (response.ok) {
        const data = await response.json();
        setTheme(data.theme);
        setBackgroundImage(data.backgroundImage);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const imageUrl = customUrl.trim() || backgroundImage;
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme, backgroundImage: imageUrl }),
      });

      if (response.ok) {
        const data = await response.json();
        onSettingsUpdate({ theme: data.theme, backgroundImage: data.backgroundImage });
        onClose();
      }
    } catch (error) {
      console.error("Error saving settings:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Theme Selection */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
              Theme
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {themes.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTheme(t.value)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    theme === t.value
                      ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                      : "border-gray-200 dark:border-gray-700 hover:border-blue-400"
                  }`}
                >
                  <span className="text-gray-800 dark:text-white font-medium">
                    {t.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Background Image Selection */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
              Background Image
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              {backgroundImages.map((bg) => (
                <button
                  key={bg.url}
                  onClick={() => {
                    setBackgroundImage(bg.url);
                    setCustomUrl("");
                  }}
                  className={`relative h-24 rounded-lg overflow-hidden border-2 transition-all ${
                    backgroundImage === bg.url && !customUrl
                      ? "border-blue-600 ring-2 ring-blue-200"
                      : "border-gray-200 dark:border-gray-700 hover:border-blue-400"
                  }`}
                >
                  <img
                    src={bg.url}
                    alt={bg.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                    <span className="text-white text-xs font-medium">{bg.name}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Custom URL Input */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Custom Image URL
              </label>
              <input
                type="text"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="Enter image URL..."
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-gray-600"
              />
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6 flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
