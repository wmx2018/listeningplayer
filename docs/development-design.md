# 听写咘 (Dictation Boo) - 开发设计说明书

## 一、项目概述

### 1.1 项目简介

**听写咘**是一款面向学生的自主单词、词语听写学习软件，提供听写练习、错词管理、学习统计等核心功能。系统采用前后端分离架构，分为学生端和管理端两个角色，支持多学科、多版本的学习材料管理。

### 1.2 核心功能

| 模块 | 学生端 | 管理端 |
|------|--------|--------|
| 用户认证 | 登录/注册 | 管理员登录 |
| 学习配置 | 年级/学科/版本配置 | 系统设置管理 |
| 听写练习 | 单元听写、目录听写、全部听写 | - |
| 错词管理 | 错词查看、错词听写 | - |
| 材料管理 | - | 单词/单元/目录增删改查 |
| 统计分析 | - | 学习数据统计 |

---

## 二、技术架构

### 2.1 技术栈

| 分类 | 技术 | 版本 |
|------|------|------|
| 前端框架 | React | 18.3.1 |
| 前端构建 | Vite | 6.3.5 |
| 前端语言 | TypeScript | 5.8.3 |
| CSS框架 | TailwindCSS | 3.4.17 |
| 状态管理 | Zustand | 5.0.3 |
| 路由管理 | React Router DOM | 7.3.0 |
| 图标库 | Lucide React | 0.511.0 |
| 后端框架 | Express | 4.21.2 |
| 后端语言 | TypeScript | 5.8.3 |
| 数据库 | MySQL | 8.0+ |
| 数据库驱动 | mysql2 | 3.22.6 |
| 密码加密 | bcryptjs | 3.0.3 |
| 跨域处理 | cors | 2.8.5 |
| 环境变量 | dotenv | 17.2.1 |

### 2.2 架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                      前端应用 (Browser)                      │
│  ┌──────────────┐          ┌──────────────┐                │
│  │   学生端页面  │          │   管理端页面  │                │
│  │  (src/pages) │          │(src/pages/   │                │
│  │              │          │  admin)      │                │
│  └──────┬───────┘          └──────┬───────┘                │
│         │                         │                         │
│         └───────────┬─────────────┘                         │
│                     ▼                                       │
│              API 客户端 (src/api/client.ts)                 │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP/HTTPS
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                      后端服务 (Express)                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ /auth    │ │/materials│ │/settings │ │/statistics│      │
│  │ 路由     │ │ 路由     │ │ 路由     │ │ 路由     │       │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘       │
│       │            │            │            │              │
│       └────────────┼────────────┼────────────┘              │
│                    ▼                                        │
│              MySQL 数据库连接池                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    MySQL 数据库                              │
│  users | grades | subjects | versions | units | words | ... │
└─────────────────────────────────────────────────────────────┘
```

### 2.3 目录结构

```
ListeningPlayer/
├── api/                          # 后端代码
│   ├── config/                   # 配置文件
│   │   ├── db.ts                 # 数据库连接配置
│   │   ├── init.sql              # 数据库初始化脚本
│   │   └── migrate.ts            # 数据迁移脚本
│   ├── data/                     # 模拟数据
│   │   └── store.ts              # 初始数据
│   ├── routes/                   # API路由
│   │   ├── auth.ts               # 认证路由
│   │   ├── materials.ts          # 材料管理路由
│   │   ├── settings.ts           # 设置路由
│   │   ├── statistics.ts         # 统计路由
│   │   └── wrongWords.ts         # 错词路由
│   ├── types/                    # TypeScript类型定义
│   │   └── index.ts
│   ├── app.ts                    # Express应用入口
│   ├── index.ts                  # Vercel部署入口
│   └── server.ts                 # 本地开发服务器入口
├── src/                          # 前端代码
│   ├── api/                      # API客户端
│   │   └── client.ts
│   ├── components/               # 公共组件
│   │   └── Empty.tsx
│   ├── hooks/                    # 自定义hooks
│   │   └── useTheme.ts
│   ├── lib/                      # 工具函数
│   │   └── utils.ts
│   ├── pages/                    # 页面组件
│   │   ├── admin/                # 管理端页面
│   │   │   ├── AdminHome.tsx
│   │   │   ├── AdminLogin.tsx
│   │   │   ├── AdminMaterials.tsx
│   │   │   └── AdminSettings.tsx
│   │   ├── Home.tsx              # 学生端首页
│   │   ├── Login.tsx             # 学生端登录
│   │   ├── Profile.tsx           # 学生端个人设置
│   │   ├── Setup.tsx             # 学生端设置向导
│   │   ├── Unit.tsx              # 听写练习页面
│   │   └── WrongWords.tsx        # 错词本页面
│   ├── store/                    # Zustand状态管理
│   │   └── useStore.ts
│   ├── App.tsx                   # 应用根组件
│   ├── index.css                 # 全局样式
│   └── main.tsx                  # 前端入口
├── public/                       # 静态资源
├── .env                          # 环境变量
├── package.json                  # 项目依赖
├── tsconfig.json                 # TypeScript配置
├── vite.config.ts                # Vite配置
└── tailwind.config.js            # TailwindCSS配置
```

---

## 三、数据库设计

### 3.1 数据模型关系图

```
users ──────────── wrong_words ──────────── words
  │                   │                      │
  │                   │                      ├── grades
  │                   │                      ├── subjects
  │                   │                      ├── versions
  │                   │                      └── units ─── custom_directories
  │                   │
  └────────── dictation_records ────────────┘
