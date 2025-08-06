import { S3Client } from '@aws-sdk/client-s3';
import { logger } from './logger';

export interface AwsS3Config {
  bucketName: string;
  region?: string;
  serviceName?: string;
}

export class AwsS3Helper {
  static createS3Client(config: AwsS3Config): S3Client {
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const sessionToken = process.env.AWS_SESSION_TOKEN;
    const region = config.region || process.env.AWS_REGION || 'eu-central-1';
    const useIamRole = process.env.AWS_USE_IAM_ROLE;
    const serviceName = config.serviceName || 'Unknown Service';

    logger.log(`${serviceName} - AWS Credentials Check:`, {
      useIamRole,
      hasAccessKey: !!accessKeyId,
      hasSecretKey: !!secretAccessKey,
      hasSessionToken: !!sessionToken,
      region
    });

    if (!config.bucketName) {
      logger.error(`${serviceName} - AWS bucket name is not configured`);
      throw new Error(`${serviceName} - AWS bucket name is not configured`);
    }

    // Configure the S3 client based on whether we're using IAM role or explicit credentials
    if (useIamRole === 'true') {
      // AWS SDK will automatically use the instance profile/pod IAM role
      const s3Client = new S3Client({ 
        region,
        // Add these options for better cross-region support
        useAccelerateEndpoint: false,
        forcePathStyle: false, 
        followRegionRedirects: true // Enable following region redirects
      });
      logger.log(`Using IAM role credentials for AWS - ${serviceName}`);
      return s3Client;
    } else {
      // For development, use provided credentials
      const s3Client = new S3Client({
        region,
        credentials: accessKeyId && secretAccessKey ? {
          accessKeyId,
          secretAccessKey,
          sessionToken
        } : undefined
      });
      logger.log(`Using environment variables for AWS credentials - ${serviceName}`);
      return s3Client;
    }
  }

  static async executeS3CommandWithRegionHandling<T>(s3Client: S3Client, command: any): Promise<T> {
    try {
      return await s3Client.send(command) as T;
    } catch (error: any) {
      logger.error(`Error executing S3 command:`, error);
      
      // Handle specific AWS errors
      if (error.name === 'ExpiredToken') {
        throw new Error(`The provided token has expired.`);
      } else if (error.name === 'AccessDenied') {
        throw new Error(`Access denied to S3 bucket.`);
      } else if (error.name === 'NoSuchBucket') {
        throw new Error(`S3 bucket does not exist.`);
      } else if (error.name === 'NoSuchKey') {
        throw new Error(`S3 object not found.`);
      } else {
        throw new Error(`S3 operation failed: ${error.message}`);
      }
    }
  }
} 