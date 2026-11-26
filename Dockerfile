FROM node:24-bookworm-slim
WORKDIR /app
COPY server.js instances.js console-proxy.js port-consoles.js package.json ./
COPY public/ ./public/
COPY scripts/init-data.js ./init-data.js
RUN install -d -o 1000 -g 1000 /data
ENV HOST=0.0.0.0 PORT=8080 DB_PATH=/data/instances.sqlite
USER 1000:1000
EXPOSE 8080
CMD ["node", "server.js"]
