"use client";

import { useState, useEffect } from "react";
import { extractTitle } from "@/lib/action-detector";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface SaveItemModalProps {
  content: string;
  type: string;
  onClose: () => void;
  messages?: Message[];
  onItemSaved?: () => void;
}

interface Project {
  id: string;
  name: string;
  color: string;
}

export default function SaveItemModal({
  content,
  type,
  onClose,
  messages,
  onItemSaved,
}: SaveItemModalProps) {
  const [title, setTitle] = useState("");
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Extract a default title
    setTitle(extractTitle(content, type));

    // Load projects
    fetchProjects();
  }, [content, type]);

  const fetchProjects = async () => {
    try {
      const response = await fetch("/api/projects");
      const data = await response.json();
      setProjects(data.projects || []);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    }
  };

  const handleCreateProject = async () => {
    if (!newProjectName.trim()) return;

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProjectName,
          color: getRandomColor(),
        }),
      });

      const project = await response.json();
      setProjects([...projects, project]);
      setSelectedProject(project.id);
      setNewProjectName("");
      setIsCreatingProject(false);
    } catch (error) {
      console.error("Failed to create project:", error);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          type,
          projectId: selectedProject || null,
        }),
      });

      // Notify parent to refresh items
      onItemSaved?.();

      // Show success and close
      alert("Item saved successfully!");
      onClose();
    } catch (error) {
      console.error("Failed to save item:", error);
      alert("Failed to save item");
    } finally {
      setIsSaving(false);
    }
  };

  const getRandomColor = () => {
    const colors = [
      "#3B82F6",
      "#8B5CF6",
      "#EC4899",
      "#10B981",
      "#F59E0B",
      "#EF4444",
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">
            Save {type.charAt(0).toUpperCase() + type.slice(1)}
            {messages && messages.length > 1 && (
              <span className="text-lg font-normal text-gray-600 ml-2">
                ({messages.length} messages)
              </span>
            )}
          </h2>

          {/* Title Input */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Enter a title..."
            />
          </div>

          {/* Project Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project (optional)
            </label>

            {!isCreatingProject ? (
              <div className="space-y-2">
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">No Project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setIsCreatingProject(true)}
                  className="text-sm text-purple-500 hover:text-purple-600"
                >
                  + Create new project
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="New project name..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") handleCreateProject();
                  }}
                />
                <button
                  onClick={handleCreateProject}
                  className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                >
                  Create
                </button>
                <button
                  onClick={() => {
                    setIsCreatingProject(false);
                    setNewProjectName("");
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Content Preview */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content Preview
              {messages && messages.length > 1 && (
                <span className="text-xs font-normal text-gray-500 ml-2">
                  ({messages.length} messages combined)
                </span>
              )}
            </label>
            {messages && messages.length > 1 ? (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border ${
                      msg.role === "user"
                        ? "bg-purple-50 border-purple-200"
                        : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <div className="text-xs font-semibold text-gray-600 mb-1 uppercase">
                      {msg.role === "user" ? "👤 User" : "🤖 Assistant"}
                    </div>
                    <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-gray-50 rounded-lg max-h-60 overflow-y-auto text-sm whitespace-pre-wrap">
                {content}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || !title.trim()}
              className="px-6 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isSaving ? "Saving..." : "Save Item"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
