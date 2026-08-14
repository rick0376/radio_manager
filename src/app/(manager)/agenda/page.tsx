// src/app/(manager)/agenda/page.tsx

import {
  hasRadioPermission,
  requirePermission,
} from "@/lib/session";

import AgendaClient from "./AgendaClient";

export default async function Page() {
  const session = await requirePermission(
    "canViewRadioSchedules",
  );

  const canCreate =
    hasRadioPermission(
      session.user,
      "canCreateRadioSchedules",
    );

  const canEdit =
    hasRadioPermission(
      session.user,
      "canEditRadioSchedules",
    );

  const canDelete =
    hasRadioPermission(
      session.user,
      "canDeleteRadioSchedules",
    );

  return (
    <AgendaClient
      canCreate={canCreate}
      canEdit={canEdit}
      canDelete={canDelete}
    />
  );
}