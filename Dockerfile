FROM node:22.21.0-alpine AS builder

ARG MODE
ENV MODE=${MODE}

RUN apk --no-cache add --virtual native-deps \
  g++ gcc libgcc libstdc++ make python3

WORKDIR /app

COPY package*.json ./
COPY . .

RUN npm ci

RUN rm -f .env && \
    if [ "$MODE" = "production" ]; then \
      if [ -f .env.production ]; then mv -f .env.production .env; else echo "# .env.production no existe" > .env; fi; \
      rm -f .env.dev; \
    else \
      if [ -f .env.dev ]; then mv -f .env.dev .env; else echo "# .env.dev no existe" > .env; fi; \
      rm -f .env.production; \
    fi

RUN npm run build

FROM starsaminf/angular-react-configs-nginx:latest

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
