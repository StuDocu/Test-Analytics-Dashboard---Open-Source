provider "aws" {
  region = "eu-central-1"
  default_tags {
    tags = local.tags
  }
}

provider "aws" {
  alias  = "virginia-eks"
  region = "us-east-1"
  assume_role {
    role_arn = "arn:aws:iam::388073764231:role/EKSDeployAssumable"
  }
  default_tags {
    tags = local.tags
  }
}

locals {
  tags = {
    Environment = "Shared"
    Component   = "TestAnalytics"
    Origin      = "Terraform"
    Owner       = "QA"
  }
}
