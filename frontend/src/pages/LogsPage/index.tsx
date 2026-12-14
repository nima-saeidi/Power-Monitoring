import LogsLayout from "@/features/logs/components/LogsLayout";
import LogsOverview from "@/features/logs/components/overview/LogsOverview";
import AuditLogsView from "@/features/logs/components/audit/AuditLogsView";
import CommandLogsView from "@/features/logs/components/commands/CommandLogsView";
import DeviceTestLogsView from "@/features/logs/components/deviceTests/DeviceTestLogsView";

export function LogsOverviewPage() {
  return (
    <LogsLayout>
      <LogsOverview />
    </LogsLayout>
  );
}

export function AuditLogsPage() {
  return (
    <LogsLayout>
      <AuditLogsView />
    </LogsLayout>
  );
}

export function CommandLogsPage() {
  return (
    <LogsLayout>
      <CommandLogsView />
    </LogsLayout>
  );
}

export function DeviceTestLogsPage() {
  return (
    <LogsLayout>
      <DeviceTestLogsView />
    </LogsLayout>
  );
}
