FROM node:18.15.0-alpine
WORKDIR /api
COPY ["api/package.json", "api/package-lock.json", "./"]
RUN npm install
COPY . ./
EXPOSE 3000