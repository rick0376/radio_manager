// src/app/api/radio/schedules/route.ts

import { NextResponse } from "next/server";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

/* =========================================================
   LISTAR AGENDAMENTOS
========================================================= */

export async function GET() {
  const authorization =
    await authorizeApi(
      "canViewRadioSchedules",
    );

  if (!authorization.ok) {
    return NextResponse.json(
      {
        error:
          authorization.error,
      },
      {
        status:
          authorization.status,
      },
    );
  }

  try {
    const response =
      await bridgeFetch(
        "/api/schedules",
      );

    const data =
      await response.json();

    return NextResponse.json(
      data,
      {
        status:
          response.status,
      },
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "O serviço da rádio não respondeu.",
      },
      {
        status: 502,
      },
    );
  }
}

/* =========================================================
   CRIAR AGENDAMENTO
========================================================= */

export async function POST(
  request: Request,
) {
  const authorization =
    await authorizeApi(
      "canCreateRadioSchedules",
    );

  if (!authorization.ok) {
    return NextResponse.json(
      {
        error:
          authorization.error,
      },
      {
        status:
          authorization.status,
      },
    );
  }

  try {
    const body =
      await request.json();

    const response =
      await bridgeFetch(
        "/api/schedules",
        {
          method: "POST",

          headers: {
            "content-type":
              "application/json",
          },

          body:
            JSON.stringify(body),
        },
      );

    const responseText =
      await response.text();

    let data:
      Record<string, unknown>;

    try {
      data =
        JSON.parse(
          responseText,
        ) as Record<
          string,
          unknown
        >;
    } catch {
      data = {
        error:
          responseText.trim() ||
          `O Bridge respondeu HTTP ${response.status}.`,
      };
    }

    return NextResponse.json(
      data,
      {
        status:
          response.status,
      },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível criar o agendamento.",
      },
      {
        status: 502,
      },
    );
  }
}