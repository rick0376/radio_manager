# Guia de implantação — LHP Radio Manager

## Ordem correta

1. Atualizar o Painel LHP com o pacote `LHP_Painel_Acesso_Radio_Manager_v3`.
2. Aplicar a migração do banco.
3. Criar um projeto no painel:
   - Nome: `LHP Radio Manager`
   - Slug: `lhp-radio-manager`
   - App Key: `lhp_radio_manager_2026`
4. Criar um usuário nesse projeto e liberar as permissões desejadas.
5. Publicar `LHP_Radio_Manager` na Vercel com:
   - `PANEL_API_URL`
   - `RADIO_MANAGER_APP_KEY=lhp_radio_manager_2026`
6. Testar login, instalação PWA e bloqueio de rotas.
7. Hospedar `LHP_Radio_Bridge` fora da Vercel e configurar FTP.
8. Adicionar na Vercel:
   - `RADIO_BRIDGE_URL`
   - `RADIO_BRIDGE_SECRET`

## Segurança

- A senha FTP/SonicPanel fica somente no Radio Bridge.
- O navegador nunca recebe a senha administrativa da rádio.
- O Radio Manager usa cookie HttpOnly.
- Cada rota e API consulta as permissões do Painel LHP.
- O dispositivo/navegador conta no limite de dispositivos do usuário.

## Permissões independentes

- Acessar o Radio Manager
- Ver painel/status
- Controlar AutoDJ
- Ver biblioteca
- Enviar/substituir músicas
- Excluir músicas
- Gerenciar playlists
- Gerenciar agenda
- Gerenciar intervalos/vinhetas
- Alterar configurações
- Ver histórico
