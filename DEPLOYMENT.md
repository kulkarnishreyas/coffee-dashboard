# What is needed to deploy

The workflows are already in this repo. To make `deploy.yml` work you need to do
**four things once**: 3 in AWS, 1 in GitHub.

## 1. Values you need to collect

| Value | Example | Where to find it |
|---|---|---|
| GitHub username | `kulkarnishreyas` | github.com/**username** — case must match exactly |
| Repository name | `coffee-dashboard` | the repo you push this code to |
| AWS account ID | `123456789012` | AWS console → top-right account menu |
| AWS region | `ap-south-1` | the region you create the Lambda in (top-right of console) |
| Lambda function name | `coffee-dashboard` | you choose it in step 2 |
| Deploy role name | `github-actions-deploy-dashboard` | you choose it in step 3 |

## 2. AWS: create the Lambda function (console, once)

Lambda → **Create function** → Author from scratch
- Name: `<FUNCTION_NAME>` · Runtime: **Node.js 22.x** (or newer) · Architecture: arm64
- Permissions: *Create a new role with basic Lambda permissions*
- Additional configurations → ✅ **Enable function URL** → Auth type **NONE**
- After creation: Configuration → General → Memory **256 MB**, Timeout **10 s**
- Handler must be `index.handler` (default) — matches `lambda/index.mjs`
- Copy the **Function URL** (`https://xxxx.lambda-url.<region>.on.aws/`)

The function starts with AWS's "Hello from Lambda!" code; the first pipeline run replaces it.

## 3. AWS: let GitHub Actions log in without keys (OIDC, once)

**a) Identity provider** — IAM → Identity providers → Add provider
- Type: OpenID Connect
- Provider URL: `https://token.actions.githubusercontent.com`
- Audience: `sts.amazonaws.com`

**b) Deploy role** — IAM → Roles → Create role → **Custom trust policy**
- Paste [`aws/trust-policy.json`](aws/trust-policy.json) after replacing
  `<AWS_ACCOUNT_ID>`, `<GITHUB_USER>`, `<GITHUB_USER_ID>`, `<REPO_NAME>`, `<REPO_ID>`

  > **The `sub` value must match what GitHub actually sends, exactly.** GitHub's OIDC
  > `sub` claim can include immutable numeric IDs:
  > `repo:OWNER@OWNER_ID/REPO@REPO_ID:ref:refs/heads/main` (older repos/docs show
  > `repo:OWNER/REPO:ref:refs/heads/main`). Get the IDs from
  > `https://api.github.com/repos/OWNER/REPO` (`owner.id` and `id`). If the deploy fails
  > with *Not authorized to perform sts:AssumeRoleWithWebIdentity*, compare the `sub`
  > in your trust policy with the token's real `sub`.
- Skip "Add permissions" → name the role → Create
- Open the role → Add permissions → **Create inline policy** → JSON → paste
  [`aws/deploy-policy.json`](aws/deploy-policy.json) after replacing
  `<AWS_REGION>`, `<AWS_ACCOUNT_ID>`, `<FUNCTION_NAME>`
- Copy the role **ARN**: `arn:aws:iam::<AWS_ACCOUNT_ID>:role/<ROLE_NAME>`

Or with the AWS CLI (after filling in the JSON files):

```bash
aws iam create-open-id-connect-provider --url https://token.actions.githubusercontent.com --client-id-list sts.amazonaws.com
aws iam create-role --role-name github-actions-deploy-dashboard --assume-role-policy-document file://aws/trust-policy.json
aws iam put-role-policy --role-name github-actions-deploy-dashboard --policy-name deploy-lambda --policy-document file://aws/deploy-policy.json
```

## 4. GitHub: secrets & variables (repo → Settings → Secrets and variables → Actions)

| Kind | Name | Value | Used in `deploy.yml` as |
|---|---|---|---|
| Secret | `AWS_ROLE_ARN` | `arn:aws:iam::<AWS_ACCOUNT_ID>:role/<ROLE_NAME>` | `${{ secrets.AWS_ROLE_ARN }}` |
| Variable | `AWS_REGION` | e.g. `ap-south-1` | `${{ vars.AWS_REGION }}` |
| Variable | `LAMBDA_FUNCTION_NAME` | e.g. `coffee-dashboard` | `${{ vars.LAMBDA_FUNCTION_NAME }}` |
| Variable | `FUNCTION_URL` | `https://xxxx.lambda-url.<region>.on.aws/` | `${{ vars.FUNCTION_URL }}` |

No AWS access keys are needed anywhere.

## 5. Deploy

Push to `main` (or Actions → *Deploy to AWS Lambda* → **Run workflow**). Open the
Function URL: the dashboard should say **Data source: AWS Lambda (live)** and the
footer shows the deployed commit.

## 6. Recommended: protect `main`

Settings → Rules → Rulesets → New branch ruleset → target default branch →
✅ Require a pull request (0 approvals if solo) · ✅ Require status checks → `build`
· ✅ Block force pushes. (Run the CI workflow once first so the `build` check is selectable.
Enforced on public repos, or private repos on paid plans.)
