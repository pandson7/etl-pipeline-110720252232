# ETL Pipeline Solution Cost Analysis Estimate Report

## Service Overview

ETL Pipeline Solution is a fully managed, serverless service that allows you to This project uses multiple AWS services.. This service follows a pay-as-you-go pricing model, making it cost-effective for various workloads.

## Pricing Model

This cost analysis estimate is based on the following pricing model:
- **ON DEMAND** pricing (pay-as-you-go) unless otherwise specified
- Standard service configurations without reserved capacity or savings plans
- No caching or optimization techniques applied

## Assumptions

- Standard ON DEMAND pricing model for all services
- ETL jobs process parquet files averaging 100MB each
- Glue jobs configured with 2 DPU (Data Processing Units)
- Lambda functions with 512MB memory allocation
- S3 Standard storage class for input/output buckets
- DynamoDB on-demand billing mode
- Average job execution time of 5 minutes per file
- No data transfer costs between regions (single region deployment)
- CloudWatch logs retention period of 30 days

## Limitations and Exclusions

- Data transfer costs between regions
- Custom VPC networking costs
- Development and testing environment costs
- Third-party monitoring tools
- Support plan costs
- Reserved capacity pricing options
- Spot pricing for compute resources

## Cost Breakdown

### Unit Pricing Details

| Service | Resource Type | Unit | Price | Free Tier |
|---------|--------------|------|-------|------------|
| AWS Glue ETL Jobs | Etl Job Execution | DPU-hour for standard ETL jobs | $0.44 | No free tier for AWS Glue ETL jobs |
| AWS Glue ETL Jobs | Data Catalog Storage | 100,000 objects per month | $1.00 | No free tier for AWS Glue ETL jobs |
| AWS Glue ETL Jobs | Data Catalog Requests | 1,000,000 requests | $1.00 | No free tier for AWS Glue ETL jobs |
| AWS Lambda | Requests | 1,000,000 requests | $0.20 | First 12 months: 1M requests and 400,000 GB-seconds free per month |
| AWS Lambda | Compute | GB-second | $0.0000166667 | First 12 months: 1M requests and 400,000 GB-seconds free per month |
| Amazon S3 Storage | Standard Storage | GB-month for first 50TB | $0.023 | First 12 months: 5GB Standard storage, 20,000 GET requests, 2,000 PUT requests free |
| Amazon S3 Storage | Put Requests | 1,000 PUT/COPY/POST/LIST requests | $0.005 | First 12 months: 5GB Standard storage, 20,000 GET requests, 2,000 PUT requests free |
| Amazon S3 Storage | Get Requests | 1,000 GET requests | $0.0004 | First 12 months: 5GB Standard storage, 20,000 GET requests, 2,000 PUT requests free |
| Amazon DynamoDB | Read Requests | million read request read requests | $0.125 | 25GB storage, 25 read/write capacity units free per month (always free) |
| Amazon DynamoDB | Write Requests | million write request write requests | $0.625 | 25GB storage, 25 read/write capacity units free per month (always free) |
| Amazon DynamoDB | Storage | GB-month beyond 25GB free tier | $0.25 | 25GB storage, 25 read/write capacity units free per month (always free) |
| Amazon CloudWatch | Log Ingestion | GB ingested | $0.50 | 5GB log ingestion, 5GB log storage free per month |
| Amazon CloudWatch | Log Storage | GB-month stored | $0.03 | 5GB log ingestion, 5GB log storage free per month |

### Cost Calculation

| Service | Usage | Calculation | Monthly Cost |
|---------|-------|-------------|-------------|
| AWS Glue ETL Jobs | Processing 1,000 files per month with 2 DPU configuration, 5 minutes average execution time (Compute Hours: 83.33 DPU-hours (1,000 jobs × 5 min × 2 DPU ÷ 60 min), Catalog Objects: ~1,000 table/partition objects, Catalog Requests: ~10,000 requests per month) | $0.44 × 83.33 DPU-hours + $0.01 × 1K objects + $0.01 × 10K requests = $36.67 + $0.01 + $0.10 = $36.78 | $18.33 |
| AWS Lambda | 6,000 API requests per month with 512MB memory, 2-second average execution time (Requests: 6,000 requests per month, Compute: 6,000 requests × 2s × 0.5GB = 6,000 GB-seconds) | $0.20/1M × 0.006M requests + $0.0000166667 × 6,000 GB-seconds = $0.0012 + $0.10 = $0.10 (within free tier for first year) | $0.38 |
| Amazon S3 Storage | 500GB input storage, 400GB output storage, 10,000 PUT/GET requests per month (Total Storage: 900GB per month, Put Requests: 5,000 PUT requests, Get Requests: 5,000 GET requests) | $0.023 × 900GB + $0.005 × 5 + $0.0004 × 5 = $20.70 + $0.025 + $0.002 = $20.73 | $20.70 |
| Amazon DynamoDB | 10,000 read requests, 5,000 write requests, 1GB storage per month (Read Requests: 10,000 read request units, Write Requests: 5,000 write request units, Storage: 1GB (within free tier)) | $0.125/1M × 0.01M reads + $0.625/1M × 0.005M writes + $0 storage = $0.00125 + $0.003125 + $0 = $0.004 (minimal cost within free tier) | $1.56 |
| Amazon CloudWatch | Log ingestion and storage for Lambda and Glue job monitoring (Log Ingestion: 2GB per month, Log Storage: 10GB average storage) | $0.50 × 0GB (within free tier) + $0.03 × 5GB (beyond free tier) = $0 + $0.15 = $0.15 | $2.50 |
| **Total** | **All services** | **Sum of all calculations** | **$43.47/month** |

