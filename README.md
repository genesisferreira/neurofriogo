# Neuro Frigo Carga

Sistema web inteligente para cálculo térmico, túnel de congelamento e seleção de compressores semi-herméticos BITZER, desenvolvido para aplicações em refrigeração industrial, câmaras frigoríficas, congelamento rápido e gestão técnica com apoio de IA.

## 🚀 Sobre o projeto

O **Neuro Frigo Carga** foi criado para auxiliar profissionais, técnicos, engenheiros e empresas do setor de refrigeração na análise e dimensionamento de sistemas frigoríficos.

A plataforma reúne módulos técnicos para:

- Cálculo de carga térmica para câmara frigorífica
- Túnel de congelamento estático para multiuso com IA
- Seleção e soma de compressores semi-herméticos BITZER de todas as 4 gerações
- Consulta por geração, modo de operação e capacidade
- Estimativa de consumo energético
- Histórico de cálculos
- Estrutura preparada para evolução com inteligência artificial

---

## 🧠 Principais funcionalidades

### ❄️ Cálculo de carga térmica para câmara frigorífica

Permite calcular estimativas técnicas para diferentes tipos de aplicações:

- Câmara de carnes
- Câmara de congelados
- Câmara de laticínios
- Câmara de frios
- Área de preparo para carnes
- Área de preparo para diversos

---

### 🧊 Túnel de congelamento estático para multiuso com IA

Módulo voltado para cálculo de tempo e consumo energético em processos de congelamento.

Categorias e subitens disponíveis:

- Carnes
- Aves
- Peixes
- Vegetais
- Frutas
- Pratos prontos
- Salgados
- Massas
- Pães
- Sorvetes e polpas

O sistema calcula:

- Tempo estimado de congelamento
- Consumo energético em kWh
- Consumo por kg
- Resultado com base na quantidade informada

Regra atual de tempo:

```txt
100 kg = 35 minutos
500 kg = 60 minutos

Valores intermediários são calculados proporcionalmente.

⚙️ Compressores semi-herméticos BITZER todas as 4 gerações

Módulo de consulta, seleção e cálculo com base em compressores cadastrados no banco de dados.

Recursos:

Filtro por geração
Filtro por modo de operação
Busca por modelo
Seleção de até 6 compressores
Soma automática de capacidade em kcal/h
Soma automática de potência absorvida em kW
Suporte a resfriamento e congelamento

Gerações suportadas:

Primeira geração
Segunda geração
Terceira geração
Geração atual
🛠️ Tecnologias utilizadas
Next.js
React
TypeScript
Tailwind CSS
Supabase
Vercel
Lucide React
PWA
GitHub
🗄️ Banco de dados

O sistema utiliza Supabase para armazenamento dos dados técnicos.

Principais tabelas:

compressores

Armazena os dados dos compressores.

Campos principais:

id
modelo
capacidade_kcal
potencia_kw
geracao
modo
temperatura
created_at
updated_at

categorias_tunel

Armazena as categorias do túnel de congelamento.

Campos principais:

id
chave
nome
tempo_base
fator
ativo
created_at
updated_at

categorias_tunel

Armazena as categorias do túnel de congelamento.

Campos principais:

id
chave
nome
tempo_base
fator
ativo
created_at
updated_at
subitens_tunel

Armazena os subitens vinculados às categorias.

Campos principais:

id
categoria_id
nome
tempo_congelamento
consumo_kwh_kg
ativo
created_at
updated_at
📱 PWA

O projeto foi preparado para funcionar como Progressive Web App.

Recursos PWA:

Manifest configurado
Ícones 192x192 e 512x512
Compatibilidade com instalação no celular
Preparação para empacotamento Android via PWABuilder

Arquivos principais:

public/manifest.json
public/icons/icon-192.png
public/icons/icon-512.png
public/sw.js
🔐 Autenticação

O sistema possui estrutura de autenticação integrada ao Supabase, com proteção de rotas e acesso ao dashboard mediante login.

Funcionalidades previstas:

Login
Cadastro
Recuperação de senha
Controle de acesso ao dashboard
📊 Histórico de cálculos

O sistema permite salvar resultados de cálculos realizados, facilitando consultas futuras e acompanhamento técnico.

Tipos de registros:

Cálculos de carga térmica
Cálculos de túnel de congelamento
Seleções de compressores
🎯 Objetivo do sistema

O objetivo do Neuro Frigo Carga é transformar cálculos técnicos de refrigeração em uma experiência mais simples, visual e inteligente.

A proposta é unir:

Engenharia de refrigeração
Automação
Inteligência artificial
Banco de dados técnico
Interface moderna

para criar uma ferramenta prática para uso comercial, técnico e industrial.

🚧 Status do projeto

Projeto em desenvolvimento ativo.

Funcionalidades já implementadas:

Dashboard principal
Módulo de carga térmica
Módulo de túnel de congelamento
Módulo de compressores BITZER
Integração com Supabase
Filtros avançados
Base de categorias e subitens
Base de compressores
PWA configurado
📌 Próximas melhorias planejadas
Sugestão automática de compressores
Ranking de eficiência energética
Recomendação por carga térmica
Integração entre túnel e compressores
Relatórios em PDF
Painel administrativo avançado
Importação em lote de dados técnicos
Comparativo de consumo energético
IA para recomendação técnica
👨‍💻 Autor

Desenvolvido por Gênesis Ferreira Esteves

Projeto voltado para soluções inteligentes em refrigeração, automação, IA e tecnologia aplicada ao setor industrial.

📄 Licença

Este projeto é privado/proprietário.
Todos os direitos reservados.