```

### 3.2 核心数据表结构

#### 3.2.1 users (用户表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PRIMARY KEY AUTO_INCREMENT | 用户ID |
| email | VARCHAR(255) | UNIQUE NOT NULL | 邮箱 |
| password | VARCHAR(255) | NOT NULL | 加密后的密码 |
| role | ENUM('student','admin') | DEFAULT 'student' | 用户角色 |
| name | VARCHAR(100) | - | 用户名（登录用） |
| grade_id | INT | - | 关联年级ID |
| subject_version_map | TEXT | - | 学科-版本配置映射(JSON) |
| settings | TEXT | - | 用户设置(JSON) |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE | 更新时间 |

#### 3.2.2 words (单词表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PRIMARY KEY AUTO_INCREMENT | 单词ID |
| word | VARCHAR(200) | NOT NULL | 单词内容 |
| phonetic | VARCHAR(200) | - | 音标 |
| meaning | VARCHAR(500) | - | 释义 |
| grade_id | INT | NOT NULL, FK | 年级ID |
| subject_id | INT | NOT NULL, FK | 学科ID |
| version_id | INT | FK | 版本ID |
| unit_id | INT | NOT NULL, FK | 单元ID |
| directory_id | INT | FK | 自定义目录ID |
| order_num | INT | DEFAULT 0 | 排序号 |

#### 3.2.3 wrong_words (错词表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PRIMARY KEY AUTO_INCREMENT | 错词记录ID |
| user_id | INT | NOT NULL, FK | 用户ID |
| word_id | INT | NOT NULL, FK | 单词ID |
| wrong_count | INT | DEFAULT 1 | 错误次数 |
| last_wrong_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 最后错误时间 |

#### 3.2.4 dictation_records (听写记录表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PRIMARY KEY AUTO_INCREMENT | 记录ID |
| user_id | INT | NOT NULL, FK | 用户ID |
| unit_id | INT | FK | 单元ID |
| directory_id | INT | FK | 目录ID |
| mode | ENUM('order','random','reverse') | DEFAULT 'order' | 听写模式 |
| total_count | INT | DEFAULT 0 | 总词数 |
| correct_count | INT | DEFAULT 0 | 正确数 |
| wrong_count | INT | DEFAULT 0 | 错误数 |
| duration | INT | DEFAULT 0 | 用时(秒) |

---

## 四、API接口设计

### 4.1 认证模块 (/api/auth)

| 方法 | 路径 | 说明 | 参数 | 返回 |
|------|------|------|------|------|
| POST | /login | 用户登录 | `name`, `password` | 用户信息+token |
| POST | /register | 用户注册 | `email`, `password`, `name` | 注册结果 |
| POST | /logout | 用户登出 | - | 登出结果 |
| GET | /me | 获取当前用户 | Authorization header | 用户信息 |

### 4.2 材料管理模块 (/api/materials)

| 方法 | 路径 | 说明 | 参数 |
|------|------|------|------|
| GET | /grades | 获取年级列表 | - |
| POST | /grades | 创建年级 | `name`, `order_num` |
| GET | /subjects | 获取学科列表 | - |
| POST | /subjects | 创建学科 | `name`, `order_num` |
| GET | /versions | 获取版本列表 | - |
| POST | /versions | 创建版本 | `name`, `order_num` |
| GET | /units | 获取单元列表 | `subject_id`, `version_id`, `grade_id` |
| POST | /units | 创建单元 | `name`, `order_num` |
| GET | /custom-directories | 获取自定义目录 | `grade_id`, `subject_id`, `version_id` |
| POST | /custom-directories | 创建自定义目录 | `name`, `description`, `unit_id`, `order_num` |
| GET | /words | 获取单词列表 | `grade_id`, `subject_id`, `version_id`, `unit_id`, `directory_id` |
| POST | /words | 创建单词 | `word`, `phonetic`, `meaning`, `grade_id`, `subject_id`, `version_id`, `unit_id`, `directory_id`, `order_num` |
| PUT | /words/:id | 更新单词 | 单词字段 |
| DELETE | /words/:id | 删除单词 | - |
| POST | /words/batch-delete | 批量删除单词 | `ids`数组 |

### 4.3 错词管理模块 (/api/wrong-words)

| 方法 | 路径 | 说明 | 参数 |
|------|------|------|------|
| GET | / | 获取错词列表 | `user_id` |
| POST | / | 添加错词 | `word_id` |
| DELETE | /:id | 删除错词 | - |
| DELETE | /clear | 清空错词 | - |

### 4.4 设置模块 (/api/settings)

| 方法 | 路径 | 说明 | 参数 |
|------|------|------|------|
| GET | /system | 获取系统设置 | - |
| PUT | /system | 更新系统设置 | `default_read_times`, `default_interval_seconds` |
| GET | /user | 获取用户设置 | `user_id` |
| PUT | /user | 更新用户设置 | `grade_id`, `subject_id`, `version_id`, `subject_version_map` |

### 4.5 统计模块 (/api/statistics)

| 方法 | 路径 | 说明 | 参数 |
|------|------|------|------|
| GET | /overview | 获取统计概览 | - |
| GET | /user/:id | 获取用户统计 | `user_id` |

---

## 五、前端页面设计

### 5.1 学生端页面

| 页面 | 路径 | 说明 | 组件文件 |
|------|------|------|----------|
| 登录页 | /login | 用户登录/注册 | Login.tsx |
| 设置向导 | /setup | 首次登录配置 | Setup.tsx |
| 首页 | / | 学科选择、单元列表、听写入口 | Home.tsx |
| 个人设置 | /profile | 年级、学科、版本配置 | Profile.tsx |
| 听写练习 | /unit/:id | 单词听写练习界面 | Unit.tsx |
| 错词本 | /wrong-words | 错词查看与听写 | WrongWords.tsx |

### 5.2 管理端页面

| 页面 | 路径 | 说明 | 组件文件 |
|------|------|------|----------|
| 管理员登录 | /admin/login | 管理员登录 | AdminLogin.tsx |
| 管理首页 | /admin | 统计概览 | AdminHome.tsx |
| 材料管理 | /admin/materials | 单词、单元、目录管理 | AdminMaterials.tsx |
| 系统设置 | /admin/settings | 系统参数配置 | AdminSettings.tsx |

### 5.3 核心交互流程

```
学生登录 → 检查配置 → 无配置 → 进入设置向导 → 选择年级/学科/版本 → 返回首页
                  ↓
               有配置 → 显示学科选择 → 选择学科 → 显示单元列表 → 选择单元 → 显示目录 → 开始听写
                                                                                     ↓
                                                                              听写完成 → 记录结果 → 更新错词