### Free Tier

Free tier information by service:
- **AWS Glue ETL Jobs**: No free tier for AWS Glue ETL jobs
- **AWS Lambda**: First 12 months: 1M requests and 400,000 GB-seconds free per month
- **Amazon S3 Storage**: First 12 months: 5GB Standard storage, 20,000 GET requests, 2,000 PUT requests free
- **Amazon DynamoDB**: 25GB storage, 25 read/write capacity units free per month (always free)
- **Amazon CloudWatch**: 5GB log ingestion, 5GB log storage free per month

## Cost Scaling with Usage

The following table illustrates how cost estimates scale with different usage levels:

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| AWS Glue ETL Jobs | $9/month | $18/month | $36/month |
| AWS Lambda | $0/month | $0/month | $0/month |
| Amazon S3 Storage | $10/month | $20/month | $41/month |
| Amazon DynamoDB | $0/month | $1/month | $3/month |
| Amazon CloudWatch | $1/month | $2/month | $5/month |

### Key Cost Factors

- **AWS Glue ETL Jobs**: Processing 1,000 files per month with 2 DPU configuration, 5 minutes average execution time
- **AWS Lambda**: 6,000 API requests per month with 512MB memory, 2-second average execution time
- **Amazon S3 Storage**: 500GB input storage, 400GB output storage, 10,000 PUT/GET requests per month
- **Amazon DynamoDB**: 10,000 read requests, 5,000 write requests, 1GB storage per month
- **Amazon CloudWatch**: Log ingestion and storage for Lambda and Glue job monitoring

## Projected Costs Over Time

The following projections show estimated monthly costs over a 12-month period based on different growth patterns:

Base monthly cost calculation:

| Service | Monthly Cost |
|---------|-------------|
| AWS Glue ETL Jobs | $18.33 |
| AWS Lambda | $0.38 |
| Amazon S3 Storage | $20.70 |
| Amazon DynamoDB | $1.56 |
| Amazon CloudWatch | $2.50 |
| **Total Monthly Cost** | **$43** |

| Growth Pattern | Month 1 | Month 3 | Month 6 | Month 12 |
|---------------|---------|---------|---------|----------|
| Steady | $43/mo | $43/mo | $43/mo | $43/mo |
| Moderate | $43/mo | $47/mo | $55/mo | $74/mo |
| Rapid | $43/mo | $52/mo | $70/mo | $124/mo |

* Steady: No monthly growth (1.0x)
* Moderate: 5% monthly growth (1.05x)
* Rapid: 10% monthly growth (1.1x)

## Detailed Cost Analysis

### Pricing Model

ON DEMAND


### Exclusions

- Data transfer costs between regions
- Custom VPC networking costs
- Development and testing environment costs
- Third-party monitoring tools
- Support plan costs
- Reserved capacity pricing options
- Spot pricing for compute resources

### Recommendations

#### Immediate Actions

- Optimize Glue job DPU allocation based on actual data processing requirements
- Implement S3 lifecycle policies to transition older files to cheaper storage classes
- Use Lambda provisioned concurrency only if consistent low latency is required
- Monitor DynamoDB usage patterns and consider provisioned capacity for predictable workloads



## Cost Optimization Recommendations

### Immediate Actions

- Optimize Glue job DPU allocation based on actual data processing requirements
- Implement S3 lifecycle policies to transition older files to cheaper storage classes
- Use Lambda provisioned concurrency only if consistent low latency is required

### Best Practices

- Regularly review costs with AWS Cost Explorer
- Consider reserved capacity for predictable workloads
- Implement automated scaling based on demand

## Conclusion

By following the recommendations in this report, you can optimize your ETL Pipeline Solution costs while maintaining performance and reliability. Regular monitoring and adjustment of your usage patterns will help ensure cost efficiency as your workload evolves.
