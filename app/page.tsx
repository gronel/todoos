"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import SettingsModal from "@/components/SettingsModal";

interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  list: string;
  important: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface Settings {
  theme: string;
  backgroundImage: string;
}

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [allTodos, setAllTodos] = useState<Todo[]>([]);
  const [currentList, setCurrentList] = useState("My Day");
  const [newTitle, setNewTitle] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    theme: "light",
    backgroundImage: "https://images.unsplash.com/photo-1499002238440-d264edd596ec?w=1920&q=80",
  });

  useEffect(() => {
    if (status === "authenticated") {
      fetchTodos();
      fetchSettings();
    }
  }, [status]);

  useEffect(() => {
    filterTodos();
  }, [currentList, allTodos]);

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/settings");
      if (response.ok) {
        const data = await response.json();
        setSettings({ theme: data.theme, backgroundImage: data.backgroundImage });
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  };

  const handleSettingsUpdate = (newSettings: Settings) => {
    setSettings(newSettings);
  };

  const fetchTodos = async () => {
    try {
      const response = await fetch("/api/todos");
      const data = await response.json();
      setAllTodos(data);
    } catch (error) {
      console.error("Error fetching todos:", error);
    }
  };

  const filterTodos = () => {
    if (!Array.isArray(allTodos)) return;
    
    if (currentList === "All") {
      setTodos(allTodos);
    } else if (currentList === "Important") {
      setTodos(allTodos.filter((todo) => todo.important));
    } else {
      setTodos(allTodos.filter((todo) => todo.list === currentList));
    }
  };

  const getTodoCounts = () => {
    if (!Array.isArray(allTodos)) {
      return { All: 0, Important: 0 };
    }
    
    const counts: { [key: string]: number } = {
      All: allTodos.length,
      Important: allTodos.filter((t) => t.important).length,
    };
    
    allTodos.forEach((todo) => {
      counts[todo.list] = (counts[todo.list] || 0) + 1;
    });
    
    return counts;
  };

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setLoading(true);
    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          title: newTitle, 
          list: currentList === "All" || currentList === "Important" ? "My Day" : currentList 
        }),
      });
      const data = await response.json();
      setAllTodos([data, ...allTodos]);
      setNewTitle("");
    } catch (error) {
      console.error("Error adding todo:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTodo = async (id: number, completed: boolean) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !completed }),
      });
      const data = await response.json();
      setAllTodos(allTodos.map((todo) => (todo.id === id ? data : todo)));
    } catch (error) {
      console.error("Error updating todo:", error);
    }
  };

  const toggleImportant = async (id: number, important: boolean) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ important: !important }),
      });
      const data = await response.json();
      setAllTodos(allTodos.map((todo) => (todo.id === id ? data : todo)));
    } catch (error) {
      console.error("Error updating todo:", error);
    }
  };

  const deleteTodo = async (id: number) => {
    try {
      await fetch(`/api/todos/${id}`, { method: "DELETE" });
      setAllTodos(allTodos.filter((todo) => todo.id !== id));
    } catch (error) {
      console.error("Error deleting todo:", error);
    }
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  const saveEdit = async (id: number) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle }),
      });
      const data = await response.json();
      setAllTodos(allTodos.map((todo) => (todo.id === id ? data : todo)));
      setEditingId(null);
    } catch (error) {
      console.error("Error updating todo:", error);
    }
  };

  const getListIcon = () => {
    const icons: { [key: string]: string } = {
      "My Day": "☀️",
      Important: "⭐",
      Planned: "📅",
      All: "📋",
      "Assigned to me": "👤",
      Tasks: "✓",
    };
    return icons[currentList] || "📁";
  };

  const formatDate = () => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const now = new Date();
    return `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
  };

  // Show loading state
  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (status === "unauthenticated") {
    router.push("/auth/signin");
    return null;
  }

  return (
    <div className={`flex h-screen ${settings.theme === "dark" ? "dark bg-gray-900" : "bg-white"}`}>
      <Sidebar
        currentList={currentList}
        onListChange={setCurrentList}
        todoCounts={getTodoCounts()}
        session={session}
        isMobileMenuOpen={isMobileMenuOpen}
        onMobileMenuClose={() => setIsMobileMenuOpen(false)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header with Menu Button */}
        <div className="lg:hidden bg-gray-900 border-b border-gray-800 p-4 flex items-center gap-4">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="text-white p-2 hover:bg-gray-800 rounded-md"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h2 className="text-white font-semibold flex-1">{currentList}</h2>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="text-white p-2 hover:bg-gray-800 rounded-md"
          >
            ⚙️
          </button>
        </div>

        {/* Desktop Settings Button */}
        <div className="hidden lg:block absolute top-4 right-4 z-10">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-3 bg-white/90 dark:bg-gray-800/90 hover:bg-white dark:hover:bg-gray-800 rounded-full shadow-lg transition-colors"
            title="Settings"
          >
            <span className="text-2xl">⚙️</span>
          </button>
        </div>

        {/* Main Content Area with Background */}
        <div
          className="flex-1 relative overflow-y-auto"
          style={{
            backgroundImage: `url('${settings.backgroundImage}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-400/30 to-orange-200/30"></div>
          
          {/* Content */}
          <div className="relative z-10 max-w-3xl mx-auto pt-8 lg:pt-16 pb-8 px-4 sm:px-6">
            {/* Header */}
            <div className="mb-6 lg:mb-8">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white drop-shadow-lg mb-2 flex items-center gap-2 sm:gap-3">
                <span className="text-4xl sm:text-5xl lg:text-6xl">{getListIcon()}</span>
                {currentList}
              </h1>
              <p className="text-white/90 drop-shadow text-base sm:text-lg">{formatDate()}</p>
            </div>

            {/* Todo List */}
            <div className="space-y-2 mb-4">
              {todos.map((todo) => (
                <div
                  key={todo.id}
                  className="group bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-lg px-4 py-3 hover:bg-white dark:hover:bg-gray-800 transition-all shadow-sm hover:shadow-md"
                >
                  {editingId === todo.id ? (
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit(todo.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-gray-600"
                        autoFocus
                      />
                      <button
                        onClick={() => saveEdit(todo.id)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white text-sm rounded transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleTodo(todo.id, todo.completed)}
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          todo.completed
                            ? "bg-blue-600 border-blue-600"
                            : "border-gray-400 hover:border-blue-500"
                        }`}
                      >
                        {todo.completed && <span className="text-white text-xs">✓</span>}
                      </button>
                      <div className="flex-1">
                        <p
                          className={`text-sm ${
                            todo.completed
                              ? "line-through text-gray-400"
                              : "text-gray-800 dark:text-white"
                          }`}
                          onClick={() => startEdit(todo)}
                        >
                          {todo.title}
                        </p>
                      </div>
                      <button
                        onClick={() => toggleImportant(todo.id, todo.important)}
                        className={`opacity-0 group-hover:opacity-100 transition-opacity ${
                          todo.important ? "text-yellow-500 opacity-100" : "text-gray-400 hover:text-yellow-500"
                        }`}
                      >
                        {todo.important ? "⭐" : "☆"}
                      </button>
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
                      >
                        🗑️
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Add Task Input */}
            <form onSubmit={addTodo} className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-lg px-4 py-3 shadow-sm">
              <div className="flex items-center gap-3">
                <button type="button" className="text-gray-400 text-xl">
                  +
                </button>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Add a Task"
                  className="flex-1 bg-transparent text-gray-600 dark:text-gray-300 placeholder-gray-400 focus:outline-none"
                />
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSettingsUpdate={handleSettingsUpdate}
      />
    </div>
  );
}
