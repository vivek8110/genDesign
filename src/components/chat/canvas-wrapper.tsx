"use client";

import { useState, useEffect } from "react";
import CanvasArea from "./canvas-area";
import { ChatMessage } from "@/types/chat";

interface CanvasWrapperProps {
  messages: ChatMessage[];
  className?: string;
}

export default function CanvasWrapper({ messages, className }: CanvasWrapperProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className={`relative w-full h-full bg-muted/20 overflow-hidden flex items-center justify-center ${className || ''}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading canvas...</p>
        </div>
      </div>
    );
  }

  return <CanvasArea messages={messages} className={className} />;
}
