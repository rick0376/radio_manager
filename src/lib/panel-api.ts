// src/lib/panel-api.ts

import type { ManagerSession } from "./types";

const panelUrl = () => (process.env.PANEL_API_URL || "").replace(/\/$/, "");
const appKey = () => process.env.RADIO_MANAGER_APP_KEY || "lhp_radio_manager_2026";

type PanelResponse = Partial<ManagerSession> & { allowed: boolean; error?: string; expiresInSeconds?: number };

async function panelRequest(path: string, init: RequestInit): Promise<PanelResponse> {
  if (!panelUrl()) return { allowed: false, error: "PANEL_API_URL não configurada." };
  try {
    const response = await fetch(`${panelUrl()}${path}`, { ...init, cache: "no-store" });
    const data = (await response.json()) as PanelResponse;
    return { ...data, allowed: response.ok && data.allowed };
  } catch {
    return { allowed: false, error: "Não foi possível conectar ao painel de acesso." };
  }
}

export function loginOnPanel(input: { username: string; password: string; deviceId: string; deviceName: string }) {
  return panelRequest("/api/apk/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appKey: appKey(), ...input }),
  });
}
export function validateOnPanel(accessToken: string, deviceName = "Navegador") {
  return panelRequest("/api/apk/auth/validate", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ deviceName }),
  });
}
