# Deployment Guide

This directory contains all the infrastructure and deployment configurations for the Test Analytics Dashboard.

## Overview

The application is deployed on **AWS EKS (Elastic Kubernetes Service)** using **Terraform** for infrastructure management and **Kubernetes** for container orchestration. The deployment uses a multi-container setup with separate client and server containers.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   AWS EKS       │    │   AWS S3        │    │   AWS SSM       │
│   (Kubernetes)  │    │   (Test Reports)│    │   (Secrets)     │
│                 │    │                 │    │                 │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │   Ingress   │ │    │ │ Playwright  │ │    │ │ API Tokens  │ │
│ │   (ALB)     │ │    │ │ Reports     │ │    │ │ Credentials │ │
│ └─────────────┘ │    │ └─────────────┘ │    │ └─────────────┘ │
│                 │    │                 │    │                 │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │   Service   │ │    │ │ Unit Tests  │ │    │ │ Google      │ │
│ │   (NodePort)│ │    │ │ Reports     │ │    │ │ Credentials │ │
│ └─────────────┘ │    │ └─────────────┘ │    │ └─────────────┘ │
│                 │    │                 │    │                 │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │  Pod        │ │    │ │ Integration │ │    │ │ SonarQube   │ │
│ │ ┌─────────┐ │ │    │ │ Reports     │ │    │ │ Credentials │ │
│ │ │ Client  │ │ │    │ └─────────────┘ │    │ └─────────────┘ │
│ │ │ (Nginx) │ │ │    │                 │    │                 │
│ │ └─────────┘ │ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │ ┌─────────┐ │ │    │ │ PHP XML     │ │    │ │ AWS IAM     │ │
│ │ │ Server  │ │ │    │ │ Reports     │ │    │ │ (Pod        │ │
│ │ │ (Node)  │ │ │    │ └─────────────┘ │    │ │ Identity)   │ │
│ │ └─────────┘ │ │    │                 │    │ └─────────────┘ │
│ └─────────────┘ │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Infrastructure Components

### 1. **Kubernetes Resources**

#### Deployment (`deployment.yaml`)
- **Multi-container pod** with client (Nginx) and server (Node.js)
- **Resource limits**: 
  - Server: 256Mi-512Mi RAM, 200m-500m CPU
  - Client: 128Mi-256Mi RAM, 100m-200m CPU
- **Volume mounts** for secrets and Google credentials
- **Environment variables** from ConfigMap and Secrets

#### Service (`service.yaml`)
- **NodePort service** exposing port 80
- **Load balancer** integration with AWS ALB

#### Ingress (`ingress.yaml`)
- **AWS ALB Ingress Controller**
- **HTTPS termination** with ACM certificate
- **Internal scheme** (not internet-facing)
- **Domain**: `testing-analytics.intranet.studocu.com`

#### Service Account (`serviceaccount.yaml`)
- **Pod identity** for AWS IAM integration
- **Secrets access** via AWS Secrets Manager

### 2. **AWS Infrastructure (Terraform)**

#### IAM Configuration (`iam.tf`)
- **Pod identity** for EKS service account
- **S3 access** for test report buckets:
  - `playwright.reports`
  - `dev.studocu.php-coverage`
  - `dev.studocu.playwright-output`
- **SSM Parameter Store** access for secrets
- **KMS decryption** permissions

#### Provider Configuration (`main.tf`)
- **Primary region**: `eu-central-1`
- **EKS region**: `us-east-1` (Virginia)
- **Cross-account role assumption** for EKS deployment

### 3. **Secrets Management (`secrets.yaml`)**

#### SecretProviderClass
- **AWS Secrets Store CSI Driver** integration
- **SSM Parameter Store** as secret source
- **Pod identity** authentication

#### Managed Secrets
- `SHORTCUT_API_TOKEN` - Bug tracking API access
- `SONAR_TOKEN` - SonarQube integration
- `GOOGLE_APPLICATION_CREDENTIALS` - Google Sheets API

## Deployment Process

### 1. **Image Building and Pushing**

```bash
# Build and push Docker images to ECR
./build-and-push-images-to-ecr.sh
```

**Environment Variables Required:**
- `AWS_ACCOUNT_ID` - AWS account ID
- `ECR_REGION` - ECR repository region
- `ECR_REPOSITORY` - ECR repository name
- `TIMESTAMP` - Build timestamp

**Process:**
1. **ECR Authentication** - Login to AWS ECR
2. **Multi-platform Build** - Build for `linux/amd64` (EKS requirement)
3. **Image Tagging** - Tag with timestamp for versioning
4. **Push to ECR** - Upload client and server images

### 2. **Infrastructure Deployment**

```bash
# Deploy Terraform infrastructure
cd deploy
terraform init
terraform plan
terraform apply
```

**What it deploys:**
- **IAM roles and policies** for pod identity
- **EKS pod identity** configuration
- **Cross-region** provider setup

### 3. **Kubernetes Deployment**

```bash
# Deploy to Kubernetes
kubectl apply -f deploy/
```

**Deployment order:**
1. **Service Account** - Pod identity setup
2. **Secrets** - SecretProviderClass configuration
3. **ConfigMap** - Environment variables
4. **Deployment** - Application containers
5. **Service** - Network exposure
6. **Ingress** - External access

## Environment Configuration

### **Production Environment**
- **Cluster**: `toolshed` (EKS)
- **Namespace**: `test-analytics`
- **Domain**: `testing-analytics.intranet.studocu.com`
- **Scheme**: Internal (not internet-facing)
- **SSL**: AWS ACM certificate

### **Resource Allocation**
- **Replicas**: 1 (can be scaled as needed)
- **Memory**: 384Mi total (256Mi server + 128Mi client)
- **CPU**: 300m total (200m server + 100m client)

## Monitoring and Maintenance

### **Logs**
- **Kubernetes logs**: `kubectl logs -f deployment/test-analytics`
- **Pod logs**: `kubectl logs -f pod/<pod-name> -c server`

### **Health Checks**
- **Ingress health**: ALB health checks on port 80
- **Application health**: Kubernetes readiness/liveness probes

### **Scaling**
- **Horizontal scaling**: `kubectl scale deployment test-analytics --replicas=3`
- **Vertical scaling**: Modify resource limits in `deployment.yaml`

## Troubleshooting

### **Common Issues**

1. **Image Pull Errors**
   ```bash
   # Check ECR authentication
   aws ecr get-login-password --region eu-west-1 | docker login --username AWS --password-stdin $ECR_URL
   ```

2. **Pod Identity Issues**
   ```bash
   # Verify IAM role attachment
   kubectl describe serviceaccount test-analytics
   ```

3. **Secrets Access**
   ```bash
   # Check secret mounting
   kubectl describe pod <pod-name>
   kubectl exec <pod-name> -c server -- ls /mnt/secrets-store
   ```

4. **Network Issues**
   ```bash
   # Test service connectivity
   kubectl port-forward service/test-analytics 8080:80
   curl http://localhost:8080
   ```

### **Debugging Commands**

```bash
# Get pod status
kubectl get pods -n test-analytics

# Describe deployment
kubectl describe deployment test-analytics

# Check events
kubectl get events -n test-analytics --sort-by='.lastTimestamp'

# Access application logs
kubectl logs -f deployment/test-analytics -c server
kubectl logs -f deployment/test-analytics -c client
```

 