FROM node:22

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ poppler-utils \
  && rm -rf /var/lib/apt/lists/*

# Copia manifest e installa dipendenze (usiamo --legacy-peer-deps per evitare blocchi)
COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps

# Copia tutto il progetto
COPY . .

# Espone porta e avvia in host mode
EXPOSE 3000
CMD ["npm", "run", "dev"]
