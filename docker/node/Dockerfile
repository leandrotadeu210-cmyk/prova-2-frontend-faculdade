# Uma imagem para todos os processos Node (web, websocket, workers, command, mcp e Vite).
# Cada container escolhe o seu entrypoint pelo "command:" do docker-compose.yml.
FROM node:24

WORKDIR /app

# Dependências instaladas EM TEMPO DE BUILD (camada em cache enquanto o package.json não muda)
COPY package*.json ./
RUN npm install --no-audit --no-fund

# O código do projeto (o .dockerignore deixa de fora node_modules, public e .env)
COPY . .

# Padrão: o servidor web (os outros containers trocam pelo seu command)
CMD ["node", "_web.js"]
