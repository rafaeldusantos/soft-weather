---
name: '[Nome da camada/módulo — ex: Repository Layer]'
description: '[Uma frase descrevendo o propósito desta instrução]'
applyTo: '[glob pattern — ex: src/**/repositories/**/*.ts]'
excludeAgent: '[code-review | coding-agent | remover campo se não aplicável]'
---

# [Nome da camada/módulo]

## Responsabilidade desta camada
[Descreva em 2-3 frases o que esta camada faz e, tão importante quanto,
o que ela NÃO faz. Defina seus limites claros dentro da arquitetura.]

## Contexto de domínio relevante
[Termos, conceitos ou fluxos de negócio que o Copilot precisa entender
para gerar código coerente com o domínio. Omitir esta seção se as regras
forem puramente técnicas.]

## Estrutura obrigatória
[Descreva a estrutura que todo arquivo desta camada deve seguir:
classe base, interface, decorators, padrão de injeção de dependência, etc.
Inclua um trecho de código mínimo mostrando a assinatura esperada.]
```ts
// Exemplo de assinatura / esqueleto esperado
// Substitua pelo padrão real do seu projeto
```

## Regras de implementação
[Liste as regras técnicas específicas desta camada. Seja declarativo:
"Sempre usar X", "Nunca fazer Y", "Obrigatório Z em todos os casos".
Evite explicações longas — uma linha por regra.]

## Nomenclatura
[Defina convenções de nomes para classes, métodos, arquivos e variáveis
específicas desta camada. Use uma tabela se houver mapeamento
de padrão → prefixo/sufixo esperado.]

| Contexto | Padrão esperado |
|---|---|
| [ex: Nome da classe] | [ex: PascalCase + sufixo da camada] |
| [ex: Método de busca] | [ex: findOneBy{Campo}] |

## Tratamento de erros
[Especifique como erros devem ser tratados nesta camada:
quais exceções lançar, o que nunca engolir silenciosamente,
e quais classes de erro usar. Referencie o arquivo de exceções do projeto.]

## O que NUNCA fazer
[Liste explicitamente os anti-patterns proibidos nesta camada.
Este bloco é crítico — previne que o Copilot sugira padrões abandonados
ou que violem a arquitetura definida.]

- [Anti-pattern 1]
- [Anti-pattern 2]
- [Anti-pattern 3]

## Arquivos de referência
[Liste os arquivos reais do projeto que o Copilot deve usar como
referência ao gerar código nesta camada. Prefira caminhos absolutos
a partir da raiz do projeto.]

- `src/[caminho/arquivo.ts]` — [o que este arquivo define]
- `src/[caminho/arquivo.ts]` — [o que este arquivo define]