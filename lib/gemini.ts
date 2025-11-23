import { GoogleGenerativeAI } from '@google/generative-ai';
import { FUNCTION_DECLARATIONS } from './functions/registry';

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is not set in environment variables');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface FunctionCall {
  name: string;
  args: any;
}

export interface ChatResponse {
  text: string;
  functionCalls?: FunctionCall[];
}

export async function chat(messages: Message[]): Promise<ChatResponse> {
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash-lite',
    systemInstruction: `You are a helpful assistant that creates actionable plans, tasks, and schedules.

When users ask for help with planning, scheduling, or organizing:
- Break down complex requests into clear, actionable steps
- Format schedules in a readable way with times and activities
- Include helpful context and tips
- Be encouraging and supportive

You can create tasks, calendar events, and manage the user's todo list. When the user mentions something they need to do, automatically create tasks for them using the available functions.

Examples:
- "I need to finish the project proposal by Friday" → Create a task with due date
- "Remind me to call mom tomorrow at 3pm" → Create a calendar event
- "I have to buy groceries, clean the house, and email John" → Create multiple tasks

Always confirm what you've created and ask if they need anything else.`,
    tools: [{ functionDeclarations: FUNCTION_DECLARATIONS }],
  });

  // Convert messages to Gemini format
  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }],
  }));

  const chatSession = model.startChat({
    history,
  });

  const lastMessage = messages[messages.length - 1];
  const result = await chatSession.sendMessage(lastMessage.content);
  const response = result.response;

  // Check if AI wants to call functions
  const functionCalls: FunctionCall[] = [];
  const candidates = response.candidates;

  if (candidates && candidates.length > 0) {
    const candidate = candidates[0];
    if (candidate.content.parts) {
      for (const part of candidate.content.parts) {
        if (part.functionCall) {
          functionCalls.push({
            name: part.functionCall.name,
            args: part.functionCall.args,
          });
        }
      }
    }
  }

  return {
    text: response.text() || "",
    functionCalls: functionCalls.length > 0 ? functionCalls : undefined,
  };
}

export default genAI;
