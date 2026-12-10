# Deploying Thumlify on AWS (single EC2 instance)

This runbook takes Thumlify from this repo to `https://<your-domain>` on one EC2 instance. Every step is either an AWS console action or a command to paste. Expect about an hour the first time, most of it waiting for the domain and DNS.

## What you end up with

```
Browser ──HTTPS──▶ Route 53 (your domain) ──▶ Elastic IP ──▶ EC2 t4g.small
                                                  ├─ web: Caddy (HTTPS, serves the React app)
                                                  │     └─ /api, /images, /health ──▶ api
                                                  └─ api: Express ──▶ MongoDB Atlas, Cloudflare Workers AI
```

- **Containers:** both run with Docker Compose (`docker-compose.yml` in the repo root).
- **HTTPS:** Caddy gets and renews the certificates automatically.
- **Thumbnails:** stored on a Docker volume on the instance's disk, which is backed up by daily snapshots (step 9).

**Rough cost:** about $19/month, plus about $15/year for a .com domain.

| Item | Monthly |
|---|---|
| t4g.small | ~$12 |
| 30 GB disk | ~$2.40 |
| Public IP | ~$3.60 |
| Route 53 zone | $0.50 |
| Snapshots | ~$1 |

## Before you start

1. **Merge the code into `main`** and push it to GitHub. You need the `fix/prod-readiness` and `deploy/aws-ec2` branches. The server deploys whatever is on `main`.
2. **Find your Atlas cluster's AWS region.** In Atlas: Database → your cluster → the region shown on the card, for example `AWS / Frankfurt (eu-central-1)`. **Create every AWS resource below in that same region** (region picker, top right of the AWS console), so database calls stay fast.
3. **Have these at hand:**
   - Your Cloudflare account ID and API token.
   - A new session secret. Generate one with `openssl rand -hex 32`; don't reuse your dev one.

## 1. Buy a domain (Route 53)

1. AWS console → **Route 53** → **Registered domains** → **Register domains**.
2. Search for a name, buy it, and wait for the "registration successful" email. This usually takes 15 minutes, sometimes a few hours.
3. Route 53 creates a **hosted zone** for the domain automatically. You'll add a record to it in step 4.

## 2. Launch the EC2 instance

1. **Create an IAM role first**, so you can connect without SSH:
   - IAM → Roles → Create role → *AWS service* → *EC2*.
   - Attach the policy `AmazonSSMManagedInstanceCore`.
   - Name it `thumlify-ec2`.
2. **Launch the instance:** EC2 → **Launch instance**.
   - **Name:** `thumlify`
   - **AMI:** Amazon Linux 2023, **64-bit (Arm)**
   - **Instance type:** `t4g.small`
   - **Key pair:** *Proceed without a key pair*. You'll use Session Manager.
   - **Network settings** → Create security group `thumlify-web`:
     - **Remove** the SSH (22) rule.
     - Add HTTP (TCP 80) from `0.0.0.0/0`.
     - Add HTTPS (TCP 443) from `0.0.0.0/0`.
     - Add Custom UDP 443 from `0.0.0.0/0` (optional; it enables HTTP/3).
   - **Storage:** 30 GiB **gp3**
   - **Advanced details** → IAM instance profile: `thumlify-ec2`
   - Under **Tags**, add `Backup` = `daily`. Step 9 uses this tag to find the disk.
3. **Give the instance a fixed address:** EC2 → **Elastic IPs** → *Allocate* → select it → *Associate* with the `thumlify` instance. Note the IP.

## 3. Let the server reach MongoDB Atlas

1. **Allow the server's IP:** Atlas → **Network Access** → *Add IP address* → `<Elastic IP>/32`.
   - If `0.0.0.0/0` (allow from anywhere) is in the list, remove it once the deploy works.
2. **Create a database user for production:** Atlas → **Database Access** → *Add new database user*:
   - Authentication: password.
   - Role: *Specific privileges* → `readWrite` on your app's database only.
   - Build the connection string with this user (Atlas → Connect → Drivers).
3. **Consider upgrading the cluster.** The free **M0** tier has **no backups** and **pauses after inactivity**, which already happened once. For real users, move to Flex or M10.

## 4. Point the domain at the server

Route 53 → **Hosted zones** → your domain → **Create record**:

- **Record name:** empty (this is the apex)
- **Type:** A
- **Value:** your Elastic IP
- **TTL:** 300

**Wait until it resolves** before starting the app. Caddy can only get a certificate once the domain points at the server.

```bash
nslookup <your-domain>        # must return the Elastic IP
```

## 5. Prepare the instance

1. **Connect:** EC2 → select the instance → **Connect** → **Session Manager** → Connect.
2. **Install Docker, the Compose and Buildx plugins, and git.** Paste:

