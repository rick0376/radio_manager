// src/app/api/radio/schedules/check/route.ts

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/cookies";
import { validateOnPanel } from "@/lib/panel-api";
import { bridgeFetch } from "@/lib/bridge";

export async function GET() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Não autorizado." },
      { status: 401 }
    );
  }

  const session = await validateOnPanel(token);

  if (!session.allowed || !session.user?.canAccessRadioManager) {
    return NextResponse.json(
      { error: "Não autorizado." },
      { status: 403 }
    );
  }

  try {
    const response = await bridgeFetch("/api/schedules/check");
    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { error: "O serviço da rádio não respondeu." },
      { status: 502 }
    );
  }
}