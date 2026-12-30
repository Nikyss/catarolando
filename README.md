# Cantarolando

Extensão do Chrome que descobre músicas quando você canta ou cantarola.

## Como funciona

- **Letra:** o reconhecimento de voz do Chrome transforma o canto em texto, e o YouTube encontra a música.
- **Melodia:** o áudio vai para o ACRCloud, que reconhece gravações e cantarolados.

## Rodar

1. Copie `.env.example` para `.env` e preencha as chaves.
2. `npm install`
3. `npm run build`
4. Em `chrome://extensions`, ative o modo do desenvolvedor e carregue a pasta `dist` sem compactação.

As chaves do `.env` entram no build. Não publique a extensão assim: passe as chamadas por um servidor antes.

A versão original de 2024 está em `versao-2024`.
