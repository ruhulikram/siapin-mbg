# Base image for building the Vite application
FROM node:20-alpine AS build

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application files
COPY . .

# Build the application for production
RUN npm run build

# Production image to serve the application
FROM node:20-alpine

WORKDIR /app

# Install 'serve' to run the application
RUN npm install -g serve

# Copy the build output from the previous stage
COPY --from=build /app/dist ./dist

# Cloud Run defaults to port 8080
EXPOSE 8080

# Start the server using 'serve'
CMD ["serve", "-s", "dist", "-p", "8080"]
