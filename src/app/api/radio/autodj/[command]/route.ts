import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/cookies";
import { validateOnPanel } from "@/lib/panel-api";
import { bridgeFetch } from "@/lib/bridge";

const commands = new Set(["start", "stop", "restart"]);

export async function POST(
  _request: Request,
  context: { params: Promise<{ command: string }> }
) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Não autorizado." },
      { status: 401 }
    );
  }

  const session = await validateOnPanel(token);

  if (!session.allowed || !session.user?.canManageAutoDj) {
    return NextResponse.json(
      { error: "Sem permissão para controlar o AutoDJ." },
      { status: 403 }
    );
  }

  const { command } = await context.params;

  if (!commands.has(command)) {
    return NextResponse.json(
      { error: "Comando inválido." },
      { status: 400 }
    );
  }

  try {
    const response = await bridgeFetch(`/api/autodj/${command}`, {
      method: "POST",
    });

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