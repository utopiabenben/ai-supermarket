# 歌曲工厂 Song Factory

后台新建：填歌词、上传歌曲与图片 → **自动 Whisper 对齐** → 生成与「快乐的一家」同款的**独立学习页**（跟唱字幕、点词朗读、配音导出）。

适合一次做几十首歌：模板相同，只换歌名 / 歌词 / 音频 / 封面。

## 与大项目集成（ai-smart-english）

仓库根目录：

```bash
./dev-all.sh
```

- 家长端：http://127.0.0.1:5173/parent/song-factory  
- 孩子端：http://127.0.0.1:5173/child/songs  
- Vite 把 `/sf/*` 代理到本服务 `:8790`

## 单独启动工厂

```bash
cd song-factory
chmod +x start.sh
./start.sh
```

`start.sh` / `start.bat` 会在缺少 **Python 3.9+** 或 **ffmpeg** 时尽量自动安装（Mac: Homebrew；Windows: winget；Linux: apt/dnf/yum）。

浏览器打开：http://127.0.0.1:8790/admin/

交给 WorkBuddy 时：把 [WORKBUDDY.md](WORKBUDDY.md) 里的**整段提示词**复制发给它即可。

## 后台字段

| 字段 | 说明 |
|------|------|
| 英文歌名 / 中文歌名 | 页面标题 |
| 歌曲音频 | m4a / mp3 / wav 等 |
| 封面图片 | 学习页大图 |
| 英文歌词 | **一行一句** |
| 中文歌词 | 一行一句，与英文行对齐 |

## 生成结果

每首歌一个目录：

```
data/songs/<id>/
  index.html
  app.js
  styles.css
  content.json      ← 歌词 + 时间轴
  assets/song.m4a
  assets/backing.m4a
  assets/cover.*
```

打开方式：后台链接，或 `http://127.0.0.1:8790/songs/<id>/`。

## 批量导入 songs-01-30

```bash
python3 scripts/import_songs_01_30.py /path/to/songs-01-30
```

会写入 `data/songs/<id>/`（index.html + mp3/cover + content.json），并生成 `catalog-01-30.json`。  
跳过 OPEN-ME / 学习页内嵌包与 m4a，控制仓库体积。

## 说明

- 跟唱时间轴由 `faster-whisper`（`base.en`）词级对齐生成；导入包自带歌词时间轴。
- 伴奏默认用 ffmpeg 简易消中置人声；效果一般，但可批量、免大模型。需要更高消音质量可后续再接 Demucs。
- 列表 API：`GET /api/songs`、`GET /api/catalog`。
