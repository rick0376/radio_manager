# LHP Radio Manager

Painel web instalável (PWA) para gerenciamento de rádio, com login, validade, dispositivos e permissões controlados pelo painel LHP.

## Primeira implantação

1. No painel LHP, aplique a atualização de permissões e crie o projeto `LHP Radio Manager` com App Key `lhp_radio_manager_2026`.
2. Copie `.env.example` para `.env.local` e configure `PANEL_API_URL`.
3. Execute `npm install`, `npm run lint` e `npm run build`.
4. Publique na Vercel e cadastre as mesmas variáveis no projeto.

A primeira versão entrega autenticação centralizada, PWA, rotas protegidas e telas por permissão. A integração FTP fica isolada atrás de `RADIO_BRIDGE_URL`, sem expor a senha do SonicPanel no navegador.
