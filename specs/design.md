# Technical Design Document

## Architecture Overview

The ETL pipeline system consists of a React frontend, Node.js backend API, AWS Glue for data processing, S3 for file storage, and DynamoDB for metadata persistence.

## System Components

### Frontend (React)
- **Technology**: React.js with local hosting
- **Purpose**: User interface for file uploads, job management, and results viewing
- **Key Features**:
  - File upload component with drag-and-drop
  - Job status dashboard
  - Results viewer with download functionality
  - Error handling and user notifications

### Backend API (Node.js)
- **Technology**: Node.js with Express framework
- **Runtime**: Node.js latest LTS version
- **Purpose**: REST API for frontend communication and AWS service orchestration
- **Endpoints**:
  - `POST /api/upload` - Handle file uploads to S3
  - `POST /api/jobs` - Trigger ETL jobs
  - `GET /api/jobs` - List job statuses
  - `GET /api/jobs/:id` - Get job details
  - `GET /api/download/:id` - Download processed files

### Data Processing (AWS Glue)
- **Technology**: AWS Glue ETL jobs with Python/PySpark
- **Purpose**: Transform parquet files to JSON format
- **Configuration**:
  - Glue job with 2 DPU (Data Processing Units)
  - Python 3.9 runtime
  - Custom transformation script

### Storage Layer
- **Input Storage**: S3 bucket for parquet files (`etl-input-bucket`)
- **Output Storage**: S3 bucket for JSON files (`etl-output-bucket`)
- **Metadata Storage**: DynamoDB table (`etl-jobs-metadata`)

### Infrastructure (AWS CDK)
- **Technology**: AWS CDK with TypeScript
- **Purpose**: Infrastructure as Code deployment
- **Resources**:
  - S3 buckets with appropriate policies
  - DynamoDB table with GSI for querying
  - Glue job and crawler configuration
  - IAM roles and policies
  - Lambda functions for API backend

## Data Flow Architecture

```
[User] -> [React Frontend] -> [Node.js API] -> [S3 Upload]
                                    |
                                    v
[DynamoDB Metadata] <- [Glue Job] <- [S3 Input Bucket]
                                    |
                                    v
[React Results View] <- [Node.js API] <- [S3 Output Bucket]
```

## Database Schema

### DynamoDB Table: etl-jobs-metadata
```
Primary Key: jobId (String)
Attributes:
- fileName (String)
- fileSize (Number)
- uploadTimestamp (String)
- jobStatus (String) // PENDING, RUNNING, COMPLETED, FAILED
- startTime (String)
- endTime (String)
- recordCount (Number)
- errorMessage (String)
- inputS3Key (String)
- outputS3Key (String)
```

## API Design

### File Upload Endpoint
```
POST /api/upload
Content-Type: multipart/form-data
Body: file (parquet file)
Response: { jobId, fileName, uploadStatus }
```

### Job Management Endpoints
```
POST /api/jobs
Body: { jobId }
Response: { jobId, status, message }

GET /api/jobs
Response: { jobs: [{ jobId, fileName, status, timestamp }] }

GET /api/jobs/:id
Response: { jobId, fileName, status, metadata }
```

## Security Considerations

- S3 bucket policies restrict access to application resources only
- IAM roles follow principle of least privilege
- API endpoints include basic input validation
- File type validation for parquet format only
- Error messages don't expose sensitive system information

## Performance Considerations

- Glue jobs auto-scale based on data size
- S3 storage classes optimized for access patterns
- DynamoDB provisioned capacity based on expected load
- Frontend implements pagination for large job lists

## Error Handling Strategy

- Graceful degradation for AWS service failures
- Comprehensive logging for debugging
- User-friendly error messages in frontend
- Retry mechanisms for transient failures
- Dead letter queues for failed processing

## Deployment Architecture

- CDK stack deploys all AWS resources
- Frontend builds and runs locally on development server
- Backend deployed as Lambda functions
- Environment-specific configuration management
- No CI/CD pipeline - simple CDK deployment

## Monitoring and Observability

- CloudWatch logs for all components
- DynamoDB metrics for performance monitoring
- S3 access logs for audit trail
- Glue job execution metrics
- Frontend error tracking and user analytics
