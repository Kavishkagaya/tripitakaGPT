import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface MessageProps {
  role: "user" | "assistant";
  content: string;
  isLoading?: boolean;
}

export function Message({ role, content, isLoading }: MessageProps) {
  const isAssistant = role === "assistant";

  return (
    <div
      className={cn("flex gap-3 py-4 px-4", isAssistant && "bg-slate-50 dark:bg-slate-900")}
    >
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarFallback>{isAssistant ? "AI" : "You"}</AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-2">
        <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {isAssistant ? "Assistant" : "You"}
        </div>
        <div className={cn(
          "text-sm leading-7 whitespace-pre-wrap",
          !isAssistant && "text-slate-900 dark:text-slate-100"
        )}>
          {content}
          {isLoading && <span className="animate-pulse">▌</span>}
        </div>
      </div>
    </div>
  );
}
