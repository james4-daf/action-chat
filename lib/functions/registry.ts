import { FunctionDeclaration } from "@google/generative-ai";

export const FUNCTION_REGISTRY: Record<string, FunctionDeclaration> = {
  create_task: {
    name: "create_task",
    description: "Create a new task in the user's task list. Use this when the user asks to add a todo, create a task, or mentions something they need to do.",
    parameters: {
      type: "OBJECT",
      properties: {
        title: {
          type: "STRING",
          description: "The task title (e.g., 'Buy groceries', 'Finish proposal')"
        },
        description: {
          type: "STRING",
          description: "Optional detailed description of the task"
        },
        dueDate: {
          type: "STRING",
          description: "Due date in ISO format (YYYY-MM-DD). Extract from phrases like 'tomorrow', 'next Monday', 'in 3 days'"
        },
        priority: {
          type: "STRING",
          description: "Task priority: low, medium, or high",
          enum: ["low", "medium", "high"]
        }
      },
      required: ["title"]
    }
  },

  create_multiple_tasks: {
    name: "create_multiple_tasks",
    description: "Create multiple tasks at once. Use this when the user provides a list of things to do or a plan with multiple action items.",
    parameters: {
      type: "OBJECT",
      properties: {
        tasks: {
          type: "ARRAY",
          description: "Array of tasks to create",
          items: {
            type: "OBJECT",
            properties: {
              title: {
                type: "STRING",
                description: "Task title"
              },
              description: {
                type: "STRING",
                description: "Task description"
              },
              dueDate: {
                type: "STRING",
                description: "Due date (YYYY-MM-DD)"
              },
              priority: {
                type: "STRING",
                enum: ["low", "medium", "high"]
              }
            },
            required: ["title"]
          }
        }
      },
      required: ["tasks"]
    }
  },

  create_calendar_event: {
    name: "create_calendar_event",
    description: "Create a calendar event. Use this when user mentions a meeting, appointment, or scheduled activity with a specific time.",
    parameters: {
      type: "OBJECT",
      properties: {
        title: {
          type: "STRING",
          description: "Event title (e.g., 'Team meeting', 'Gym session')"
        },
        description: {
          type: "STRING",
          description: "Event description or notes"
        },
        startTime: {
          type: "STRING",
          description: "Start time in ISO format (YYYY-MM-DDTHH:mm:ss)"
        },
        duration: {
          type: "NUMBER",
          description: "Duration in minutes (default: 60)"
        },
        allDay: {
          type: "BOOLEAN",
          description: "Whether this is an all-day event"
        }
      },
      required: ["title", "startTime"]
    }
  },

  list_tasks: {
    name: "list_tasks",
    description: "Get the user's current tasks. Use this when they ask 'what are my tasks', 'show my todos', 'what do I need to do', etc.",
    parameters: {
      type: "OBJECT",
      properties: {
        completed: {
          type: "BOOLEAN",
          description: "Filter by completion status. True for completed tasks, false for incomplete, undefined for all"
        },
        limit: {
          type: "NUMBER",
          description: "Maximum number of tasks to return (default: 10)"
        }
      }
    }
  },

  complete_task: {
    name: "complete_task",
    description: "Mark a task as complete. Use when user says they finished/completed a task.",
    parameters: {
      type: "OBJECT",
      properties: {
        taskTitle: {
          type: "STRING",
          description: "The title of the task to mark complete"
        }
      },
      required: ["taskTitle"]
    }
  }
};

// Export as array for Gemini AI
export const FUNCTION_DECLARATIONS = Object.values(FUNCTION_REGISTRY);
