"use client";

import { useState, useEffect } from "react";

interface Item {
  id: string;
  title: string;
  content: string;
  type: string;
  createdAt: string;
  project?: {
    name: string;
    color: string;
  };
}

interface Project {
  id: string;
  name: string;
  color: string;
  items: Item[];
}

interface SidebarProps {
  refreshTrigger?: number;
}

export default function Sidebar({ refreshTrigger }: SidebarProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeTab, setActiveTab] = useState<"items" | "projects">("items");
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  useEffect(() => {
    fetchData();
  }, [refreshTrigger]);

  const fetchData = async () => {
    try {
      const [itemsRes, projectsRes] = await Promise.all([
        fetch("/api/items"),
        fetch("/api/projects"),
      ]);

      const itemsData = await itemsRes.json();
      const projectsData = await projectsRes.json();

      setItems(itemsData.items || []);
      setProjects(projectsData.projects || []);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "schedule":
        return "📅";
      case "plan":
        return "📋";
      case "checklist":
        return "✓";
      case "code":
        return "💻";
      default:
        return "📝";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="w-80 border-l bg-gray-50 flex flex-col flex-shrink-0">
      {/* Header - FIXED */}
      <div className="p-4 border-b bg-white flex-shrink-0">
        <h2 className="font-bold text-lg mb-3">Saved Items</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("items")}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "items"
                ? "bg-purple-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            All Items ({items.length})
          </button>
          <button
            onClick={() => setActiveTab("projects")}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "projects"
                ? "bg-purple-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Projects ({projects.length})
          </button>
        </div>
      </div>

      {/* Content - SCROLLABLE */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "items" ? (
          <div className="space-y-3">
            {items.length === 0 ? (
              <div className="text-center text-gray-500 mt-8">
                <p className="text-sm">No saved items yet</p>
                <p className="text-xs mt-1">
                  Chat with AI and save useful plans!
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className="p-3 bg-white rounded-lg border border-gray-200 hover:border-purple-400 hover:shadow-sm cursor-pointer transition-all"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-lg">{getTypeIcon(item.type)}</span>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(item.createdAt)}
                      </p>
                      {item.project && (
                        <div
                          className="inline-block mt-2 px-2 py-0.5 rounded text-xs text-white"
                          style={{ backgroundColor: item.project.color }}
                        >
                          {item.project.name}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {projects.length === 0 ? (
              <div className="text-center text-gray-500 mt-8">
                <p className="text-sm">No projects yet</p>
                <p className="text-xs mt-1">
                  Create a project when saving items
                </p>
              </div>
            ) : (
              projects.map((project) => (
                <div
                  key={project.id}
                  className="bg-white rounded-lg border border-gray-200 p-3"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <h3 className="font-medium">{project.name}</h3>
                    <span className="ml-auto text-xs text-gray-500">
                      {project.items.length} items
                    </span>
                  </div>
                  {project.items.length > 0 && (
                    <div className="space-y-1 mt-2 pl-5">
                      {project.items.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          onClick={() => setSelectedItem(item)}
                          className="text-sm text-gray-600 hover:text-purple-600 cursor-pointer truncate"
                        >
                          {getTypeIcon(item.type)} {item.title}
                        </div>
                      ))}
                      {project.items.length > 3 && (
                        <div className="text-xs text-gray-400 pl-6">
                          +{project.items.length - 3} more
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <span>{getTypeIcon(selectedItem.type)}</span>
                    {selectedItem.title}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDate(selectedItem.createdAt)}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              {selectedItem.project && (
                <div
                  className="inline-block mb-4 px-3 py-1 rounded-lg text-sm text-white"
                  style={{ backgroundColor: selectedItem.project.color }}
                >
                  {selectedItem.project.name}
                </div>
              )}

              <div className="prose max-w-none">
                <div className="whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
                  {selectedItem.content}
                </div>
              </div>

              <div className="mt-6 flex gap-3 justify-end">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
