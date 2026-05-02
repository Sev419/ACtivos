import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: string;
  sender: "bot" | "user";
  time?: string;
}

export function MessageBubble({ message, sender, time }: MessageBubbleProps) {
  const isBot = sender === "bot";
  
  return (
    <div className={cn("flex w-full mt-4 space-x-3 max-w-full", isBot ? "justify-start" : "justify-end")}>
      {isBot && (
        <div className="flex-shrink-0 mt-auto mb-1 rounded-full bg-slate-900 h-8 w-8 flex items-center justify-center">
          <span className="text-white text-xs font-bold">🤖</span>
        </div>
      )}
      
      <div className="flex flex-col">
        <div 
          className={cn(
            "p-3 rounded-2xl max-w-[280px] sm:max-w-md text-sm shadow-sm",
            isBot 
              ? "bg-slate-100 text-slate-800 rounded-bl-sm" 
              : "bg-slate-900 text-slate-50 rounded-br-sm"
          )}
        >
          {message}
        </div>
        {time && (
          <span className={cn("text-[10px] text-slate-400 mt-1", isBot ? "ml-1" : "mr-1 self-end")}>
            {time}
          </span>
        )}
      </div>
    </div>
  );
}
