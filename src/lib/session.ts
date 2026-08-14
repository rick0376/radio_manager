// src/lib/session.ts

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SESSION_COOKIE } from "./cookies";
import { validateOnPanel } from "./panel-api";

import type {
  ManagerSession,
  ManagerUser,
  RadioPermission,
} from "./types";

/* =========================================================
   COMPATIBILIDADE COM PERMISSÕES ANTIGAS
========================================================= */

const LEGACY_PERMISSION_FALLBACK: Partial<
  Record<RadioPermission, RadioPermission>
> = {
  // Playlists
  canViewRadioPlaylists:
    "canManageRadioPlaylists",

  canCreateRadioPlaylists:
    "canManageRadioPlaylists",

  canDeleteRadioPlaylists:
    "canManageRadioPlaylists",

  // Agenda
  canViewRadioSchedules:
    "canManageRadioSchedules",

  canCreateRadioSchedules:
    "canManageRadioSchedules",

  canEditRadioSchedules:
    "canManageRadioSchedules",

  canDeleteRadioSchedules:
    "canManageRadioSchedules",

  // Intervalos
  canViewRadioIntervals:
    "canManageRadioIntervals",

  canCreateRadioIntervals:
    "canManageRadioIntervals",

  canEditRadioIntervals:
    "canManageRadioIntervals",

  canDeleteRadioIntervals:
    "canManageRadioIntervals",

  // Histórico
  canClearRadioAudit:
    "canViewRadioAudit",
};

/* =========================================================
   VERIFICA PERMISSÃO
========================================================= */

export function hasRadioPermission(
  user: ManagerUser,
  permission: RadioPermission,
) {
  const directPermission =
    user[permission];

  /*
   * Se a nova permissão já veio explicitamente
   * como true ou false do Painel LHP, ela tem prioridade.
   */
  if (
    typeof directPermission ===
    "boolean"
  ) {
    return directPermission;
  }

  /*
   * Durante a migração, se a nova permissão
   * ainda não existir, utiliza a permissão antiga
   * correspondente.
   */
  const legacyPermission =
    LEGACY_PERMISSION_FALLBACK[
    permission
    ];

  if (!legacyPermission) {
    return false;
  }

  return Boolean(
    user[legacyPermission],
  );
}

/* =========================================================
   LÊ SESSÃO
========================================================= */

export async function readManagerSession(): Promise<ManagerSession | null> {
  const cookieStore =
    await cookies();

  const token =
    cookieStore.get(
      SESSION_COOKIE,
    )?.value;

  if (!token) {
    return null;
  }

  const response =
    await validateOnPanel(
      token,
    );

  if (
    !response.allowed ||
    !response.user ||
    !response.project
  ) {
    return null;
  }

  return {
    accessToken:
      response.accessToken ||
      token,

    user: response.user,

    project: response.project,
  };
}

/* =========================================================
   EXIGE LOGIN NO RADIO MANAGER
========================================================= */

export async function requireManagerSession() {
  const session =
    await readManagerSession();

  if (
    !session ||
    !session.user
      .canAccessRadioManager
  ) {
    redirect("/login");
  }

  return session;
}

/* =========================================================
   EXIGE PERMISSÃO
========================================================= */

export async function requirePermission(
  permission: RadioPermission,
) {
  const session =
    await requireManagerSession();

  if (
    !hasRadioPermission(
      session.user,
      permission,
    )
  ) {
    redirect(
      "/sem-permissao",
    );
  }

  return session;
}