// src/app/(manager)/configuracoes/page.tsx

import { requirePermission } from "@/lib/session";

import SettingsClient from "./SettingsClient";

export default async function Page() {
    await requirePermission(
        "canManageRadioSettings",
    );

    return <SettingsClient />;
}