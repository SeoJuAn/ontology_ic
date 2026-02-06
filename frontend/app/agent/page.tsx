"use client";

import { useState, useRef } from "react";
import { Sidebar } from "@/components/platform/sidebar";
import { Header } from "@/components/platform/header";
import { AgentChat } from "@/components/agent/agent-chat";
import { AgentContext } from "@/components/agent/agent-context";
import { AgentTools } from "@/components/agent/agent-tools";
import { demoRCMs, demoSamples } from "@/lib/demo-data";
import { agentAPI } from "@/lib/api";
import type { AgentMessage } from "@/lib/ontology-types";

// Initial welcome message
const initialMessages: AgentMessage[] = [
  {
    id: "msg-welcome",
    role: "assistant",
    content: `Welcome to the Ontology-aware Internal Control Assistant.

I can help you with:
- Analyzing evidence documents
- Checking control test status
- Identifying risks and their relationships
- Navigating the ontology graph

Select an RCM context from the right panel, then ask me anything about your internal controls.`,
    timestamp: new Date().toISOString(),
  },
];

interface AgentChatResponse {
  message: string;
  conversationId: string;
  graphContext?: {
    nodesTraversed: string[];
    relevantNodes: Array<{ id: string; type: string; label: string }>;
  };
}

export default function AgentPage() {
  const [messages, setMessages] = useState<AgentMessage[]>(initialMessages);
  const [selectedRCM, setSelectedRCM] = useState(demoRCMs[0].id);
  const [isTyping, setIsTyping] = useState(false);
  const conversationIdRef = useRef<string | undefined>(undefined);

  const handleSendMessage = async (content: string) => {
    const userMessage: AgentMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      // Call backend API with context
      const context = {
        selectedRCM,
        // Could add more context here like selected nodes, etc.
      };
      
      const response = await agentAPI.chat(
        content,
        context,
        conversationIdRef.current
      ) as AgentChatResponse;

      // Store conversation ID for continuity
      if (response.conversationId) {
        conversationIdRef.current = response.conversationId;
      }

      const assistantMessage: AgentMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: response.message,
        timestamp: new Date().toISOString(),
        // Include graph context if returned by API
        ...(response.graphContext && {
          graphUpdates: {
            nodesCreated: [],
            edgesCreated: [],
            nodesUpdated: response.graphContext.nodesTraversed || [],
          },
        }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Agent chat error:", error);
      
      // Fallback to demo response on error
      const assistantMessage: AgentMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: `I apologize, but I encountered an error connecting to the backend service.

**Error:** ${error instanceof Error ? error.message : "Unknown error"}

Please ensure the backend server is running at http://localhost:8000.

In the meantime, here's a demo response:

${generateDemoResponse(content)}`,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  // Clear conversation history
  const handleClearHistory = async () => {
    if (conversationIdRef.current) {
      try {
        await agentAPI.clearHistory(conversationIdRef.current);
      } catch (error) {
        console.error("Failed to clear history:", error);
      }
    }
    conversationIdRef.current = undefined;
    setMessages(initialMessages);
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-[240px] transition-[padding] duration-200">
        <Header
          title="AI Agent"
          subtitle="Ontology-aware Internal Control Assistant"
        />

        <div className="h-[calc(100vh-3.5rem)] flex">
          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col">
            <AgentChat
              messages={messages}
              onSendMessage={handleSendMessage}
              isTyping={isTyping}
            />
          </div>

          {/* Right Sidebar - Context & Tools */}
          <div className="w-72 border-l border-border flex flex-col bg-card/50">
            <AgentContext
              selectedRCM={selectedRCM}
              onRCMChange={setSelectedRCM}
              rcms={demoRCMs}
              samples={demoSamples}
            />
            <AgentTools />
          </div>
        </div>
      </main>
    </div>
  );
}

function generateDemoResponse(input: string): string {
  const lowerInput = input.toLowerCase();

  if (lowerInput.includes("증빙") || lowerInput.includes("evidence")) {
    return `Starting evidence document analysis.

**Target**: Uploaded document
**Related RCM**: RCM-AR-001

Analysis Results:
- Document Type: PDF
- Required Items: Checking
- Signature/Approval: Required

Let me know if you need additional information.`;
  }

  if (lowerInput.includes("현황") || lowerInput.includes("status")) {
    return `Current internal control test status:

| RCM | Progress | Status |
|-----|----------|--------|
| RCM-AR-001 | 72% | In Progress |
| RCM-PO-001 | 100% | Complete |
| RCM-INV-001 | 0% | Pending |
| RCM-AR-002 | 100% | Complete |

Overall completion rate is 68%. Inventory audit for RCM-INV-001 is scheduled with deadline 2025-01-15.`;
  }

  if (lowerInput.includes("리스크") || lowerInput.includes("risk")) {
    return `Current High risk items identified:

1. **Long-term AR Bad Debt Risk** (RCM-AR-001)
   - Likelihood: Medium
   - Impact: High
   - Control Effectiveness: 85%

2. **Improper AR Valuation** (RCM-AR-002)
   - Likelihood: Low
   - Impact: High
   - Control Effectiveness: 90%

Would you like to view relationships in the ontology graph?`;
  }

  return `Understood.

Analyzing your request based on the current ontology context.

**Related Nodes:**
- Process: Accounts Receivable Collection
- RCM: RCM-AR-001
- Control: 30-day overdue AR review

Let me know if you need additional assistance.`;
}