```bash
sudo su - ec2-user

# Docker + git
sudo dnf install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user

# Docker Compose and Buildx plugins (not included in the Amazon Linux docker package)
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -fsSL "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-$(uname -m)" \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
BUILDX=$(curl -fsSL https://api.github.com/repos/docker/buildx/releases/latest | grep -m1 '"tag_name"' | cut -d'"' -f4)
sudo curl -fsSL "https://github.com/docker/buildx/releases/download/${BUILDX}/buildx-${BUILDX}.linux-arm64" \
  -o /usr/local/lib/docker/cli-plugins/docker-buildx
sudo chmod +x /usr/local/lib/docker/cli-plugins/*

# 2 GB swap: building the client needs more memory than the instance has
sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile swap swap defaults 0 0' | sudo tee -a /etc/fstab

exit   # log out and back in (sudo su - ec2-user) so the docker group applies
```

3. **Check the install:** log back in with `sudo su - ec2-user`, then run:

```bash
docker compose version && docker buildx version
```

## 6. Get the code onto the server

The repository needs read access from the server. A **deploy key** gives that access for this one repo only.

1. **Create a key on the server:**

```bash
ssh-keygen -t ed25519 -N "" -f ~/.ssh/thumlify_deploy -C "thumlify-ec2"
cat ~/.ssh/thumlify_deploy.pub
```

2. **Add it to GitHub:** repo → **Settings** → **Deploy keys** → *Add deploy key*. Paste the public key and leave **Allow write access** unchecked.
3. **Clone the repo:**

```bash
cat >> ~/.ssh/config <<'EOF'
Host github.com
  IdentityFile ~/.ssh/thumlify_deploy
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config

git clone git@github.com:MuhammadUzaif30/thumbify.git ~/thumlify
cd ~/thumlify
```

## 7. Configure

The configuration lives in two files on the server, both ignored by git.

1. **`.env`** (next to `docker-compose.yml`):

```bash
cp .env.example .env
nano .env          # set DOMAIN=<your-domain>; leave the rest as is
```

2. **`server/.env.production`**, with the API's settings and secrets:

```bash
cat > server/.env.production <<'EOF'
NODE_ENV=production
PORT=3000
MONGO_URI=<connection string for the production Atlas user>
SESSION_SECRET=<new long random string>
CF_ACCOUNT_ID=<Cloudflare account id>
CF_API_TOKEN=<Cloudflare API token>
CLIENT_URL=https://<your-domain>
SERVER_URL=https://<your-domain>
TRUST_PROXY=1
DAILY_GENERATION_LIMIT=10
EOF
chmod 600 server/.env.production
nano server/.env.production   # replace every <...>
```

**Don't set `DNS_SERVERS` here.** It's only for local development.

## 8. Deploy

```bash
chmod +x deploy/deploy.sh
./deploy/deploy.sh
```

- **First run:** it builds both images, which takes about 5–10 minutes on a t4g.small, then starts the stack and waits until `https://<your-domain>/health` answers.
- **If it fails:**
  - Run `docker compose logs --tail=100 api web`.
  - A Caddy certificate error almost always means the DNS record (step 4) or ports 80/443 (step 2) aren't right yet.

**Check it works:**

1. `curl https://<your-domain>/health` returns `{"status":"ok","db":"connected"}`.
2. The site opens over HTTPS. Opening `https://<your-domain>/my-generation` directly and refreshing it still works.
3. You can register, refresh and stay logged in. In the browser's dev tools, the `connect.sid` cookie is `Secure` with `SameSite=Lax`.
4. Generate a thumbnail. It displays and downloads.
5. Run `sudo reboot`. After a minute the site comes back by itself and the thumbnail is still there.

## 9. Backups and monitoring

1. **Daily disk snapshots** (these include the thumbnails volume):
   - EC2 → **Lifecycle Manager** → *Create lifecycle policy* → EBS snapshot policy.
   - Target: volumes tagged `Backup` = `daily`. Schedule: daily. Retention: 7.
   - The tag was set on the instance at launch. Check that the **volume** has it too, and add it there if not.
2. **Automatic recovery when the instance fails:**
   - EC2 → select the instance → *Actions* → *Monitor and troubleshoot* → *Manage CloudWatch alarms*.
   - Alarm on *Status check failed (system)* with action **Recover**.
   - Add an email notification (SNS topic).
3. **Uptime alerts:**
   - Route 53 → **Health checks** → *Create*.
   - Protocol HTTPS, domain `<your-domain>`, path `/health`.
   - Create an alarm that emails you.
4. **Cost alert:** Billing → **Budgets** → *Create budget* → monthly cost budget of $30 with an email alert.

## Day-to-day operations

| Task | Command (in `~/thumlify` as `ec2-user`) |
|---|---|
| Deploy the latest `main` | `./deploy/deploy.sh` |
| Follow the logs | `docker compose logs -f api` (or `web`) |
| Status | `docker compose ps` |
| Restart the API | `docker compose restart api` |
| Roll back | `git checkout <older-commit> && docker compose up -d --build` |
| Change settings | edit `server/.env.production`, then `docker compose up -d api` |

**Don't delete the `thumlify_thumbnails` or `thumlify_caddy_data` volumes.** They hold the generated images and the HTTPS certificates. `docker compose down` keeps them; `docker compose down -v` deletes them.

## After go-live

- Point any old links at the new domain, then turn off the old Vercel deployments.
- In Atlas, remove `0.0.0.0/0` from Network Access if it's still listed.
- Thumbnails created during development have image URLs pointing at `localhost`, so they won't display in production.
