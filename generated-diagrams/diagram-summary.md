# ETL Pipeline AWS Architecture Diagrams

## Generated Diagrams

### 1. ETL Pipeline Architecture (etl-pipeline-architecture.png)
- **Purpose**: High-level overview of the ETL pipeline system
- **Components Shown**:
  - User interface (React App)
  - Backend API (API Gateway + Lambda)
  - Storage layer (S3 input/output buckets, DynamoDB)
  - Data processing (AWS Glue ETL job)
  - Monitoring (CloudWatch)
  - Infrastructure (AWS CDK)

### 2. ETL Pipeline Detailed Flow (etl-pipeline-detailed-flow.png)
- **Purpose**: Detailed view showing specific endpoints, configurations, and security
- **Components Shown**:
  - Detailed API endpoints (POST /api/upload, GET /api/jobs, etc.)
  - Specific bucket names (etl-input-bucket, etl-output-bucket)
  - DynamoDB table (etl-jobs-metadata)
  - Glue job specifications (2 DPU, Python 3.9, PySpark)
  - Security components (IAM roles, S3 policies)
  - Observability (CloudWatch Logs and Metrics)

## Architecture Highlights

### Data Flow
1. User uploads parquet files through React frontend
2. API Gateway routes requests to Lambda functions
3. Files are stored in S3 input bucket
4. Job metadata is recorded in DynamoDB
5. Glue ETL job processes parquet files to JSON format
6. Processed files are stored in S3 output bucket
7. Job status is updated in DynamoDB
8. Users can view results and download processed files

### Key AWS Services Used
- **API Gateway**: REST API endpoints for frontend communication
- **Lambda**: Node.js backend functions for orchestration
- **S3**: Input and output file storage
- **DynamoDB**: Job metadata and status tracking
- **AWS Glue**: ETL processing with PySpark
- **CloudWatch**: Logging and monitoring
- **IAM**: Security roles and policies
- **AWS CDK**: Infrastructure as Code deployment

### Security Features
- IAM roles with least privilege access
- S3 bucket policies for restricted access
- Input validation for parquet files only
- Error handling without sensitive information exposure

### Performance Considerations
- Glue jobs auto-scale based on data size (2 DPU configuration)
- S3 storage optimized for access patterns
- DynamoDB provisioned capacity for expected load
- Frontend pagination for large job lists

## File Locations
- Architecture Overview: `/home/pandson/echo-architect-artifacts/etl-pipeline-110720252232/generated-diagrams/generated-diagrams/etl-pipeline-architecture.png`
- Detailed Flow: `/home/pandson/echo-architect-artifacts/etl-pipeline-110720252232/generated-diagrams/generated-diagrams/etl-pipeline-detailed-flow.png`
- This Summary: `/home/pandson/echo-architect-artifacts/etl-pipeline-110720252232/generated-diagrams/diagram-summary.md`
