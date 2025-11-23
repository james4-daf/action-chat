import prisma from "@/lib/prisma";
import { parse, add, startOfDay } from "date-fns";

interface ExecutionContext {
  userId: string;
}

export async function executeFunction(
  functionName: string,
  args: any,
  context: ExecutionContext
) {
  console.log(`Executing function: ${functionName}`, args);

  switch (functionName) {
    case "create_task":
      return await createTask(args, context);

    case "create_multiple_tasks":
      return await createMultipleTasks(args, context);

    case "create_calendar_event":
      return await createCalendarEvent(args, context);

    case "list_tasks":
      return await listTasks(args, context);

    case "complete_task":
      return await completeTask(args, context);

    default:
      throw new Error(`Unknown function: ${functionName}`);
  }
}

// ─────────────────────────────────────────────────────────────
// TASK FUNCTIONS
// ─────────────────────────────────────────────────────────────

async function createTask(args: any, context: ExecutionContext) {
  const task = await prisma.task.create({
    data: {
      title: args.title,
      description: args.description || null,
      dueDate: args.dueDate ? parseDateString(args.dueDate) : null,
      priority: args.priority || "medium",
      userId: context.userId,
    },
  });

  return {
    success: true,
    task: {
      id: task.id,
      title: task.title,
      dueDate: task.dueDate,
    },
  };
}

async function createMultipleTasks(args: any, context: ExecutionContext) {
  const createdTasks = [];

  for (const taskData of args.tasks) {
    const task = await prisma.task.create({
      data: {
        title: taskData.title,
        description: taskData.description || null,
        dueDate: taskData.dueDate ? parseDateString(taskData.dueDate) : null,
        priority: taskData.priority || "medium",
        userId: context.userId,
      },
    });
    createdTasks.push(task);
  }

  return {
    success: true,
    count: createdTasks.length,
    tasks: createdTasks.map((t) => ({
      id: t.id,
      title: t.title,
      dueDate: t.dueDate,
    })),
  };
}

async function listTasks(args: any, context: ExecutionContext) {
  const tasks = await prisma.task.findMany({
    where: {
      userId: context.userId,
      ...(args.completed !== undefined && { completed: args.completed }),
    },
    orderBy: [
      { completed: "asc" },
      { dueDate: "asc" },
    ],
    take: args.limit || 10,
  });

  return {
    success: true,
    count: tasks.length,
    tasks: tasks.map((t) => ({
      title: t.title,
      completed: t.completed,
      dueDate: t.dueDate,
      priority: t.priority,
    })),
  };
}

async function completeTask(args: any, context: ExecutionContext) {
  // Find task by title (fuzzy match)
  const task = await prisma.task.findFirst({
    where: {
      userId: context.userId,
      title: {
        contains: args.taskTitle,
      },
      completed: false,
    },
  });

  if (!task) {
    return {
      success: false,
      error: "Task not found",
    };
  }

  await prisma.task.update({
    where: { id: task.id },
    data: { completed: true },
  });

  return {
    success: true,
    task: {
      title: task.title,
      completed: true,
    },
  };
}

// ─────────────────────────────────────────────────────────────
// CALENDAR FUNCTIONS
// ─────────────────────────────────────────────────────────────

async function createCalendarEvent(args: any, context: ExecutionContext) {
  const startTime = new Date(args.startTime);
  const duration = args.duration || 60;
  const endTime = add(startTime, { minutes: duration });

  const event = await prisma.calendarEvent.create({
    data: {
      title: args.title,
      description: args.description || null,
      startTime,
      endTime,
      allDay: args.allDay || false,
      userId: context.userId,
    },
  });

  return {
    success: true,
    event: {
      id: event.id,
      title: event.title,
      startTime: event.startTime,
    },
  };
}

// ─────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────

function parseDateString(dateStr: string): Date {
  // Handle ISO dates (YYYY-MM-DD)
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return new Date(dateStr + "T00:00:00");
  }

  // Handle full ISO datetime
  if (dateStr.includes("T")) {
    return new Date(dateStr);
  }

  // Default to start of day
  return startOfDay(new Date(dateStr));
}
