# Instruções Globais — [Nome do Projeto]

## Contexto do projeto
[2-3 frases descrevendo o produto, domínio e propósito]

## Stack principal
- Linguagem: TypeScript 5.x
- Runtime: Node.js 20+
- Framework: NestJS / React 18
- Banco: PostgreSQL (Prisma ORM)

## Padrões de código
- Sempre usar async/await, nunca callbacks
- Nomear variáveis em inglês, comentários em português
- Funções com responsabilidade única (SRP)
- Testes obrigatórios para lógica de negócio

## O que NUNCA fazer
- Não usar `var`, apenas `const` e `let`
- Não expor credenciais ou secrets no código
- Não usar `any` no TypeScript sem justificativa

## Estilo de resposta
- Prefira soluções simples antes de soluções genéricas
- Explique decisões de arquitetura quando relevante
- Sinalize quando uma abordagem tem trade-offs