```

---

## 六、部署方案

### 6.1 环境要求

| 项目 | 要求 |
|------|------|
| 操作系统 | Linux (CentOS 7+/Ubuntu 18.04+) |
| Node.js | 20.x LTS |
| MySQL | 8.0+ |
| Nginx | 1.18+ (可选，用于反向代理) |

### 6.2 部署步骤

#### 步骤1：安装依赖

```bash
# 安装 Node.js 20.x
curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
yum install -y nodejs

# 安装 pnpm
npm install -g pnpm

# 安装 MySQL 8.0
yum install -y mysql-community-server
systemctl start mysqld
systemctl enable mysqld
```

#### 步骤2：配置数据库

```bash
# 登录 MySQL
mysql -u root -p

# 创建数据库和用户
CREATE DATABASE listening_player DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'listening_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON listening_player.* TO 'listening_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# 导入初始化脚本
mysql -u listening_user -p listening_player < api/config/init.sql
```

#### 步骤3：部署项目

```bash
# 创建项目目录
mkdir -p /opt/app/listening-player
cd /opt/app/listening-player

# 上传项目文件到该目录
# (通过 git clone 或 scp 上传)

# 安装依赖
pnpm install

# 创建环境变量文件
cat > .env << EOF
PORT=3001
DB_HOST=localhost
DB_USER=listening_user
DB_PASSWORD=your_password
DB_NAME=listening_player
DB_PORT=3306
EOF

