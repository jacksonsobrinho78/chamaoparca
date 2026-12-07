# Protótipo do Chama o Parça

## Link na internet

https://jacksonsobrinho78.github.io/chamaoparca/ (GitHub Pages, repositório público jacksonsobrinho78/chamaoparca).
Para atualizar depois de mudar algum arquivo: `git add -A`, `git commit -m "..."` e `git push` nesta pasta. Leva cerca de 1 minuto para o site mudar.

## Como abrir no computador

1. No computador, abra o PowerShell nesta pasta e rode:
   `python -m http.server 4890 --bind 0.0.0.0`
2. No computador: http://localhost:4890
3. No celular (no **mesmo Wi-Fi** do computador): http://192.168.3.48:4890
   - Se não abrir, o Windows bloqueou. Na primeira vez ele costuma perguntar se libera o Python: marque **Redes privadas** e coloque o Wi-Fi de casa como "Rede privada" nas configurações do Windows.
4. No celular, menu do navegador → **Adicionar à tela inicial**: fica com ícone de app.

## O que dá para testar

- Buscar (ex.: "vazamento", "luz", "faxina") e navegar pelas categorias.
- Abrir um profissional e tocar em **Chamar no WhatsApp** (os números são de exemplo).
- Deixar uma **indicação** com estrelas.
- **Sou profissional**: fazer um cadastro.
- **Painel do dono**: abrir `#/admin` no fim do endereço para aprovar cadastros e ver cliques no WhatsApp.

Tudo que é feito no protótipo fica salvo só no aparelho que está usando.

## Arquivos

- `data.js`: cidades, bairros, categorias e profissionais de exemplo (é aqui que se troca o conteúdo).
- `app.js`: as telas e o funcionamento.
- `style.css`: cores e visual.
