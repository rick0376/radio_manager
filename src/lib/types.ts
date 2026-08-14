// src/lib/types.ts

export type RadioPermission =
  // Acesso geral
  | "canAccessRadioManager"
  | "canViewRadioDashboard"

  // AutoDJ
  | "canManageAutoDj"

  // Biblioteca
  | "canViewRadioLibrary"
  | "canUploadRadioTracks"
  | "canDeleteRadioTracks"

  // Playlists - antigas + novas
  | "canManageRadioPlaylists"
  | "canViewRadioPlaylists"
  | "canCreateRadioPlaylists"
  | "canDeleteRadioPlaylists"

  // Agenda - antigas + novas
  | "canManageRadioSchedules"
  | "canViewRadioSchedules"
  | "canCreateRadioSchedules"
  | "canEditRadioSchedules"
  | "canDeleteRadioSchedules"

  // Intervalos - antigas + novas
  | "canManageRadioIntervals"
  | "canViewRadioIntervals"
  | "canCreateRadioIntervals"
  | "canEditRadioIntervals"
  | "canDeleteRadioIntervals"

  // Configurações
  | "canManageRadioSettings"

  // Histórico
  | "canViewRadioAudit"
  | "canClearRadioAudit";


export type ManagerUser = {
  id: string;
  name: string;
  username: string;
  expiresAt: string | null;
  maxDevices: number;

  // Acesso geral
  canAccessRadioManager: boolean;
  canViewRadioDashboard: boolean;

  // AutoDJ
  canManageAutoDj: boolean;

  // Biblioteca
  canViewRadioLibrary: boolean;
  canUploadRadioTracks: boolean;
  canDeleteRadioTracks: boolean;

  // Playlists
  canManageRadioPlaylists: boolean;

  canViewRadioPlaylists?: boolean;
  canCreateRadioPlaylists?: boolean;
  canDeleteRadioPlaylists?: boolean;

  // Agenda
  canManageRadioSchedules: boolean;

  canViewRadioSchedules?: boolean;
  canCreateRadioSchedules?: boolean;
  canEditRadioSchedules?: boolean;
  canDeleteRadioSchedules?: boolean;

  // Intervalos
  canManageRadioIntervals: boolean;

  canViewRadioIntervals?: boolean;
  canCreateRadioIntervals?: boolean;
  canEditRadioIntervals?: boolean;
  canDeleteRadioIntervals?: boolean;

  // Configurações
  canManageRadioSettings: boolean;

  // Histórico
  canViewRadioAudit: boolean;
  canClearRadioAudit?: boolean;
};


export type ManagerProject = {
  id: string;
  name: string;
  slug: string;
  appKey: string;
};


export type ManagerSession = {
  accessToken: string;
  user: ManagerUser;
  project: ManagerProject;
};