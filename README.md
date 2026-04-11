# Rewind H5 Admin

白日梦想家 - 后台管理系统前端项目

## 技术栈

- vue: ^3.4.21
- vite: ^5.2.0
- element-plus: ^2.6.1
- pinia: ^2.1.7
- vue-router: ^4.3.0
- axios: ^1.6.8
- @element-plus/icons-vue: ^2.3.1

## 项目结构

```
rewind-h5-admin/
├── src/
│   ├── api/           # API请求
│   ├── layout/        # 布局组件
│   ├── router/        # 路由配置
│   ├── stores/        # Pinia状态管理
│   ├── styles/        # 全局样式
│   ├── utils/         # 工具函数
│   ├── views/         # 页面组件
│   ├── App.vue        # 根组件
│   └── main.js        # 入口文件
├── index.html
├── vite.config.js
└── package.json
```

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 访问地址

- 开发环境: http://localhost:3001
- 后端API代理:
  - /auth-api -> http://localhost:8080 (认证服务)
  - /api -> http://localhost:8081 (后台管理API)

## 功能特性

- [x] 登录/退出
- [x] 侧边栏导航
- [x] 顶部导航栏
- [x] 首页数据卡片
- [x] 用户管理页面（状态管理、数据导出）
- [x] 梦境管理页面（展示所有状态梦境、审核、精选、置顶、数据导出）
- [x] 评论管理页面（查看、删除、恢复、数据导出）
- [x] 内容举报管理（举报处理、操作记录）
- [x] 工单与客服（工单管理、用户反馈、知识库）
- [x] 数据导出（CSV格式导出用户、梦境、评论数据）
- [x] 存储配置管理
- [x] 文件管理（支持图片上传/预览）

---
**最后更新**: 2026-04-11
