# AI Chatbot Assistant
<img width="1720" height="1400" alt="image" src="https://github.com/user-attachments/assets/41e58b3a-2379-4f9f-980b-831cecd9cf2f" />

A powerful AI-driven chatbot assistant built with modern web technologies. This project features a Next.js frontend, an Express backend, and leverages Groq Vision for advanced AI capabilities.

## Features

- **Next.js Frontend**: Fast, responsive user interface.
- **Express Backend**: Robust server-side logic and API management.
- **Groq Vision Integration**: State-of-the-art vision processing and language model capabilities.
- **Prisma ORM**: Efficient database management and type-safety.

## Project Structure

- `client/`: Next.js frontend application.
- `server/`: Express backend API.
- `docs/`: Project documentation.

## Setup & Environment

This project is developed using a split environment setup for optimal performance and developer experience:

- **Node.js / PowerShell (Windows)**: Recommended for running the development servers (`npm run dev`) and standard application execution.
- **WSL (Windows Subsystem for Linux)**: Specifically used for AI agent development, complex bash scripting, and specialized toolsets.

### Prerequisites

- Node.js (Latest LTS recommended)
- npm or yarn
- Groq API Key

### Installation

1. Clone the repository.
2. Install dependencies for both client and server:
   ```bash
   # In the root directory
   cd client && npm install
   cd ../server && npm install
   ```
3. Set up environment variables:
   - Copy `server/.env.example` to `server/.env` and fill in your keys.
   - Copy `client/.env.example` to `client/.env` and adjust the API URL if necessary.

### Running the Application

**In PowerShell/Cmd:**

```powershell
# Start the backend (from /server)
npm run dev

# Start the frontend (from /client)
npm run dev
```

## Contributing

For AI agent developers, please ensure you are working within the WSL environment to maintain consistency with the automated tools and scripts.
