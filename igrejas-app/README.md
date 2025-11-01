# Igrejas App

## Overview
Igrejas App is a Node.js application designed to manage and serve data related to various igrejas (churches) using XML files as the data source. The application is built with TypeScript and utilizes Express for handling HTTP requests.

## Project Structure
The project is organized into the following directories and files:

- **src/**: Contains the source code for the application.
  - **app.ts**: Main entry point of the application.
  - **server.ts**: Starts the server and listens for incoming requests.
  - **controllers/**: Contains controllers that handle requests.
    - **igrejaController.ts**: Manages requests related to igrejas.
    - **index.ts**: Exports all controllers for easier imports.
  - **routes/**: Defines the application's routes.
    - **igrejas.ts**: Maps HTTP requests to controller methods.
  - **services/**: Contains services for business logic.
    - **xmlService.ts**: Handles reading and parsing XML files.
  - **parsers/**: Contains functions for parsing XML content.
    - **xmlParser.ts**: Converts XML data into JavaScript objects.
  - **models/**: Defines data models.
    - **igreja.ts**: Represents the structure of igreja data.
  - **types/**: Contains TypeScript interfaces and types.
    - **index.ts**: Exports types used throughout the application.
  - **utils/**: Contains utility functions.
    - **fileLoader.ts**: Loads files from the filesystem.

- **data/**: Contains XML files for each igreja.
  - **igrejas/**: Directory for igreja data.
    - **igreja-1/content.xml**: XML content for the first igreja.
    - **igreja-2/content.xml**: XML content for the second igreja.
    - **igreja-3/content.xml**: XML content for the third igreja.

- **package.json**: Configuration file for npm, listing dependencies and scripts.
- **tsconfig.json**: TypeScript configuration file.

## Setup Instructions
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd igrejas-app
   ```
3. Install the dependencies:
   ```
   npm install
   ```
4. Start the application:
   ```
   npm start
   ```

## Usage
Once the application is running, you can access the API endpoints defined in the routes to interact with the igreja data. The controllers will handle the requests and serve the appropriate responses based on the XML data.

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any enhancements or bug fixes.