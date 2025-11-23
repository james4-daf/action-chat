import { NextRequest, NextResponse } from "next/server";
import { chat as geminiChat, Message } from "@/lib/gemini";
import { detectActionableContent } from "@/lib/action-detector";
import { executeFunction } from "@/lib/functions/executor";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, conversationId } = body as {
      messages: Message[];
      conversationId?: string;
    };

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages are required" },
        { status: 400 }
      );
    }

    // Call Gemini API
    const chatResponse = await geminiChat(messages);

    // Execute any function calls the AI requested
    const functionResults = [];
    if (chatResponse.functionCalls && chatResponse.functionCalls.length > 0) {
      // Get user context (we'll need this for executing functions)
      const userId = "demo-user"; // TODO: Get from auth
      let user = await prisma.user.findUnique({
        where: { email: "demo@example.com" },
      });

      if (!user) {
        user = await prisma.user.create({
          data: {
            email: "demo@example.com",
            name: "Demo User",
          },
        });
      }

      // Execute each function call
      for (const functionCall of chatResponse.functionCalls) {
        try {
          const result = await executeFunction(
            functionCall.name,
            functionCall.args,
            { userId: user.id }
          );
          functionResults.push({
            function: functionCall.name,
            result,
          });
        } catch (error) {
          console.error(`Function execution error (${functionCall.name}):`, error);
          functionResults.push({
            function: functionCall.name,
            error: error instanceof Error ? error.message : "Unknown error",
          });
        }
      }
    }

    const assistantResponse = chatResponse.text;

    // Detect if the response contains actionable content
    const detectedAction = detectActionableContent(assistantResponse);

    // Get or create user (reuse from above if function calls were made)
    let user = await prisma.user.findUnique({
      where: { email: "demo@example.com" },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: "demo@example.com",
          name: "Demo User",
        },
      });
    }

    // Create or get conversation
    let conversation;
    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
      });
    }

    if (!conversation) {
      // Generate title from first user message
      const firstUserMessage = messages.find((m) => m.role === "user");
      const title = firstUserMessage
        ? firstUserMessage.content.slice(0, 60)
        : "New Conversation";

      conversation = await prisma.conversation.create({
        data: {
          userId: user.id,
          title,
        },
      });
    }

    // Save the user message to database (if it's new)
    const lastUserMessage = messages[messages.length - 1];
    if (lastUserMessage && lastUserMessage.role === "user") {
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          role: "user",
          content: lastUserMessage.content,
        },
      });
    }

    // Save the assistant message to database
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "assistant",
        content: assistantResponse,
        detectedAction: JSON.stringify(detectedAction),
      },
    });

    return NextResponse.json({
      message: {
        role: "assistant",
        content: assistantResponse,
      },
      detectedAction,
      conversationId: conversation.id,
      functionResults: functionResults.length > 0 ? functionResults : undefined,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to process chat message" },
      { status: 500 }
    );
  }
}
