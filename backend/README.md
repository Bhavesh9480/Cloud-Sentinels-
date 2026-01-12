# CloudSentinel Backend

Multi-cloud security posture management backend API built with FastAPI.

## Features

- **Multi-Cloud Support**: AWS, Azure, and GCP
- **Read-Only Scanning**: Never modifies cloud resources
- **Multi-API Pattern**: Attempts multiple APIs per cloud, continues even if some fail
- **Credential Validation**: Pre-scan credential validation
- **Security Rules**: Cloud-agnostic rule engine
- **Risk Scoring**: Automated risk score calculation
- **Compliance Mapping**: CIS and NIST framework mappings
- **AI Insights**: Pluggable AI insight generation

## Architecture

```
backend/
└── app/
    ├── main.py                 # FastAPI application
    ├── api/routes/            # API endpoints
    ├── schemas/               # Pydantic schemas
    ├── services/              # Business logic
    │   ├── aws/              # AWS-specific services
    │   ├── azure/             # Azure-specific services
    │   ├── gcp/               # GCP-specific services
    │   ├── rule_engine.py     # Cloud-agnostic rules
    │   ├── risk_engine.py     # Risk scoring
    │   ├── compliance_engine.py # Compliance mapping
    │   ├── normalizer.py      # Data normalization
    │   └── scan_orchestrator.py # Scan coordination
    ├── db/                    # Database models and CRUD
    └── models/                # SQLAlchemy models
```

## Setup

1. **Install Dependencies**

```bash
cd backend
pip install -r requirements.txt
```

2. **Configure Environment**

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

3. **Initialize Database**

The database will be automatically initialized on first run.

4. **Run the Server**

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

## API Endpoints

### Health Check
- `GET /api/health` - Health check endpoint

### Scan Management
- `POST /api/scan/start` - Start a new security scan
- `GET /api/scan/{scan_id}/status` - Get scan status
- `GET /api/scan/{scan_id}/results` - Get scan results

### Dashboard
- `GET /api/dashboard/stats` - Get aggregated dashboard statistics

### AI Insights
- `POST /api/ai/insight` - Generate AI insight for scan results

## Credential Format

### AWS
```json
{
  "aws": {
    "accessKeyId": "AKIA...",
    "secretAccessKey": "..."
  }
}
```

### Azure
```json
{
  "azure": {
    "tenantId": "...",
    "clientId": "...",
    "clientSecret": "...",
    "subscriptionId": "..."
  }
}
```

### GCP
```json
{
  "gcp": {
    "projectId": "my-project",
    "serviceAccountKey": "{...JSON key...}"
  }
}
```

## Multi-API Pattern

The backend implements a safe-call pattern that:
- Attempts ALL listed APIs for each cloud provider
- Continues scanning even if some APIs fail
- Returns warnings for disabled/unavailable APIs
- Never stops the scan due to API failures

## Security

- **No Credential Persistence**: Credentials are never stored
- **Read-Only Operations**: All cloud operations are read-only
- **CORS Enabled**: Configured for React frontend
- **Input Validation**: Pydantic schemas validate all inputs

## Development

### Running Tests

```bash
pytest
```

### Database Migrations

For production, use Alembic for migrations:

```bash
alembic init alembic
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

## Production Deployment

1. Set `DATABASE_URL` to PostgreSQL connection string
2. Configure `CORS_ORIGINS` for your frontend domain
3. Use a production ASGI server:

```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
```

## License

Proprietary - CloudSentinel
