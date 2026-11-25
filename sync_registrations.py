#!/usr/bin/env python3
"""AI 入口 · 注册信息同步到腾讯文档 Excel 台账

用法:
    python3 sync_registrations.py [registrations.json]   # 默认 ./out/registrations.json

输入 JSON: 由 WorkBuddy 用云端数据工具从 profiles 表导出的数组，每条一个对象，
           字段 name / job / phone / wechat / ai_need / created_at / quiz_count。

流程:
    registrations.json -> CSV -> 清空腾讯文档数据区 -> 全量覆盖写入 -> 读回校验

边界（重要）:
    * 本脚本不连云端数据库；导出那一步必须由 WorkBuddy 用云端数据工具完成。
    * 腾讯文档接口走 WorkBuddy 宿主注入的票据（tencentdocs.py CLI）；
      票据不可用时明确失败并退出非零，不伪造成功。
    * 全量覆盖、幂等：重跑不会产生重复行；真实空库时只写表头，不用示例数据填空。
    * 静态网页无法直接写腾讯文档（票据只在 WorkBuddy 本机注入），
      所以本脚本由定时任务或手动触发运行，注册信息不是秒级实时出现在表格里。

退出码: 0 成功 / 非 0 失败。
"""

import csv
import glob
import io
import json
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CONFIG = HERE / "config.json"
DEFAULT_INPUT = HERE / "out" / "registrations.json"


def find_cli():
    pat = os.path.expanduser(
        "~/.workbuddy/plugins/cache/workbuddy-builtin/tencent-docs-plugin/*/skills/tencent-docs/tencentdocs.py"
    )
    found = sorted(glob.glob(pat))
    if not found:
        raise RuntimeError("找不到腾讯文档 CLI（tencentdocs.py），请确认腾讯文档连接器已启用")
    return Path(found[-1])


CLI = find_cli()
CWD = CLI.parent


def call(service, tool, args):
    r = subprocess.run(
        [sys.executable, "tencentdocs.py", "tdoc_call", service, tool,
         json.dumps(args, ensure_ascii=False)],
        cwd=CWD, capture_output=True, text=True, timeout=180,
    )
    if r.returncode != 0:
        raise RuntimeError(f"{tool} 调用失败 rc={r.returncode}: {r.stderr[:300] or r.stdout[:300]}")
    try:
        payload = json.loads(r.stdout)
    except Exception:
        raise RuntimeError(f"{tool} 返回不是 JSON: {r.stdout[:300]}")
    if payload.get("error"):
        raise RuntimeError(f"{tool}: {payload['error']}")
    result = payload.get("result", {})
    data = result.get("structuredContent")
    if data is None:
        txt = result.get("content", [{}])[0].get("text", "")
        try:
            data = json.loads(txt)
        except Exception:
            data = txt
    if isinstance(data, dict) and data.get("error"):
        raise RuntimeError(f"{tool} 返回错误: {data['error']}")
    return data


def clean(v):
    """压平换行与制表符，避免 CSV 里的字段串到下一行。"""
    return str(v if v is not None else "").replace("\r", " ").replace("\n", " ").replace("\t", " ").strip()


def to_csv(columns, rows):
    buf = io.StringIO()
    w = csv.writer(buf, lineterminator="\n")
    w.writerow(columns)
    for i, r in enumerate(rows, 1):
        w.writerow([
            i,
            clean(r.get("name")),
            clean(r.get("job")),
            clean(r.get("phone")),
            clean(r.get("wechat")),
            clean(r.get("ai_need")),
            clean(r.get("created_at"))[:19].replace("T", " "),
            clean(r.get("quiz_count", 0)),
        ])
    return buf.getvalue()


def main():
    if not CONFIG.exists():
        print("找不到 config.json（腾讯文档表格 ID），停止。")
        return 2
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    fid, sid, columns = cfg["file_id"], cfg["sheet_id"], cfg["columns"]

    src = Path(sys.argv[1]).expanduser().resolve() if len(sys.argv) > 1 else DEFAULT_INPUT
    if not src.exists():
        print(f"找不到云端导出文件: {src}，停止（不会用示例数据代替）。")
        return 2
    data = json.loads(src.read_text(encoding="utf-8"))
    if not isinstance(data, list):
        print("云端导出内容不是数组，停止（不伪造数据）。")
        return 2

    csv_text = to_csv(columns, data)
    lines = [ln for ln in csv_text.split("\n") if ln.strip()]
    print(f"台账内容: {len(lines)} 行（表头 1 行 + 注册 {len(data)} 人）")

    # 1 确认表格容量
    info = call("tencent-docs", "sheet.get_sheet_info", {"file_id": fid})
    sheets = info.get("sheets") or []
    if not sheets:
        raise RuntimeError("表格里没有工作表")
    row_count = sheets[0].get("row_count") or 200
    col_count = sheets[0].get("col_count") or 26
    if len(lines) + 5 > row_count:
        add = len(lines) + 20 - row_count
        call("tencent-docs", "sheet.insert_dimension", {
            "file_id": fid, "sheet_id": sid,
            "dimension_type": "row", "index": row_count - 1,
            "direction": "after", "count": add,
        })
        row_count += add
        print(f"已扩容 {add} 行")

    # 2 全量覆盖，先清空数据区
    call("tencent-docs", "sheet.clear_range_cells", {
        "file_id": fid, "sheet_id": sid,
        "start_row": 0, "start_col": 0,
        "end_row": row_count - 1, "end_col": col_count - 1,
    })

    # 3 写表头 + 全部注册记录
    call("sheet-mcp", "set_range_value_by_csv", {
        "file_id": fid, "sheet_id": sid,
        "start_row": 0, "start_col": 0,
        "csv_data": csv_text,
    })

    # 4 读回校验表头
    back = call("tencent-docs", "sheet.get_cell_data", {
        "file_id": fid, "sheet_id": sid,
        "start_row": 0, "end_row": 0,
        "start_col": 0, "end_col": len(columns) - 1,
        "return_csv": True,
    })
    got = (back.get("csv_data") if isinstance(back, dict) else "") or ""
    if columns[0] not in got or columns[1] not in got or columns[3] not in got:
        raise RuntimeError(f"读回校验失败，表头异常: {got[:200]}")
    print(f"读回校验通过: {got.splitlines()[0][:160]}")
    print(f"完成 -> {cfg.get('file_url') or fid}（注册 {len(data)} 人）")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:
        print("同步失败:", e)
        sys.exit(1)
