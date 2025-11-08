#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { EtlPipelineStack110720252232 } from '../lib/cdk-app-stack';

const app = new cdk.App();
new EtlPipelineStack110720252232(app, 'EtlPipelineStack110720252232', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
