# AWS EC2 Free Plan Setup (Auto-Start + Auto-Stop)

This setup runs the full Docker backend (`cloud-deploy/Dockerfile`) on an **8 GB RAM AWS EC2** instance (`t3.large`, Ubuntu 24.04, 30 GB EBS) with:
- **Auto-start:** Vercel's `/api/server-status` wakes the EC2 instance via `StartInstances` when a user opens the app (while displaying the **Forensic Signal Catcher** mini-game during the ~60–90s boot).
- **Auto-stop:** `forensics-idle-stop.timer` shuts down (stops) the EC2 instance after **15 minutes** of inactivity.

## 1. Launch the EC2 Instance
1. In AWS Console -> **EC2** -> **Launch instance**:
   - **OS:** Ubuntu Server 24.04 LTS
   - **Instance type:** `t3.large` (2 vCPU, 8 GiB RAM)
   - **Storage:** `30 GiB gp3`
   - **Security Group:** Allow inbound `22` (SSH from your IP), `80` (HTTP), and `443` (HTTPS).
   - **Advanced details -> Shutdown behavior:** Set to **Stop** (not Terminate!).
   - *(Recommended)* Allocate and associate an **Elastic IP** to the instance so its public IP doesn't change when stopped and started.
2. SSH into the instance and run:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/rahakartik83-dotcom/ai-forensics-assistant/main/cloud-deploy/aws/setup_ec2.sh -o setup_ec2.sh
   bash setup_ec2.sh
   ```
3. Edit `/etc/forensics.env` with your Hugging Face **Read** token (`HF_TOKEN`), then restart:
   ```bash
   sudo systemctl restart forensics-api
   ```
4. Enable HTTPS in `/etc/caddy/Caddyfile` (using your domain or `<EC2_PUBLIC_IP>.sslip.io`):
   ```caddy
   <EC2_PUBLIC_IP>.sslip.io {
       reverse_proxy 127.0.0.1:8080
       log {
           output file /var/log/caddy/forensics-access.log
       }
   }
   ```
   Then run `sudo mkdir -p /var/log/caddy && sudo chown caddy:caddy /var/log/caddy && sudo systemctl reload caddy`.

## 2. Create Least-Privilege IAM User for Vercel Auto-Start
Create an IAM user with **only** these permissions on your EC2 instance ARN:
- `ec2:DescribeInstances`
- `ec2:StartInstances`

## 3. Set Vercel Environment Variables & Redeploy
In Vercel (**Project Settings -> Environment Variables**):
- `VITE_API_BASE_URL` = `https://<EC2_PUBLIC_IP>.sslip.io`
- `AWS_ACCESS_KEY_ID` = `<iam-access-key>`
- `AWS_SECRET_ACCESS_KEY` = `<iam-secret-key>`
- `AWS_REGION` = `<e.g. ap-south-1>`
- `AWS_EC2_INSTANCE_ID` = `<i-xxxxxxxxxxxx>`

Then redeploy Vercel so `VITE_API_BASE_URL` is baked into the Vite frontend bundle.
