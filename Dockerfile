# Base image
FROM node:20.10.0-alpine

# Create app directory
WORKDIR /usr/src/api

# A wildcard is used to ensure both package.json AND package-lock.json are copied
COPY package.json ./

# Install app dependencies
RUN npm install --include=optional

# Install os specific nx dependency for ubuntu
# RUN npm i @nx/nx-linux-x64-gnu

# Bundle app source
COPY . .

# Copy the .env and .env.development files
# COPY .env.development ./
