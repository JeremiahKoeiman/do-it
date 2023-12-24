FROM node:20.10.0-alpine
WORKDIR /api
COPY ["api/package.json", "api/package-lock.json", "./"]
RUN npm install
COPY . ./
EXPOSE 3000
