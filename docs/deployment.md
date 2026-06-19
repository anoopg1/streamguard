# Deployment Guide — Hetzner VPS (Ubuntu 24)

## 1. Provision Server

Create a Hetzner CX22 (or higher) running Ubuntu 24.04. Add your SSH key during provisioning.

## 2. Initial Setup

```bash
ssh root@<server-ip>
apt update && apt upgrade -y
adduser streamguard
usermod -aG sudo streamguard
# Copy SSH key to new user
rsync --archive --chown=streamguard:streamguard ~/.ssh /home/streamguard
su - streamguard
```

## 3. Firewall (UFW)

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

## 4. Node.js 20 via nvm

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
nvm alias default 20
node -v  # should print v20.x
```

## 5. PostgreSQL 16

```bash
sudo apt install -y postgresql-16
sudo systemctl enable --now postgresql

# Create DB and user
sudo -u postgres psql << 'EOF'
CREATE USER streamguard_user WITH PASSWORD 'strong-password-here';
CREATE DATABASE streamguard OWNER streamguard_user;
GRANT ALL PRIVILEGES ON DATABASE streamguard TO streamguard_user;
EOF
```

## 6. Clone and Configure

```bash
cd /home/streamguard
git clone https://github.com/your-org/streamguard.git
cd streamguard/backend
cp .env.example .env
nano .env   # fill in all values
```

## 7. Install Dependencies & Migrate

```bash
cd /home/streamguard/streamguard/backend
npm install --omit=dev
npm run migrate
```

## 8. PM2 Process Manager

```bash
npm install -g pm2

# Create ecosystem config
cat > /home/streamguard/streamguard/ecosystem.config.cjs << 'EOF'
module.exports = {
  apps: [{
    name: 'streamguard-backend',
    script: './backend/src/index.js',
    cwd: '/home/streamguard/streamguard',
    interpreter: 'node',
    env: {
      NODE_ENV: 'production'
    },
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss',
    max_restarts: 10,
    restart_delay: 3000
  }]
}
EOF

pm2 start ecosystem.config.cjs
pm2 save
pm2 startup    # follow the printed command to enable auto-start
```

## 9. Build Web Dashboard

```bash
cd /home/streamguard/streamguard/web
npm install
VITE_API_URL=https://your-domain.com VITE_WS_URL=wss://your-domain.com npm run build
```

## 10. Nginx

```bash
sudo apt install -y nginx

sudo tee /etc/nginx/sites-available/streamguard << 'EOF'
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate     /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_ciphers         HIGH:!aNULL:!MD5;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header Referrer-Policy strict-origin-when-cross-origin;

    # Serve React SPA
    root /home/streamguard/streamguard/web/dist;
    index index.html;
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API to backend
    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WebSocket proxy
    location /ws {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 3600s;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/streamguard /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 11. SSL via Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
# Certbot auto-renews — verify with:
sudo certbot renew --dry-run
```

## 12. Deploy Updates

```bash
#!/bin/bash
# save as /home/streamguard/streamguard/deploy.sh
set -e
cd /home/streamguard/streamguard
git pull origin main
cd backend
npm install --omit=dev
npm run migrate
cd ..
pm2 restart streamguard-backend
cd web
npm install
npm run build
echo "Deploy complete."
```

```bash
chmod +x deploy.sh
./deploy.sh
```

## Monitoring

```bash
pm2 status
pm2 logs streamguard-backend --lines 100
pm2 monit
```