# 构建前端
pnpm run build
```

#### 步骤4：配置服务

**方式一：使用 systemd 管理后端服务**

```bash
cat > /etc/systemd/system/listening-player.service << EOF
[Unit]
Description=Listening Player Backend Service
After=network.target mysqld.service

[Service]
Type=simple
WorkingDirectory=/opt/app/listening-player
ExecStart=/usr/bin/node --import tsx api/server.ts
Restart=always
RestartSec=3
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl start listening-player
systemctl enable listening-player
```

**方式二：使用 PM2 管理（推荐）**

```bash
# 安装 PM2
npm install -g pm2

# 启动服务
pm2 start --name listening-player "node --import tsx api/server.ts" --cwd /opt/app/listening-player

# 保存进程配置
pm2 save

# 设置开机自启
pm2 startup
```

#### 步骤5：配置 Nginx 反向代理（可选）

```bash
cat > /etc/nginx/conf.d/listening-player.conf << EOF
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /opt/app/listening-player/dist;
        try_files \$uri \$uri/ /index.html;
    }

    # API 代理
    location /api/ {
        proxy_pass http://127.0.0.1:3001/api/;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }
}
EOF

systemctl restart nginx
```

### 6.3 启动与验证

```bash
# 启动后端服务
pm2 start listening-player

# 查看服务状态
pm2 status

# 验证后端 API
curl http://localhost:3001/api/health

# 验证前端（通过浏览器访问）
# http://your-domain.com
```

### 6.4 默认账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | 管理员 | admin123 |
| 学生 | 学生用户 | student123 |

### 6.5 安全建议

1. **数据库安全**：
   - 不要使用 root 用户连接数据库
   - 设置复杂密码
   - 限制数据库访问 IP

2. **服务安全**：
   - 使用 HTTPS（配置 SSL 证书）
   - 限制 API 访问频率
   - 定期更新依赖

3. **运维安全**：
   - 使用防火墙限制端口访问
   - 定期备份数据库
   - 监控服务运行状态

### 6.6 Vercel 部署方案（推荐）

项目已配置 Vercel Serverless 部署支持，可一键部署到 Vercel 平台。

#### 步骤1：准备数据库（中国大陆可用方案）

**方案一：TiDB Cloud Serverless（推荐，完全免费）**

TiDB Cloud 是 PingCAP 出品的云数据库服务，**完全兼容 MySQL 协议**，提供免费的 Serverless Tier，中国大陆可正常访问。

1. 访问 https://tidbcloud.com/ 注册账号
2. 创建 **Serverless Tier** 集群（选择全球区域）
3. 获取连接信息：
   - 点击集群 → **Connect** → 选择 **Standard Connection**
   - 记录 Host、Port、User、Password

4. 导入初始化脚本：
   ```bash
   mysql -u your_user -h your_host -P 4000 -p listening_player < api/config/init.sql
   ```

**方案二：阿里云 RDS MySQL（免费试用）**

1. 访问 https://www.aliyun.com/product/rds/mysql
2. 购买实例，选择免费试用或按量付费
3. 创建数据库 `listening_player`
4. 导入初始化脚本

**方案三：本地 MySQL + Cloudflare Tunnel（零成本）**

在本地运行 MySQL，通过 Cloudflare Tunnel 暴露到公网：

```bash
# 安装 Cloudflare Tunnel
curl -L --output cloudflared.exe https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe

# 登录并创建隧道
cloudflared tunnel login
cloudflared tunnel create listening-player

# 创建配置文件
echo "tunnel: listening-player" > tunnel.yml
echo "credentials-file: ~/.cloudflared/your-tunnel-id.json" >> tunnel.yml
echo "ingress:" >> tunnel.yml
echo "  - hostname: db.your-domain.com" >> tunnel.yml
echo "    service: tcp://localhost:3306" >> tunnel.yml

