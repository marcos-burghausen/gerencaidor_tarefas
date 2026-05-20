FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

ENV PORT=3000
ENV DATABASE_PATH=/app/data/task-history.db

EXPOSE 3000

CMD ["npm", "start"]
