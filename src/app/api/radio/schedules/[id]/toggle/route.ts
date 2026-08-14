// src/app/api/radio/schedules/[id]/toggle/route.ts

import { NextResponse } from "next/server";

import { authorizeApi } from "@/lib/api-auth";
import { bridgeFetch } from "@/lib/bridge";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/* =========================================================
   ATIVAR / DESATIVAR AGENDAMENTO
========================================================= */

export async function POST(
  request: Request,
  context: RouteContext,
) {
  const authorization =
    await authorizeApi(
      "canEditRadioSchedules",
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
    const { id } =
      await context.params;

    const body =
      await request.json();

    const response =
      await bridgeFetch(
        `/api/schedules/${encodeURIComponent(
          id,
        )}/toggle`,
        {
          method: "POST",

          headers: {
            "content-type":
              "application/json",
          },

          body:
            JSON.stringify({
              active:
                Boolean(
                  body.active,
                ),
            }),
        },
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
          "Não foi possível alterar o agendamento.",
      },
      {
        status: 502,
      },
    );
  }
}