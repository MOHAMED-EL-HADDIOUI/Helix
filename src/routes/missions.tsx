import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/missions")({
  component: MissionsLayout,
});

function MissionsLayout() {
  return <Outlet />;
}
