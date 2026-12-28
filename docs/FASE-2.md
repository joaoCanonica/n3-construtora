# Fase 2: o que fica para depois

Nada daqui está no site. É o escopo para orçar e decidir com a N3.

## Portal do comprador

- Login de quem comprou, criado pela N3. Não há cadastro aberto.
- Fotos da unidade dele, por data.
- Documentos: contrato, memorial, planta, manual do proprietário.
- Chamados depois da entrega: descrição, foto, situação e resposta da N3.

## Área do corretor com login

- Entrada só para corretor aprovado pela N3, com CRECI conferido.
- Disponibilidade e preço das unidades.
- Reserva com prazo. A N3 aprova, e a reserva vencida volta sozinha para disponível.
- Histórico de indicações: hoje o "Indicado por" vai na mensagem do WhatsApp e não fica registrado.

## Decidir antes de começar

1. Quem na N3 atualiza unidades, fotos e chamados, e com que frequência.
2. Regra de reserva: prazo, quantas por corretor e o que acontece com dois pedidos para a mesma unidade.
3. Regra de comissão quando o cliente chega por dois corretores.
4. Prazo de resposta dos chamados. Está ligado à resposta sobre assistência em `src/config/perguntas.ts`.
5. Por quanto tempo guardar documentos e dados pessoais (LGPD).

## O que muda na técnica

- Banco de dados com regra de acesso por pessoa, login e armazenamento privado de arquivos.
- O site público continua estático. O portal fica em rota própria, fora do Google.
- Custo mensal novo e alguém responsável por acesso e cópia de segurança.

Versão em espanhol também é fase 2 e depende do aval da N3.
