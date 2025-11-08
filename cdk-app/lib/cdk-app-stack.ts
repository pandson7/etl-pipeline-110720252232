import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as glue from 'aws-cdk-lib/aws-glue';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';

export class EtlPipelineStack110720252232 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '110720252232';

    // S3 Buckets
    const inputBucket = new s3.Bucket(this, `EtlInputBucket${suffix}`, {
      bucketName: `etl-input-bucket-${suffix}`,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.POST, s3.HttpMethods.PUT],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
      }],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const outputBucket = new s3.Bucket(this, `EtlOutputBucket${suffix}`, {
      bucketName: `etl-output-bucket-${suffix}`,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.POST],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
      }],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // DynamoDB Table
    const jobsTable = new dynamodb.Table(this, `EtlJobsTable${suffix}`, {
      tableName: `etl-jobs-metadata-${suffix}`,
      partitionKey: { name: 'jobId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    jobsTable.autoScaleReadCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    });

    jobsTable.autoScaleWriteCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    });

    // Glue Job Role
    const glueRole = new iam.Role(this, `GlueJobRole${suffix}`, {
      assumedBy: new iam.ServicePrincipal('glue.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSGlueServiceRole'),
      ],
    });

    inputBucket.grantReadWrite(glueRole);
    outputBucket.grantReadWrite(glueRole);
    jobsTable.grantReadWriteData(glueRole);

    // Glue Job
    const glueJob = new glue.CfnJob(this, `EtlGlueJob${suffix}`, {
      name: `etl-parquet-to-json-${suffix}`,
      role: glueRole.roleArn,
      command: {
        name: 'glueetl',
        scriptLocation: `s3://${inputBucket.bucketName}/scripts/etl_script.py`,
        pythonVersion: '3',
      },
      defaultArguments: {
        '--job-language': 'python',
        '--INPUT_BUCKET': inputBucket.bucketName,
        '--OUTPUT_BUCKET': outputBucket.bucketName,
        '--DYNAMODB_TABLE': jobsTable.tableName,
      },
      glueVersion: '4.0',
      maxRetries: 0,
      timeout: 60,
      allocatedCapacity: 2,
    });

    // Lambda Role
    const lambdaRole = new iam.Role(this, `LambdaRole${suffix}`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    inputBucket.grantReadWrite(lambdaRole);
    outputBucket.grantReadWrite(lambdaRole);
    jobsTable.grantReadWriteData(lambdaRole);
    lambdaRole.addToPolicy(new iam.PolicyStatement({
      actions: ['glue:StartJobRun', 'glue:GetJobRun'],
      resources: [`arn:aws:glue:${this.region}:${this.account}:job/${glueJob.name}`],
    }));

    // Lambda Functions
    const uploadLambda = new lambda.Function(this, `UploadLambda${suffix}`, {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { DynamoDBClient, PutItemCommand } = require('@aws-sdk/client-dynamodb');

const s3 = new S3Client({});
const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const { fileName } = JSON.parse(event.body);
    const jobId = Date.now().toString();
    const key = \`input/\${jobId}-\${fileName}\`;

    const command = new PutObjectCommand({
      Bucket: process.env.INPUT_BUCKET,
      Key: key,
      ContentType: 'application/octet-stream'
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

    await dynamodb.send(new PutItemCommand({
      TableName: process.env.DYNAMODB_TABLE,
      Item: {
        jobId: { S: jobId },
        fileName: { S: fileName },
        jobStatus: { S: 'PENDING' },
        uploadTimestamp: { S: new Date().toISOString() },
        inputS3Key: { S: key }
      }
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ jobId, uploadUrl, fileName })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        INPUT_BUCKET: inputBucket.bucketName,
        DYNAMODB_TABLE: jobsTable.tableName,
      },
      role: lambdaRole,
    });

    const jobsLambda = new lambda.Function(this, `JobsLambda${suffix}`, {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { GlueClient, StartJobRunCommand, GetJobRunCommand } = require('@aws-sdk/client-glue');
const { DynamoDBClient, ScanCommand, GetItemCommand, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');

const glue = new GlueClient({});
const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    if (event.httpMethod === 'POST') {
      const { jobId } = JSON.parse(event.body);
      
      const result = await glue.send(new StartJobRunCommand({
        JobName: process.env.GLUE_JOB_NAME,
        Arguments: {
          '--ETL_JOB_ID': jobId
        }
      }));

      await dynamodb.send(new UpdateItemCommand({
        TableName: process.env.DYNAMODB_TABLE,
        Key: { jobId: { S: jobId } },
        UpdateExpression: 'SET jobStatus = :status, startTime = :startTime, glueJobRunId = :runId',
        ExpressionAttributeValues: {
          ':status': { S: 'RUNNING' },
          ':startTime': { S: new Date().toISOString() },
          ':runId': { S: result.JobRunId }
        }
      }));

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ jobId, status: 'RUNNING', glueJobRunId: result.JobRunId })
      };
    } else {
      const result = await dynamodb.send(new ScanCommand({
        TableName: process.env.DYNAMODB_TABLE
      }));

      const jobs = result.Items.map(item => ({
        jobId: item.jobId.S,
        fileName: item.fileName.S,
        status: item.jobStatus.S,
        timestamp: item.uploadTimestamp.S
      }));

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ jobs })
      };
    }
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        GLUE_JOB_NAME: glueJob.name!,
        DYNAMODB_TABLE: jobsTable.tableName,
      },
      role: lambdaRole,
    });

    const downloadLambda = new lambda.Function(this, `DownloadLambda${suffix}`, {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { DynamoDBClient, GetItemCommand } = require('@aws-sdk/client-dynamodb');

const s3 = new S3Client({});
const dynamodb = new DynamoDBClient({});

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'OPTIONS,GET'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const jobId = event.pathParameters.id;

    const result = await dynamodb.send(new GetItemCommand({
      TableName: process.env.DYNAMODB_TABLE,
      Key: { jobId: { S: jobId } }
    }));

    if (!result.Item || !result.Item.outputS3Key) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Job not found or not completed' })
      };
    }

    const command = new GetObjectCommand({
      Bucket: process.env.OUTPUT_BUCKET,
      Key: result.Item.outputS3Key.S
    });

    const downloadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        downloadUrl,
        fileName: result.Item.fileName.S,
        jobDetails: {
          jobId: result.Item.jobId.S,
          status: result.Item.jobStatus.S,
          recordCount: result.Item.recordCount?.N,
          fileSize: result.Item.fileSize?.N
        }
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        OUTPUT_BUCKET: outputBucket.bucketName,
        DYNAMODB_TABLE: jobsTable.tableName,
      },
      role: lambdaRole,
    });

    // API Gateway
    const api = new apigateway.RestApi(this, `EtlApi${suffix}`, {
      restApiName: `etl-pipeline-api-${suffix}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
      },
    });

    const apiResource = api.root.addResource('api');
    
    const uploadResource = apiResource.addResource('upload');
    uploadResource.addMethod('POST', new apigateway.LambdaIntegration(uploadLambda));

    const jobsResource = apiResource.addResource('jobs');
    jobsResource.addMethod('GET', new apigateway.LambdaIntegration(jobsLambda));
    jobsResource.addMethod('POST', new apigateway.LambdaIntegration(jobsLambda));

    const downloadResource = apiResource.addResource('download');
    const downloadIdResource = downloadResource.addResource('{id}');
    downloadIdResource.addMethod('GET', new apigateway.LambdaIntegration(downloadLambda));

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'InputBucketName', {
      value: inputBucket.bucketName,
      description: 'Input S3 Bucket Name',
    });

    new cdk.CfnOutput(this, 'OutputBucketName', {
      value: outputBucket.bucketName,
      description: 'Output S3 Bucket Name',
    });
  }
}
