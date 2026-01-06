# Document Management System - Frontend

React frontend application for the Document Management System with JWT authentication.

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set your API base URL:
   ```
   REACT_APP_API_BASE_URL=http://localhost:8001/api
   ```
   
   **Note:** In React, environment variables must be prefixed with `REACT_APP_` to be accessible in the browser.

3. **Start the development server:**
   ```bash
   npm start
   ```

The application will be available at `http://localhost:3000`

## Features

- **Authentication**: JWT-based login system
- **Document List**: View all documents with search, filter, and sort functionality
- **Document Upload**: Upload new documents with metadata (title, description, content, category, tags)
- **Document Management**: Delete documents
- **Category Management**: Create and manage document categories
- **Statistics**: View document statistics (total documents, storage used, categories)

## Project Structure

```
document_fe/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── DocumentList.js      # Document listing component
│   │   ├── DocumentUpload.js    # Document upload form
│   │   ├── DocumentStats.js     # Statistics display
│   │   ├── Login.js             # Login component
│   │   └── Navbar.js            # Navigation bar
│   ├── pages/
│   │   ├── Home.js              # Home page
│   │   ├── Upload.js            # Upload page
│   │   └── Stats.js             # Statistics page
│   ├── context/
│   │   └── AuthContext.js       # Authentication context
│   ├── services/
│   │   └── api.js               # API service functions
│   ├── App.js                   # Main app component
│   ├── App.css
│   ├── index.js                 # Entry point
│   └── index.css
└── package.json
```

## API Configuration

The frontend API URL is configured via environment variables. By default, it connects to `http://localhost:8000/api`. 

To change the API URL:
1. Create a `.env` file in the root directory (copy from `.env.example`)
2. Set `REACT_APP_API_BASE_URL` to your backend URL
3. Restart the development server

**Important:** After changing `.env` file, you must restart the React development server for changes to take effect.

## Authentication

The app uses JWT tokens for authentication. Tokens are stored in localStorage and automatically included in API requests. The app will automatically refresh tokens when they expire.

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests

