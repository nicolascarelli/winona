FROM node:18-alpine
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install
COPY . .
RUN apk add --no-cache postgresql-client
RUN npm run build
EXPOSE 4000
CMD [ "npm", "start" ]