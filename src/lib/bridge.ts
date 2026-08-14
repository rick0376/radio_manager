// src/lib/bridge.ts

import crypto from "node:crypto";

import { readManagerSession } from "./session";
import type { ManagerUser } from "./types";

type BridgeActor = Pick<
  ManagerUser,
  "id" | "name" | "username"
>;

const bridgeUrl = () =>
  (process.env.RADIO_BRIDGE_URL || "").replace(/\/$/, "");

const secret = () =>
  process.env.RADIO_BRIDGE_SECRET || "";

export function bridgeConfigured() {
  return Boolean(bridgeUrl() && secret());
}

function encodeActor(actor: BridgeActor) {
  return Buffer.from(
    JSON.stringify({
      id: actor.id,
      name: actor.name,
      username: actor.username,
    })
  ).toString("base64url");
}

async function resolveActor(
  providedActor?: BridgeActor
): Promise<BridgeActor | undefined> {
  if (providedActor) {
    return providedActor;
  }

  try {
    const session = await readManagerSession();

    if (!session) {
      return undefined;
    }

    return {
      id: session.user.id,
      name: session.user.name,
      username: session.user.username,
    };
  } catch {
    return undefined;
  }
}

export async function bridgeFetch(
  path: string,
  init: RequestInit = {},
  providedActor?: BridgeActor
) {
  if (!bridgeConfigured()) {
    throw new Error(
      "Serviço de integração da rádio ainda não configurado."
    );
  }

  const method = (init.method || "GET").toUpperCase();
  const timestamp = Date.now().toString();
  const actor = await resolveActor(providedActor);
  const actorHeader = actor ? encodeActor(actor) : "";

  const signatureContent = actorHeader
    ? `${timestamp}.${method}.${path}.${actorHeader}`
    : `${timestamp}.${method}.${path}`;

  const signature = crypto
    .createHmac("sha256", secret())
    .update(signatureContent)
    .digest("hex");

  return fetch(`${bridgeUrl()}${path}`, {
    ...init,
    headers: {
      ...init.headers,
      "x-lhp-timestamp": timestamp,
      "x-lhp-signature": signature,
      ...(actorHeader
        ? {
          "x-lhp-actor": actorHeader,
        }
        : {}),
    },
    cache: "no-store",
  });
}