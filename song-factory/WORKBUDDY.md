# WorkBuddy 使用说明（整包交给同事）

把整个 `song-factory` 文件夹设为 WorkBuddy **工作目录**。

---

## 推荐：复制下面整段发给 WorkBuddy

```
你现在的工作目录就是 song-factory（歌曲工厂源码包）。请帮我把环境装好并启动，要求如下：

【目标】
启动本地后台，最后给我可打开的地址（默认 http://127.0.0.1:8790/admin/）。

【环境安装 — 没有就自动装】
1. 检查是否有 python3（或 python），版本需 ≥ 3.9
   - macOS：没有就先确保有 Homebrew；没有 Homebrew 就安装；再用 brew install python@3.11
   - Windows：没有就用 winget install -e --id Python.Python.3.11（装完若 PATH 未刷新，提示我重开终端再继续）
   - Linux：用 apt/dnf/yum 安装 python3 python3-venv python3-pip
2. 检查是否有 ffmpeg
   - macOS：brew install ffmpeg
   - Windows：winget install -e --id Gyan.FFmpeg
   - Linux：apt/dnf/yum 安装 ffmpeg
3. 需要联网；安装过程如果弹出权限确认，请申请并继续。

【项目依赖】
4. 在当前目录执行：
   - python3 -m venv .venv（若尚无 .venv）
   - 激活 venv 后：pip install -U pip && pip install -r requirements.txt
   - 也可以直接跑 ./start.sh（Mac/Linux）或 start.bat（Windows），脚本会尝试自动装 Python/ffmpeg

【启动】
5. 用 venv 里的 Python 运行：python server.py
6. 用 curl 访问 /api/health 确认 ok
7. 回复我：
   - 后台地址
   - Python / ffmpeg 是否原本就有，还是你新装的
   - 若启动失败，贴完整报错并修复（可改启动脚本，但不要改学习页业务逻辑）

【不要做】
- 不要改 template/ 与已生成歌曲的跟唱逻辑
- 不要删除 data/songs 里已有示例，除非我要求
```

---

## 或者本地一键启动

```bash
cd song-factory
chmod +x start.sh
./start.sh
```

Windows：双击 `start.bat`（会尝试用 winget 装 Python / ffmpeg）。

`start.sh` / `start.bat` 已支持：**缺 Python / ffmpeg 时尽量自动安装**。

## 她怎么用后台

1. 打开 `http://127.0.0.1:8790/admin/`
2. 填歌名，上传歌曲 + 封面
3. 英文/中文歌词各一行一句
4. 点「生成独立学习页」→ 等 Whisper（首次还要下模型，需联网）
5. 打开生成的独立页 `/songs/<id>/`

## 交付物

```
song-factory/
  data/songs/<id>/   ← 每首独立学习页
  admin/             ← 后台
  template/          ← 模板
  start.sh / start.bat
  WORKBUDDY.md       ← 本说明
```
