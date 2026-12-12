# 拾句 · English Studio

适合中文使用者的个人英语学习网站。「学习设置」可以选择 A1、A2 或 B1 水平，切换日常、旅行或职场主题，并设置每日练习时长。每天从所选主题轮换三道题，分别练习词汇、听力和句子表达。

## 本地开发

需要 Node.js 20.19+ 或 22.12+。

```sh
npm ci
npm run dev
```

开发服务器使用端口 3000。运行 `npm run build` 生成可部署的静态文件，输出目录为 `dist/`。

设置、词本和学习记录保存在当前浏览器的本地存储。练习和音频随应用提供，无需账号、后端或 API 密钥。

## 更新练习内容

在 `src/curriculum.js` 编辑例句、释义和译文。在装有支持 Flite 和 MP3 编码的 FFmpeg 的机器上，运行 `node scripts/render-audio.mjs` 更新配套的合成朗读音频。开发和构建会直接使用仓库里的音频文件。

## 一周试学

首页按七个沟通场景组织，每天包含音标与拼读、词汇、语法、两轮接话、托业听读。学习设置的分钟数仅是建议分配。点击完成后，计入该次任务的前台停留时长。旧版五天计划和答卷保留在学习计划下方。

试学状态写入本机 shiju-study-v1 下的 trial 字段。更新内容时保持已有天数、任务和选项次序，以免历史答案错位。语音自评不用于计算书面正确率。录音使用 MediaRecorder，在 HTTPS 或 localhost 下可选授权，仅本页临时回听。周报导出包括自评和调整建议，不含录音或完整答卷。

编辑 src/weekData.js、src/sounds.js、src/toeic.js 后，运行 node scripts/render-week.mjs 重新生成美式合成音频，并核对 src/weekLexicon.json 中的新词。运行 node --test 检查课程数据、音频覆盖和进度统计。
