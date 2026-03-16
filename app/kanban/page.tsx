import { KanbanBoardView } from "@/components/kanban-board-view";
import { listAnomalies } from "@/lib/anomalies";

export const dynamic = "force-dynamic";

export default async function KanbanPage() {
  try {
    const initialPayload = await listAnomalies({
      sort: "days_overdue"
    });

    return <KanbanBoardView initialData={initialPayload.data} />;
  } catch (error) {
    console.error("Failed to load kanban page", error);

    return (
      <KanbanBoardView
        initialData={[]}
        initialError="The anomaly database is still being prepared. Refresh in a moment or check the deployment database settings."
      />
    );
  }
}
