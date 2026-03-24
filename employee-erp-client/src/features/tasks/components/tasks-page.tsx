import { PageHeader } from "@/shared/components/page-header";

export default function TasksPage() {
  return (
    <div className="flex flex-col gap-4 pb-4 md:gap-6 md:pb-6">
      <PageHeader 
        title="Task Management" 
        description="Create, assign, and monitor tasks to ensure team productivity and project success." 
      />
      <div className="px-4 lg:px-6">
        {/* Task board here */}
      </div>
    </div>
  );
}
