// src/app/(operator)/operador/playlists/page.tsx

import {
    hasRadioPermission,
    requirePermission,
} from "@/lib/session";

import OperatorPlaylistsClient from "./OperatorPlaylistsClient";

export default async function Page() {
    const session = await requirePermission(
        "canViewRadioPlaylists",
    );

    const canCreate = hasRadioPermission(
        session.user,
        "canCreateRadioPlaylists",
    );

    const canDelete = hasRadioPermission(
        session.user,
        "canDeleteRadioPlaylists",
    );

    return (
        <OperatorPlaylistsClient
            canCreate={canCreate}
            canDelete={canDelete}
        />
    );
}