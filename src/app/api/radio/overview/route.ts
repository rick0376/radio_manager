import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/cookies";
import { validateOnPanel } from "@/lib/panel-api";
import { bridgeConfigured, bridgeFetch } from "@/lib/bridge";
export async function GET(){const token=(await cookies()).get(SESSION_COOKIE)?.value;if(!token)return NextResponse.json({error:"Não autorizado."},{status:401});const session=await validateOnPanel(token);if(!session.allowed||!session.user?.canAccessRadioManager)return NextResponse.json({error:"Não autorizado."},{status:403});if(!bridgeConfigured())return NextResponse.json({configured:false,autodj:"unknown",playlists:0,tracks:0,message:"A integração FTP/SonicPanel será configurada na próxima etapa."});try{const r=await bridgeFetch("/api/overview");return NextResponse.json(await r.json(),{status:r.status});}catch{return NextResponse.json({configured:true,error:"O serviço da rádio não respondeu."},{status:502});}}