# 运行隧道
cloudflared tunnel run listening-player
```

#### 步骤2：配置环境变量

在 Vercel 项目设置中添加以下环境变量：

| 变量名 | 值 |
|--------|-----|
| DB_HOST | 数据库主机地址 |
| DB_USER | 数据库用户名 |
| DB_PASSWORD | 数据库密码 |
| DB_NAME | listening_player |
| DB_PORT | 3306（TiDB Cloud 为 4000） |

#### 步骤3：部署到 Vercel

```bash
# 安装 Vercel CLI
npm install -g vercel

# 登录 Vercel
vercel login

# 部署项目
vercel --prod
```

或通过 Vercel 官网手动部署：
1. 访问 https://vercel.com/
2. 点击 "New Project"
3. 选择 GitHub 仓库
4. 配置环境变量
5. 点击 "Deploy"

#### Vercel 部署说明

- 前端静态资源自动部署到 Vercel CDN
- 后端 API 通过 Serverless Function 运行
- 所有 `/api/*` 请求自动路由到 `api/index.ts`
- 支持自动 HTTPS 和全球 CDN 加速

### 6.7 国内云平台部署方案

#### 阿里云部署

1. 创建 **ECS 实例**（推荐学生机，约 9.9 元/月）
2. 安装 Node.js、MySQL、Nginx
3. 部署项目：

```bash
# 安装依赖
pnpm install

# 构建前端
pnpm run build

# 启动后端
pm2 start --name listening-player "node --import tsx api/server.ts"
```

4. 配置 Nginx 反向代理

#### 腾讯云部署

1. 创建 **云服务器 CVM**（学生机约 9.9 元/月）
2. 安装 Node.js、MySQL
3. 使用 PM2 管理进程

### 6.8 本地部署 + Cloudflare Tunnel（零成本外网访问）

适合个人使用或小规模测试：

#### 步骤1：本地运行服务

```bash
# 安装依赖
pnpm install

# 启动后端（需要本地 MySQL）
pnpm run server:dev

# 启动前端（或先构建）
pnpm run client:dev
```

#### 步骤2：配置 Cloudflare Tunnel

```bash
# 安装 Cloudflare Tunnel
cloudflared tunnel login

# 创建隧道
cloudflared tunnel create listening-player

# 创建配置文件 tunnel.yml
tunnel: listening-player
credentials-file: ~/.cloudflared/your-tunnel-id.json
ingress:
  - hostname: your-domain.com
    service: http://localhost:3001
  - service: http_status:404

# 运行隧道
cloudflared tunnel run listening-player
```

#### 步骤3：配置 DNS

在 Cloudflare 中为域名添加 CNAME 记录：
- Name: `your-domain.com`
- Target: `your-tunnel-id.cfargotunnel.com`

#### 步骤4：访问

访问 `https://your-domain.com` 即可使用应用

---

## 七、开发指南

### 7.1 本地开发

```bash
# 安装依赖
pnpm install

# 创建环境变量
cp .env.example .env

# 启动开发模式（前后端同时）
pnpm run dev

# 或分别启动
pnpm run client:dev    # 前端 http://localhost:5173
pnpm run server:dev    # 后端 http://localhost:3001
```

### 7.2 代码规范

- 使用 TypeScript 严格模式
- 遵循 ESLint 规则
- 使用 TailwindCSS 原子类
- 组件命名使用 PascalCase
- 文件命名使用 kebab-case

### 7.3 数据迁移

```bash
# 执行数据迁移（同步模拟数据到数据库）
pnpm tsx api/config/migrate.ts
```

---

## 八、故障排查

### 8.1 常见问题

| 问题 | 原因 | 解决方案 |
|------|------|----------|
| 数据库连接失败 | 数据库未启动或配置错误 | 检查 MySQL 状态和 .env 配置 |
| 端口占用 | 3001 端口被占用 | 修改 PORT 环境变量或释放端口 |
| 前端无法访问 API | CORS 配置问题 | 检查后端 cors 中间件配置 |
| 登录失败 | 用户不存在或密码错误 | 检查数据库中用户数据 |

### 8.2 日志查看

```bash
# PM2 日志
pm2 logs listening-player

# 系统日志
journalctl -u listening-player

# MySQL 日志
tail -f /var/log/mysqld.log
```

---

**文档版本**: v1.0  
**创建日期**: 2026-07-15  
**项目名称**: 听写咘 (Dictation Boo)