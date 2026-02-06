"use client";

import { cn } from "@/lib/utils";
import {
  FileText,
  CheckCircle,
  AlertCircle,
  Upload,
  UserCheck,
} from "lucide-react";

const activities = [
  {
    id: 1,
    type: "upload",
    message: "Evidence document uploaded",
    detail: "AR_Review_Report_202412.pdf",
    time: "5m ago",
    icon: Upload,
  },
  {
    id: 2,
    type: "approve",
    message: "Test result approved",
    detail: "RCM-PO-001 - Pass",
    time: "1h ago",
    icon: CheckCircle,
  },
  {
    id: 3,
    type: "alert",
    message: "Test deadline approaching",
    detail: "RCM-INV-001 - Due: Jan 15",
    time: "2h ago",
    icon: AlertCircle,
  },
  {
    id: 4,
    type: "assign",
    message: "New sample assigned",
    detail: "RCM-AR-001 - Sample #19",
    time: "3h ago",
    icon: UserCheck,
  },
  {
    id: 5,
    type: "create",
    message: "New RCM registered",
    detail: "RCM-AR-003 - Weekly AR Review",
    time: "Yesterday",
    icon: FileText,
  },
];

export function RecentActivity() {
  return (
    <div className="divide-y divide-border">
      {activities.map((activity) => (
        <div
          key={activity.id}
          className="flex items-start gap-3 px-4 py-3 hover:bg-accent/30 transition-colors cursor-pointer"
        >
          <div className="mt-0.5 text-muted-foreground">
            <activity.icon className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-foreground">{activity.message}</p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {activity.detail}
            </p>
          </div>
          <span className="text-[11px] text-muted-foreground whitespace-nowrap">
            {activity.time}
          </span>
        </div>
      ))}
    </div>
  );
}
