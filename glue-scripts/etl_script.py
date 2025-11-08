import sys
import boto3
from awsglue.transforms import *
from awsglue.utils import getResolvedOptions
from pyspark.context import SparkContext
from awsglue.context import GlueContext
from awsglue.job import Job
from pyspark.sql import SparkSession
from datetime import datetime
import json

# Get job arguments
args = getResolvedOptions(sys.argv, ['JOB_NAME', 'ETL_JOB_ID', 'INPUT_BUCKET', 'OUTPUT_BUCKET', 'DYNAMODB_TABLE'])

# Initialize Spark and Glue contexts
sc = SparkContext()
glueContext = GlueContext(sc)
spark = glueContext.spark_session
job = Job(glueContext)
job.init(args['JOB_NAME'], args)

# Initialize AWS clients
dynamodb = boto3.client('dynamodb')
s3 = boto3.client('s3')

def update_job_status(job_id, status, **kwargs):
    """Update job status in DynamoDB"""
    update_expression = "SET jobStatus = :status"
    expression_values = {':status': {'S': status}}
    
    if 'error_message' in kwargs:
        update_expression += ", errorMessage = :error"
        expression_values[':error'] = {'S': kwargs['error_message']}
    
    if 'record_count' in kwargs:
        update_expression += ", recordCount = :count"
        expression_values[':count'] = {'N': str(kwargs['record_count'])}
    
    if 'file_size' in kwargs:
        update_expression += ", fileSize = :size"
        expression_values[':size'] = {'N': str(kwargs['file_size'])}
    
    if 'output_s3_key' in kwargs:
        update_expression += ", outputS3Key = :output"
        expression_values[':output'] = {'S': kwargs['output_s3_key']}
    
    if status in ['COMPLETED', 'FAILED']:
        update_expression += ", endTime = :endTime"
        expression_values[':endTime'] = {'S': datetime.now().isoformat()}
    
    try:
        dynamodb.update_item(
            TableName=args['DYNAMODB_TABLE'],
            Key={'jobId': {'S': job_id}},
            UpdateExpression=update_expression,
            ExpressionAttributeValues=expression_values
        )
    except Exception as e:
        print(f"Error updating DynamoDB: {str(e)}")

try:
    job_id = args['ETL_JOB_ID']
    
    # Get job details from DynamoDB
    response = dynamodb.get_item(
        TableName=args['DYNAMODB_TABLE'],
        Key={'jobId': {'S': job_id}}
    )
    
    if 'Item' not in response:
        raise Exception(f"Job {job_id} not found in DynamoDB")
    
    input_s3_key = response['Item']['inputS3Key']['S']
    input_path = f"s3://{args['INPUT_BUCKET']}/{input_s3_key}"
    
    print(f"Processing file: {input_path}")
    
    # Read parquet file
    df = spark.read.parquet(input_path)
    
    # Get record count and file size
    record_count = df.count()
    
    # Get file size from S3
    s3_response = s3.head_object(Bucket=args['INPUT_BUCKET'], Key=input_s3_key)
    file_size = s3_response['ContentLength']
    
    print(f"Record count: {record_count}")
    print(f"File size: {file_size} bytes")
    
    # Convert to JSON and write to output bucket
    output_key = f"output/{job_id}-output.json"
    output_path = f"s3://{args['OUTPUT_BUCKET']}/{output_key}"
    
    # Write as JSON (single file)
    df.coalesce(1).write.mode('overwrite').json(output_path)
    
    # Find the actual JSON file created by Spark
    import boto3
    s3_client = boto3.client('s3')
    
    # List objects in the output directory
    response = s3_client.list_objects_v2(
        Bucket=args['OUTPUT_BUCKET'],
        Prefix=f"{output_key}/"
    )
    
    # Find the JSON file (not _SUCCESS file)
    json_file_key = None
    for obj in response.get('Contents', []):
        if obj['Key'].endswith('.json'):
            json_file_key = obj['Key']
            break
    
    if not json_file_key:
        raise Exception("No JSON output file found")
    
    # Update job status to completed
    update_job_status(
        job_id, 
        'COMPLETED',
        record_count=record_count,
        file_size=file_size,
        output_s3_key=json_file_key
    )
    
    print(f"ETL job completed successfully. Output written to: {output_path}")

except Exception as e:
    error_message = str(e)
    print(f"ETL job failed: {error_message}")
    
    # Update job status to failed
    update_job_status(job_id, 'FAILED', error_message=error_message)
    
    raise e

finally:
    job.commit()
