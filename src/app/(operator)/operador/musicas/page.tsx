// src/app/(operator)/operador/musicas/page.tsx

import {
    hasRadioPermission,
    requirePermission,
} from "@/lib/session";

import OperatorMusicClient from "./OperatorMusicClient";

export default async function Page() {
    const session = await requirePermission(
        "canViewRadioLibrary",
    );

    const canUpload = hasRadioPermission(
        session.user,
        "canUploadRadioTracks",
    );

    const canDeleteTracks = hasRadioPermission(
        session.user,
        "canDeleteRadioTracks",
    );

    return (
        <OperatorMusicClient
            canUpload={canUpload}
            canDeleteTracks={canDeleteTracks}
        />
    );
}