# PRD — Painel de Clima
**Versão:** 1.0  
**Data:** 15 de março de 2026  
**Status:** Aprovado para desenvolvimento

---

## 1. Visão do Produto

Aplicação web para consulta de clima em tempo real. O usuário digita o nome de uma cidade — ou autoriza o acesso à sua localização — e visualiza as condições meteorológicas atuais com clareza, rapidez e personalidade.

O diferencial não é só mostrar temperatura: é fazer o usuário sentir que o produto entende o dia que ele vai ter.

---

## 2. Problema que resolve

Aplicativos de clima existentes entregam dados brutos sem contexto humano. O usuário precisa interpretar sozinho o que "15°C e 80% de umidade" significa para a sua rotina. Este produto traduz dados meteorológicos em informações práticas e com personalidade, reduzindo o esforço cognitivo de quem só quer saber **o que vestir** ou **se vai chover no almoço**.

---

## 3. Público-alvo

Usuário brasileiro, adulto, que acessa pelo navegador (celular ou computador) e quer saber o clima de qualquer cidade de forma rápida, sem instalar aplicativo.

---

## 4. Objetivos do Produto

| Objetivo | Como medir |
|---|---|
| Resposta rápida | Dados exibidos em menos de 2 segundos após a busca |
| Informação completa | Pelo menos 8 indicadores meteorológicos visíveis |
| Experiência memorável | Pelo menos 1 feature de personalidade ativa por consulta |
| Acesso universal | Interface funcional em celulares e computadores |
| Qualidade técnica | Cobertura de testes ≥ 80% nas funcionalidades principais |

---

## 5. Jornada do Usuário

```
Usuário abre o app
    ↓
[Idle] Tela de boas-vindas com campo de busca
    ↓ (opção A) digita cidade + Enter
    ↓ (opção B) autoriza geolocalização → cidade detectada automaticamente
    ↓
[Loading] Indicador visual de carregamento
    ↓
[Sucesso] Painel completo com clima atual + previsão
    ↓
Usuário lê dados, vê personalidade do clima, troca de cidade se quiser
```

Em caso de falha (cidade não encontrada, sem internet): mensagem de erro clara e não-intrusiva, sem bloquear a interface.

---

## 6. Funcionalidades

### 6.1 Busca de Cidade

- Campo de texto central e destacado
- Busca ativada pelo teclado (Enter) ou clique no botão
- Histórico das últimas 5 cidades buscadas, acessível como atalhos clicáveis
- Histórico persiste entre sessões (sem necessidade de login)

### 6.2 Detecção Automática de Localização

- Ao abrir o app, solicita permissão de geolocalização ao navegador
- Se aprovada: carrega automaticamente o clima da cidade do usuário
- Se negada ou indisponível: abre normalmente em estado de busca, sem mensagem de erro

### 6.3 Painel de Clima Atual

Exibe, de forma hierárquica e visualmente clara:

| Dado | Descrição |
|---|---|
| Temperatura atual | Destaque visual principal |
| Sensação térmica | Complemento imediato à temperatura |
| Condição do tempo | Descrição em português + ícone animado |
| Umidade relativa | Percentual |
| Velocidade do vento | Com indicação de direção |
| Precipitação | Volume atual em mm |
| Índice UV | Com nível de risco (baixo/moderado/alto/extremo) |
| Período do dia | Badge "Dia ☀️" ou "Noite 🌙" |

### 6.4 Previsão para as Próximas 12 Horas

- Carrossel horizontal deslizável
- Temperatura por hora com ícone de condição
- Probabilidade de precipitação por hora

### 6.5 Previsão para os Próximos 5 Dias

- Um card por dia com: ícone do clima, temperatura máxima e mínima
- Leitura rápida sem precisar rolar a tela

### 6.6 Unidades Configuráveis

- Toggle visível para alternar entre **°C / °F**
- Toggle visível para alternar entre **km/h / mph**
- Preferência salva para a próxima visita

---

## 7. Features de Personalidade ("Camada LOL")

Exibidas abaixo do painel principal, de forma leve e opcional — podem ser ignoradas sem prejudicar o uso core.

| Feature | O que faz |
|---|---|
| 🍖 **Churrascômetro** | Barra de "aptidão para churrasco" de 0 a 100%, calculada com temperatura, chuva e UV |
| 👗 **Roupa do Dia** | Sugere o que vestir com base na temperatura real + sensação térmica |
| ☔ **Alerta do Almoço** | Avisa se vai chover entre 11h e 14h no horário local |
| 😈 **Mood do Clima** | Frase com personalidade (leve sarcasmo) sobre o clima do dia |
| 🌡️ **Queimômetro UV** | Estima em quantos minutos a pele começa a queimar sem protetor solar |

---

## 8. Experiência Visual e de Interação

### Identidade visual adaptativa
- O fundo da tela muda de acordo com a temperatura: tons frios para baixas temperaturas, tons quentes para altas
- Transição suave ao trocar de cidade ou estado

### Tipografia com hierarquia clara
- Temperatura principal: fonte com personalidade, tamanho grande
- Dados secundários: fonte legível, tamanho menor, sem competir com o destaque

### Feedback de estado
- **Carregando:** esqueleto animado que espelha o layout real (sem spinner genérico)
- **Erro:** mensagem contextual inline, sem popup ou modal

### Acessibilidade
- Contraste de texto adequado para leitura em ambientes externos (sol)
- Navegação funcional por teclado
- Compatível com leitores de tela

### Responsividade
- Mobile (a partir de 375px): layout em coluna única, touch-friendly
- Tablet: layout em 2 colunas
- Desktop: layout expandido com mais dados visíveis sem scroll

---

## 9. O que o produto NÃO faz (fora de escopo v1.0)

- Não envia notificações push
- Não possui cadastro ou login de usuários
- Não exibe alertas meteorológicos oficiais (INMET, etc.)
- Não compara clima entre duas cidades simultaneamente
- Não gera relatórios ou exporta dados

---

## 10. Requisitos Não-Funcionais

| Requisito | Critério |
|---|---|
| Performance | Dados exibidos em menos de 2 segundos (rede padrão) |
| Disponibilidade | Depende da disponibilidade da Open-Meteo API (gratuita, sem SLA) |
| Privacidade | Nenhum dado do usuário é armazenado no servidor; geolocalização usada apenas em memória |
| Segurança | Nenhuma chave de API exposta ao navegador |
| Acesso offline | Última consulta exibida em modo degradado se sem conexão (v1 pode omitir) |

---

## 11. Critérios de Aceite do Produto

- [ ] Usuário digita "Porto Alegre" e vê temperatura, sensação térmica, umidade, vento, precipitação e UV
- [ ] Usuário vê previsão das próximas 12 horas e dos próximos 5 dias
- [ ] Ao abrir no celular com GPS ativo, a cidade é detectada automaticamente
- [ ] Histórico de buscas aparece como atalhos e persiste após fechar o navegador
- [ ] Pelo menos uma feature de personalidade é exibida em toda consulta
- [ ] Interface funciona corretamente em celular (375px) e computador (1280px)
- [ ] Background muda visivelmente entre uma cidade fria e uma cidade quente
- [ ] Mensagem de erro aparece sem fechar ou bloquear a interface ao buscar cidade inexistente
- [ ] Toggle de °C/°F funciona e a preferência é lembrada na próxima visita
