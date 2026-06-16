# 💱 IonicCoin

**Aplicativo de Conversão de Moedas em Tempo Real**  
Desenvolvido com **Ionic Framework** + **Angular** + **TypeScript**

---

## 📱 Sobre o Projeto

IonicCoin é um aplicativo mobile de conversão de moedas que consome a API REST [open.er-api.com](https://open.er-api.com) para exibir taxas de câmbio em tempo real. O app funciona tanto online quanto offline, mantendo as últimas taxas armazenadas no Local Storage do dispositivo.

---

## ✨ Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| 🔄 **Conversão em tempo real** | Busca taxas atualizadas via API REST a cada acesso |
| 🌍 **+30 moedas suportadas** | USD, EUR, BRL, GBP, JPY, ARS e muito mais |
| 🔁 **Inversão rápida** | Troca moeda de origem e destino com um toque |
| 📜 **Histórico de conversões** | Armazena as últimas 50 conversões no Local Storage |
| 📊 **Gráfico de cotação** | Visualização da variação da taxa ao longo de 30 dias |
| ⚙️ **Configurações** | Frequência de atualização, moedas padrão e notificações |
| 📴 **Modo offline** | Utiliza taxas em cache quando sem conexão |
| 🔍 **Busca de moedas** | Pesquise por código ou nome (ex: "dólar", "USD") |

---

## 🖼️ Telas do Aplicativo

### 1. Tela Principal — Conversor
![Conversor](docs/screenshots/tela-principal.png)
> Interface de conversão com seletor de moedas, campo de valor, resultado e taxas rápidas.

### 2. Histórico de Conversões
![Histórico](docs/screenshots/historico.png)
> Todas as conversões recentes armazenadas localmente, com data, taxa e pares de moedas.

### 3. Gráfico de Cotação
![Gráfico](docs/screenshots/grafico.png)
> Visualização gráfica da variação cambial dos últimos 30 dias com canvas HTML5.

### 4. Configurações
![Configurações](docs/screenshots/ajustes.png)
> Preferências de frequência de atualização, moedas padrão e gestão de cache.

---

## 🛠️ Tecnologias Utilizadas

- **[Ionic Framework v8](https://ionicframework.com/)** — UI components mobile-first
- **[Angular v19](https://angular.dev/)** — Framework frontend (Standalone Components)
- **[TypeScript](https://www.typescriptlang.org/)** — Linguagem principal
- **[Capacitor](https://capacitorjs.com/)** — Runtime nativo (Android/iOS)
- **[open.er-api.com](https://open.er-api.com)** — API de taxas de câmbio (gratuita)
- **Local Storage** — Persistência de histórico e cache offline

---

## 🚀 Como Rodar o Projeto

### Pré-requisitos

- Node.js 18+
- npm 9+
- Ionic CLI: `npm install -g @ionic/cli`
- Angular CLI: `npm install -g @angular/cli`

### Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/IonicCoin.git
cd IonicCoin

# Instale as dependências
npm install

# Rode no navegador
ng serve
# ou
ionic serve
```

Acesse `http://localhost:4200` no navegador.

### Build para produção

```bash
ng build --configuration=production
```

Os arquivos gerados ficam em `dist/IonicCoin/browser/`.

### Rodar no Android (Capacitor)

```bash
# Instalar dependências nativas
npm install @capacitor/android
npx cap add android
ng build
npx cap sync
npx cap open android
```

---

## 📁 Estrutura do Projeto

```
IonicCoin/
├── src/
│   ├── app/
│   │   ├── models/
│   │   │   └── currency.model.ts       # Interfaces e lista de moedas
│   │   ├── services/
│   │   │   └── currency.service.ts     # Lógica de API, cache e histórico
│   │   ├── pages/
│   │   │   ├── converter/              # Tela principal de conversão
│   │   │   ├── history/                # Histórico de conversões
│   │   │   ├── chart/                  # Gráfico de cotações
│   │   │   └── settings/               # Configurações do app
│   │   ├── tabs/                       # Navegação por abas
│   │   ├── app.routes.ts               # Roteamento
│   │   ├── app.component.ts            # Componente raiz
│   │   └── app.config.ts               # Configuração da aplicação
│   ├── theme/
│   │   └── variables.css               # Variáveis de tema Ionic
│   ├── global.scss                     # Estilos globais
│   └── index.html
├── angular.json
├── tsconfig.json
├── package.json
├── .gitignore
├── LICENSE
└── README.md
```

---

## 🌐 API Utilizada

O projeto utiliza a **[open.er-api.com](https://open.er-api.com)** (Exchange Rates API), uma API REST pública e gratuita:

```
GET https://open.er-api.com/v6/latest/{BASE_CURRENCY}
```

**Resposta:**
```json
{
  "base_code": "USD",
  "rates": {
    "BRL": 5.6423,
    "EUR": 0.9234,
    ...
  }
}
```

> Não é necessária chave de API para o plano gratuito.

---

## 📦 Armazenamento Local

| Chave | Conteúdo |
|---|---|
| `ioniccoin_rates` | Taxas de câmbio em cache por moeda base |
| `ioniccoin_history` | Histórico das últimas 50 conversões |
| `ioniccoin_settings` | Preferências do usuário |

---

## 📄 Licença

Este projeto está licenciado sob a **MIT License** — veja o arquivo [LICENSE](LICENSE) para detalhes.

---

## 👨‍💻 Autor

Desenvolvido como projeto acadêmico — Atividade Final Complementar  
**Projeto 3 · Desenvolvimento Mobile com Ionic + Angular**
