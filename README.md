# ETL Pipeline - AWS Serverless Data Processing Solution

A complete serverless ETL pipeline built on AWS that processes parquet files, transforms them to JSON format, and provides a React-based web interface for file management and job monitoring.

## 🏗️ Architecture Overview

This solution implements a modern serverless ETL pipeline using AWS services:

- **Frontend**: React application for file uploads and job management
- **Backend**: AWS Lambda functions with API Gateway
- **Processing**: AWS Glue for ETL transformations
- **Storage**: Amazon S3 for file storage, DynamoDB for metadata
- **Infrastructure**: AWS CDK for Infrastructure as Code

## 📋 Features

### Core Functionality
- ✅ **File Upload**: Drag-and-drop parquet file uploads with validation
- ✅ **ETL Processing**: Automated parquet to JSON transformation
- ✅ **Job Management**: Real-time job status tracking and monitoring
- ✅ **Results Download**: Secure download of processed JSON files
- ✅ **Metadata Storage**: Complete job history and processing metrics

### Technical Highlights
- **Serverless Architecture**: No server management required
- **Auto-scaling**: Handles varying workloads automatically
- **Security**: IAM roles with least privilege access
- **Cost-Effective**: Pay-per-use pricing model
- **Monitoring**: Built-in job status and error tracking

## 🚀 Quick Start

### Prerequisites
- AWS CLI configured with appropriate permissions
- Node.js 18+ installed
- AWS CDK CLI installed (`npm install -g aws-cdk`)

### Deployment

1. **Deploy Infrastructure**
   ```bash
   cd cdk-app
   npm install
   cdk deploy
   ```

2. **Start Frontend**
   ```bash
   cd src/frontend
   npm install
   npm start
   ```

3. **Access Application**
   - Frontend: http://localhost:3000
   - API Gateway: Check CDK output for endpoint URL

## 📁 Project Structure

```
etl-pipeline-110720252232/
├── README.md                    # This file
├── PROJECT_SUMMARY.md          # Detailed project documentation
├── task-description.md         # Original requirements
├── cdk-app/                    # AWS CDK infrastructure code
│   ├── lib/                    # CDK stack definitions
│   ├── bin/                    # CDK app entry point
│   └── test/                   # Infrastructure tests
├── src/
│   ├── frontend/               # React web application
│   └── backend/                # Lambda function source code
├── glue-scripts/               # AWS Glue ETL scripts
├── specs/                      # Technical specifications
├── generated-diagrams/         # Architecture diagrams
├── pricing/                    # Cost analysis
├── jira-stories-summary.md     # User stories and requirements
└── qr-code/                    # QR code for quick access
```

## 🔧 Technical Architecture

### AWS Services Used
- **AWS Glue**: ETL job execution with Spark
- **Amazon S3**: File storage (input/output buckets)
- **Amazon DynamoDB**: Job metadata and status tracking
- **AWS Lambda**: Serverless API backend
- **Amazon API Gateway**: REST API with CORS support
- **AWS CDK**: Infrastructure as Code

### Data Flow
1. User uploads parquet file via React frontend
2. Lambda generates presigned S3 URL for secure upload
3. File upload triggers ETL job creation in DynamoDB
4. AWS Glue job processes parquet file to JSON
5. Processed JSON stored in output S3 bucket
6. Job status updated in DynamoDB
7. User downloads results via presigned URLs

## 📊 Performance Metrics

- **Processing Capacity**: 2 Glue DPUs for ETL jobs
- **Throughput**: Processed 1.3M+ records in ~2 minutes
- **API Response**: < 3 seconds for all endpoints
- **Auto-scaling**: DynamoDB scales 1-10 capacity units
- **File Size Support**: Tested with 20MB+ parquet files

## 🛡️ Security Features

- **IAM Roles**: Least privilege access for all services
- **Presigned URLs**: Secure file upload/download without exposing credentials
- **CORS Configuration**: Controlled cross-origin access
- **VPC Integration**: Optional VPC deployment for enhanced security

## 💰 Cost Optimization

- **Serverless**: Pay only for actual usage
- **Auto-scaling**: Resources scale based on demand
- **Efficient Storage**: S3 lifecycle policies for cost management
- **Monitoring**: CloudWatch metrics for usage tracking

## 🧪 Testing

The solution includes comprehensive testing:

### End-to-End Testing
- ✅ File upload validation and processing
- ✅ ETL job execution and monitoring
- ✅ Data transformation accuracy
- ✅ Metadata storage and retrieval
- ✅ Frontend-backend integration

### Test Results
- **Sample File**: yellow_tripdata_2021-01.parquet (20.6MB)
- **Records Processed**: 1,369,769
- **Processing Time**: ~2 minutes
- **Success Rate**: 100%

## 📈 Monitoring and Observability

- **CloudWatch Logs**: Detailed logging for all components
- **Job Status Tracking**: Real-time status updates
- **Error Handling**: Comprehensive error reporting
- **Metrics**: Processing time, record counts, file sizes

## 🔄 CI/CD Integration

The project is ready for CI/CD integration:
- CDK for infrastructure deployment
- Automated testing capabilities
- Environment-specific configurations
- Blue-green deployment support

## 📚 Documentation

- [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Comprehensive project documentation
- [Architecture Diagrams](generated-diagrams/) - Visual system architecture
- [Cost Analysis](pricing/) - Detailed cost breakdown
- [User Stories](jira-stories-summary.md) - Requirements and acceptance criteria

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For questions or issues:
1. Check the [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for detailed documentation
2. Review the architecture diagrams in [generated-diagrams/](generated-diagrams/)
3. Check AWS CloudWatch logs for runtime issues

## 🏷️ Tags

`aws` `etl` `serverless` `glue` `s3` `dynamodb` `lambda` `react` `cdk` `parquet` `json` `data-processing`

---

**Status**: ✅ Production Ready | **Last Updated**: November 2024 | **Version**: 1.0.0
