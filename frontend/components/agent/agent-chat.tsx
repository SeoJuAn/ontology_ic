"use client";

import React, { useState, useRef, useEffect } from "react";
import type { AgentMessage } from "@/lib/ontology-types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Send, User, Bot, Paperclip, Sparkles, Loader2, Network } from "lucide-react";

interface AgentChatProps {
  messages: AgentMessage[];
  onSendMessage: (content: string) => void;
  isTyping: boolean;
}

export function AgentChat({
  messages,
  onSendMessage,
  isTyping,
}: AgentChatProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSubmit = () => {
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {isTyping && (
          <div className="flex items-start gap-2">
            <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
              <Bot className="w-3.5 h-3.5 text-foreground" />
            </div>
            <div className="rounded-lg px-3 py-2 bg-secondary border border-border">
              <div className="flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  Analyzing...
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border">
        {/* Quick Actions */}
        <div className="flex items-center gap-2 mb-2">
          <QuickAction icon={Network} label="Show Graph" />
          <QuickAction icon={Sparkles} label="Analyze" />
        </div>

        {/* Input */}
        <div className="flex items-end gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <Paperclip className="w-4 h-4" />
          </Button>

          <div className="flex-1 relative">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about controls, risks, or evidence..."
              className="min-h-[40px] max-h-[120px] resize-none text-sm bg-secondary/50 border-border"
              rows={1}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!input.trim() || isTyping}
            size="icon"
            className="h-8 w-8"
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>

        <p className="text-[10px] text-muted-foreground mt-2 text-center">
          Agent understands your ontology context
        </p>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: AgentMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex items-start gap-2", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0",
          isUser ? "bg-primary" : "bg-secondary"
        )}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5 text-primary-foreground" />
        ) : (
          <Bot className="w-3.5 h-3.5 text-foreground" />
        )}
      </div>

      <div
        className={cn(
          "max-w-[80%] rounded-lg px-3 py-2",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-secondary border border-border"
        )}
      >
        <div className="text-sm whitespace-pre-wrap">
          {message.content.split("\n").map((line, i) => {
            if (line.startsWith("**") && line.endsWith("**")) {
              return (
                <p key={i} className="font-semibold my-0.5">
                  {line.replace(/\*\*/g, "")}
                </p>
              );
            }
            if (line.startsWith("|")) {
              return (
                <p key={i} className="font-mono text-[11px] my-0.5">
                  {line}
                </p>
              );
            }
            if (line.startsWith("- ") || line.startsWith("* ")) {
              return (
                <p key={i} className="pl-3 my-0.5">
                  {line}
                </p>
              );
            }
            if (/^\d+\./.test(line)) {
              return (
                <p key={i} className="pl-3 my-0.5">
                  {line}
                </p>
              );
            }
            return (
              <p key={i} className={line.trim() ? "my-0.5" : "my-1"}>
                {line || " "}
              </p>
            );
          })}
        </div>

        <p
          className={cn(
            "text-[10px] mt-1.5",
            isUser ? "text-primary-foreground/60" : "text-muted-foreground"
          )}
        >
          {new Date(message.timestamp).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
}

function QuickAction({
  icon: Icon,
  label,
}: {
  icon: typeof Network;
  label: string;
}) {
  return (
    <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary/50 hover:bg-secondary text-[11px] text-muted-foreground hover:text-foreground transition-colors border border-border">
      <Icon className="w-3 h-3" />
      {label}
    </button>
  );
}
