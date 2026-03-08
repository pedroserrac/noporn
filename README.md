# Recomeço+

App **web/PWA** para apoiar pessoas que desejam parar o consumo de pornografia.

## O que está pronto para uso

- Progresso diário com streak, hábitos e diário.
- Registro de vontade + modo foco de 3 minutos.
- Centro de proteção com consentimento (blocklist personalizada + exportação).
- Biblioteca científica audiovisual com **atualização contínua** (busca automática em fonte aberta + fallback confiável).
- Identidade visual aplicada (logo, paleta e tipografia).
- PWA com `manifest` e `service-worker` para instalação no celular/computador.

## Testar no computador

```bash
python3 -m http.server 4173
```

Abra `http://localhost:4173`.

## Testar no smartphone

1. Conecte o celular e o computador na mesma rede.
2. Descubra o IP local do computador (ex.: `192.168.0.10`).
3. No celular, abra `http://SEU_IP:4173`.
4. No navegador do celular, use **Adicionar à tela inicial** para instalar como app.

## APK

Neste ambiente não foi possível gerar APK nativo (SDK/gradle indisponíveis), mas o app já está pronto como PWA instalável em Android e iOS.
Para APK futuro, você pode empacotar este PWA via PWABuilder ou Capacitor.

## Vídeo institucional

- Estrutura visual e roteiro em `promo/video-institucional.html` e `promo/roteiro-video-institucional.md`.
- Observação: a geração de MP4 automática exige encoder de vídeo disponível no sistema.
