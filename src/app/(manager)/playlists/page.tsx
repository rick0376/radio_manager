// src/app/(manager)/playlists/page.tsx

import { ListMusic } from "lucide-react";

import {
    hasRadioPermission,
    requirePermission,
} from "@/lib/session";

import { PlaylistsClient } from "./PlaylistsClient";

import styles from "./styles.module.scss";

export default async function Page() {
    const session = await requirePermission(
        "canViewRadioPlaylists",
    );

    const canCreate =
        hasRadioPermission(
            session.user,
            "canCreateRadioPlaylists",
        );

    const canDelete =
        hasRadioPermission(
            session.user,
            "canDeleteRadioPlaylists",
        );

    return (
        <div className={styles.page}>
            <header className={styles.pageHeader}>
                <div className={styles.pageHeaderTop}>
                    <div className={styles.pageHeaderIcon}>
                        <ListMusic size={21} />
                    </div>

                    <h1 className={styles.pageTitle}>
                        Playlists
                    </h1>
                </div>

                <p className={styles.pageSubtitle}>
                    Crie e organize as pastas de programação da rádio
                    sem precisar acessar diretamente o SonicPanel.
                </p>
            </header>

            <PlaylistsClient
                canCreate={canCreate}
                canDelete={canDelete}
            />
        </div>
    );
}