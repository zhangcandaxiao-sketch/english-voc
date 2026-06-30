# English Voc — 英语词汇量测试 + 日常背单词

React Native + Expo。手机跑，单机本地存储，无云端、无账号、无服务费。

## 词库

CET-4 / CET-6 / 考研 / 雅思 / 托福（16371 词）

## 安装使用

### 方式 1：下载 APK（推荐日常用）

1. 去 [GitHub Actions](../../actions) 下载最新 workflow 的 `english-voc-release` artifact
2. 解压得到 `app-release.apk`
3. 手机开「未知来源安装」后点开 APK 安装
4. iOS 没 Apple Developer 账号出不了 IPA

### 方式 2：Expo Go 扫码（开发调试）

```bash
npm install --legacy-peer-deps
npx expo start
```

手机装 Expo Go 扫码。

## 开发

```bash
npm install --legacy-peer-deps
npm test                    # 跑 jest
npx expo start --web        # 浏览器测试
npx expo prebuild --platform android --clean  # 重新生成 android 工程
```

## 重新生成词表

```bash
npm run build:words
```

从 kajweb/dict 拉数据生成 src/data/words.json（不入仓，build 时脚本重生成）。

## 架构

参考 `docs/superpowers/plans/2026-06-29-english-voc-testing-mvp.md`。

- 算法：SM-2 间隔重复（supermemo 包）+ 经典频率抽样法词汇量估算
- 存储：AsyncStorage，按 wordId 分 key（避开 iOS 6MB 单 key 限制）
- 备份：JSON 导出/导入，原子的（先 staging namespace 再切换）

## 已知限制

- kajweb/dict 词库许可证未明示 → 个人使用和私下分享没问题，上 App Store 前需切换到 CC BY-SA 词库或申请授权