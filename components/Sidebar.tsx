"use client";

import { signOut } from "next-auth/react";
import { Session } from "next-auth";
import { useState, useEffect } from "react";

interface List {
  id: string;
  name: string;
  icon: string;
  userId: string;
  isDefault: boolean;
}

interface SidebarProps {
  currentList: string;
  onListChange: (list: string) => void;
  todoCounts: { [key: string]: number };
  session: Session | null;
  isMobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
}

const Sidebar = ({ currentList, onListChange, todoCounts, session, isMobileMenuOpen, onMobileMenuClose }: SidebarProps) => {
  const [customLists, setCustomLists] = useState<List[]>([]);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [newListIcon, setNewListIcon] = useState("📁");

  const availableIcons = ["📁", "💼", "🏠", "🎯", "💡", "🎨", "📚", "⚡", "🔥", "✨"];

  const defaultLists = [
    { name: "My Day", icon: "☀️", count: todoCounts["My Day"] || 0 },
    { name: "Important", icon: "⭐", count: todoCounts["Important"] || 0 },
    { name: "Planned", icon: "📅", count: todoCounts["Planned"] || 0 },
    { name: "All", icon: "📋", count: todoCounts["All"] || 0 },
    { name: "Assigned to me", icon: "👤", count: todoCounts["Assigned to me"] || 0 },
    { name: "Tasks", icon: "✓", count: todoCounts["Tasks"] || 0 },
  ];

  useEffect(() => {
    fetchLists();
  }, []);

  const fetchLists = async () => {
    try {
      const response = await fetch("/api/lists");
      if (response.ok) {
        const data = await response.json();
        setCustomLists(data);
      }
    } catch (error) {
      console.error("Error fetching lists:", error);
    }
  };

  const handleAddList = async () => {
    if (!newListName.trim()) return;

    try {
      const response = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newListName, icon: newListIcon }),
      });

      if (response.ok) {
        const newList = await response.json();
        setCustomLists([...customLists, newList]);
        setNewListName("");
        setNewListIcon("📁");
        setIsAddingList(false);
      }
    } catch (error) {
      console.error("Error creating list:", error);
    }
  };

  const handleDeleteList = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm("Are you sure you want to delete this list?")) return;

    try {
      const response = await fetch(`/api/lists/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setCustomLists(customLists.filter(list => list.id !== id));
        if (currentList === customLists.find(l => l.id === id)?.name) {
          onListChange("My Day");
        }
      }
    } catch (error) {
      console.error("Error deleting list:", error);
    }
  };

  const handleListChange = (listName: string) => {
    onListChange(listName);
    onMobileMenuClose();
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onMobileMenuClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed lg:relative inset-y-0 left-0 w-64 bg-gray-900 text-white flex flex-col z-50 transform transition-transform duration-300 ease-in-out ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Close button for mobile */}
        <button
          onClick={onMobileMenuClose}
          className="lg:hidden absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          ✕
        </button>

        {/* User Profile */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-semibold overflow-hidden">
              {session?.user?.image ? (
                <img src={session.user.image} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                session?.user?.name?.substring(0, 2).toUpperCase() || "U"
              )}
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium">{session?.user?.name || "User"}</div>
              <div className="text-xs text-gray-400">{session?.user?.email || ""}</div>
            </div>
            <button
              onClick={() => signOut()}
              className="text-gray-400 hover:text-white text-xs"
              title="Sign out"
            >
              🚪
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search"
              className="w-full bg-gray-800 text-gray-300 px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-3 top-2.5 text-gray-500">🔍</span>
          </div>
        </div>

        {/* Default Lists */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-2">
            {defaultLists.map((list) => (
              <button
                key={list.name}
                onClick={() => handleListChange(list.name)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                  currentList === list.name
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span>{list.icon}</span>
                  <span>{list.name}</span>
                </div>
                {list.count > 0 && (
                  <span className="text-xs text-gray-400">{list.count}</span>
                )}
              </button>
            ))}
          </div>

          {/* Custom Lists */}
          <div className="mt-6 px-2">
            {customLists.map((list) => (
              <div
                key={list.id}
                className={`group w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                  currentList === list.name
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-800"
                }`}
              >
                <button
                  onClick={() => handleListChange(list.name)}
                  className="flex items-center gap-3 flex-1 text-left"
                >
                  <span>{list.icon}</span>
                  <span>{list.name}</span>
                </button>
                <div className="flex items-center gap-2">
                  {todoCounts[list.name] > 0 && (
                    <span className="text-xs text-gray-400">{todoCounts[list.name]}</span>
                  )}
                  <button
                    onClick={(e) => handleDeleteList(list.id, e)}
                    className="opacity-0 group-hover:opacity-100 hover:text-red-400 text-xs"
                    title="Delete list"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* New List Button */}
          <div className="p-4 border-t border-gray-700">
            {isAddingList ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <select
                    value={newListIcon}
                    onChange={(e) => setNewListIcon(e.target.value)}
                    className="px-2 py-1 bg-gray-800 text-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {availableIcons.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddList();
                      if (e.key === "Escape") {
                        setIsAddingList(false);
                        setNewListName("");
                        setNewListIcon("📁");
                      }
                    }}
                    placeholder="List name"
                    className="flex-1 px-2 py-1 bg-gray-800 text-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                  <button
                    onClick={handleAddList}
                    className="text-green-400 hover:text-green-300 text-sm"
                  >
                    ✓
                  </button>
                  <button
                    onClick={() => {
                      setIsAddingList(false);
                      setNewListName("");
                      setNewListIcon("📁");
                    }}
                    className="text-red-400 hover:text-red-300 text-sm"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={() => setIsAddingList(true)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-md transition-colors"
              >
                <span>+</span>
                <span>New List</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
