# It creates a pod identity for the test-analytics service account in the toolshed cluster
# and attaches a custom IAM policy to it.
module "test-analytics_pod_policy" {
  source  = "terraform-aws-modules/iam/aws//modules/iam-policy"
  version = "~> 5"

  name        = "TestAnalyticsPod"
  description = "This allows extra action over the default attached by the module"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = [
          "s3:*"
        ],
        Effect = "Allow",
        Resource = [
          "arn:aws:s3:::playwright.reports*",
          "arn:aws:s3:::playwright.reports*/*",
          "arn:aws:s3:::dev.studocu.php-coverage*",
          "arn:aws:s3:::dev.studocu.php-coverage*/*",
          "arn:aws:s3:::dev.studocu.playwright-output*",
          "arn:aws:s3:::dev.studocu.playwright-output*/*",
        ]
      },
      {
        Action = [
          "ssm:*"
        ],
        Effect = "Allow",
        Resource = [
          "arn:aws:ssm:eu-west-1:388073764231:parameter/CI/TestAnalytics/*",
        ]
      },
      {
        Action = [
          "kms:Decrypt"
        ],
        Effect = "Allow",
        Resource = [
          "arn:aws:kms:eu-west-1:388073764231:key/ba746747-e06a-4fda-a011-c18a4d694482",
        ]
      },
    ]
  })
  tags = {
    Name = "TestAnalyticsPodPolicy"
  }
}

module "test-analytics_pod_identity" {
  source  = "terraform-aws-modules/eks-pod-identity/aws"
  version = "~> 1.11"
  providers = {
    aws = aws.virginia-eks
  }

  name            = "TestAnalyticsPod"
  use_name_prefix = "true"

  associations = {
    test-analytics = {
      cluster_name    = "toolshed"
      namespace       = "test-analytics"
      service_account = "test-analytics"
    }
  }

  additional_policy_arns = {
    test-analytics_s3_access = module.test-analytics_pod_policy.arn
  }

  tags = {
    Name = "TestAnalyticsPod"
  }
}
