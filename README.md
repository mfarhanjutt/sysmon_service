# SysMon - System Monitoring Application

A TypeScript-based system monitoring application that provides real-time system performance metrics via REST API and WebSocket connections.

## Features

- Real-time CPU, memory, and disk usage monitoring
- WebSocket support for live data streaming
- RESTful API endpoints for system metrics
- TypeScript for type safety
- Configurable monitoring intervals
- Authentication support with API keys
- Cross-origin resource sharing (CORS) configuration

## Prerequisites

- Node.js 18.x or higher
- npm or yarn package manager

## Installation

### Local Development

1. Clone the repository:
```bash
git clone https://github.com/mfarhanjutt/sysmon_service.git
cd sysmon_service
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment configuration:
```bash
cp .env.example .env
```

4. Edit `.env` file with your configuration (especially set a secure API_KEY for production)

5. Start development server:
```bash
npm run dev
```

6. For production build:
```bash
npm run build
npm start
```

### Running on Ubuntu Server

1. **Install Node.js (18.x or newer) and npm:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

2. **Clone the repository and install dependencies:**
```bash
sudo git clone https://github.com/mfarhanjutt/sysmon_service.git
cd sysmon_service
sudo npm install
```

3. **Set up environment variables:**
```bash
sudo cp .env.example .env
sudo nano .env
# Edit as needed, especially API_KEY
```

4. **Build and run in production mode:**
```bash
sudo npm run build
sudo npm start
```

5. **(Optional) Run as a background service using pm2:**
```bash
sudo npm install -g pm2
sudo pm2 start dist/index.js --name sysmon
sudo pm2 save
sudo pm2 startup
```

6. **Access the API:**
- REST: `http://your-server-ip:8080/health` and `/status`
- WebSocket: `ws://your-server-ip:8080/ws`

## Usage

The application exposes both REST API and WebSocket endpoints on the configured port.

### REST API Endpoints

- `GET /health` - Health check endpoint
- `GET /status` - Get current system snapshot

### WebSocket Connection

Connect to `ws://localhost:{PORT}/ws` (or your configured WS_PATH) to receive real-time system metrics.

**Authentication:**
- Add `?token=YOUR_API_KEY` to the WebSocket URL
- Or send `Authorization: Bearer YOUR_API_KEY` header

### Example Response

```json
{
  "host": "server-name",
  "platform": "linux",
  "arch": "x64",
  "uptimeSeconds": 12345,
  "timestamp": "2024-01-01T12:00:00.000Z",
  "cpu": {
    "percent": 15.5,
    "load1": 0.8,
    "cores": 8
  },
  "memory": {
    "total": 17179869184,
    "free": 8589934592,
    "used": 8589934592,
    "percent": 50.0
  },
  "disk": {
    "path": "/",
    "usedPercent": 45.2
  }
}
```

## Configuration

Configure the application using environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8080` | Application port |
| `API_KEY` | `""` | API key for authentication (leave empty to disable) |
| `SAMPLE_INTERVAL_MS` | `2000` | WebSocket data broadcast interval (ms) |
| `WS_PATH` | `"/ws"` | WebSocket endpoint path |
| `ALLOWED_ORIGINS` | `"*"` | Comma-separated list of allowed origins |
| `DISK_PATH` | `"/"` | Disk path to monitor |

## Development

### Project Structure

```
src/
├── index.ts      # Main application entry point
├── system.ts     # System monitoring functions
├── auth.ts       # Authentication utilities
└── types.ts      # TypeScript type definitions
```

### Running Tests

```bash
npm test
```

### Building

```bash
npm run build
```

The compiled JavaScript will be output to the `dist/` directory.

## Security Considerations

- **Always set a strong API_KEY in production environments**
- Configure `ALLOWED_ORIGINS` to restrict WebSocket connections
- Use HTTPS/WSS in production
- Monitor access logs for suspicious activity

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

**TL;DR: Do whatever you want with this code, but don't blame us if something goes wrong.**

## Support

For support and questions, please open an issue in the GitHub repository.
