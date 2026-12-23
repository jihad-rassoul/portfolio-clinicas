# Portfólio de clínicas — landing pages com agendamento

Modelos de landing page para clínicas, criados por **Jihad Rassoul** como portfólio de prospecção.
**Todas as clínicas, profissionais e textos são fictícios**, rotulados como demonstração. Nenhum depoimento, avaliação, paciente ou resultado inventado.

## Modelos

| Modelo | Pasta | Destaques |
|---|---|---|
| Clínica odontológica | `clinica-odontologica/` | Agendamento por especialidade/profissional, busca e filtro de serviços |
| Clínica médica e exames | `clinica-medica/` | Consultas/laboratório, filtro por categoria, resumo antes do WhatsApp |
| Estética e dermatologia | `clinica-estetica/` | Identidade premium, tratamentos filtráveis, validação completa |

A página `index.html` na raiz apresenta os três modelos, compara os recursos e mostra a oferta:
prévia grátis em 48h, R$ 690 ou 3x de R$ 250, manutenção opcional de R$ 99/mês,
suporte após 18h em dias úteis e fim de semana. Contato: WhatsApp (11) 99183-6260 · jihadrassoul639@gmail.com.

## Funcionalidades (JavaScript puro, sem framework)

- **Agendamento simulado:** escolha de especialidade → profissionais filtrados → calendário de 7 dias
  gerado dinamicamente (domingo fechado, como exemplo) → horários com disponibilidade simulada
  determinística por data/profissional → validação de nome e WhatsApp → resumo da solicitação →
  botão que abre o WhatsApp com a mensagem pronta. Nada é enviado sem o clique do usuário.
- **Busca e filtro em tempo real** de serviços, com normalização de acentos e chips de categoria.
- **FAQ em acordeão** acessível (`details/summary`), **menu mobile** com `aria-expanded`,
  animações de entrada com `IntersectionObserver` respeitando `prefers-reduced-motion`.

## Arquitetura do JS (para explicar em entrevista/prospecção)

Cada modelo tem um `app.js` dividido em duas partes:

1. **Lógica pura** (sem DOM, testável em Node): `gerarDias`, `gerarHorarios` (determinístico:
   mesma data + profissional = mesmos horários livres/ocupados de exemplo), `validarNome`,
   `validarWhats` e `montarMensagem` (monta o texto e aplica `encodeURIComponent`).
2. **Interface**: um objeto `estado` guarda dia/horário escolhidos; funções de renderização
   (`renderDias`, `renderHorarios`, `atualizarProfissionais`) redesenham só a parte afetada
   quando o usuário muda especialidade, profissional ou dia. O filtro combina termo de busca
   (sem acento) + categoria ativa. Erros de validação aparecem em região `role="alert"`.

Os profissionais de cada especialidade ficam em JSON no atributo `data-profissionais` do
formulário — trocar a clínica real é trocar esse dado, sem mexer na lógica.

## Como rodar

- Abrir `index.html` no navegador, ou
- Publicar no GitHub Pages (Settings → Pages → branch `main`, pasta raiz) e compartilhar o link.
- Testes da lógica: `node test.js` (requer Node; valida dias, horários, validações e mensagem).

## Tecnologias

HTML semântico e acessível (skip link, foco visível, aria), CSS responsivo com variáveis
por identidade visual, JavaScript puro. Sem framework, sem dependência externa, sem imagens
obrigatórias (gradientes e ícones em texto).
