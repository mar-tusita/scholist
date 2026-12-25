"""static/export.js のテスト（tests/js/）を pytest から実行する。

JavaScript のテストは Node 標準の node:test で書いてある。
node コマンドがない環境では skip する（GitHub Actions の ubuntu-latest には node が入っている）。
"""

import shutil
import subprocess
from pathlib import Path

import pytest

JS_TEST_DIR = Path(__file__).parent / "js"


@pytest.mark.skipif(shutil.which("node") is None, reason="node コマンドがない")
def test_export_js():
    test_files = sorted(str(p) for p in JS_TEST_DIR.glob("*.test.js"))
    assert test_files, "tests/js/ にテストファイルがない"

    result = subprocess.run(
        ["node", "--test", *test_files],
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    # 失敗したときに node の出力を見られるようにする
    assert result.returncode == 0, result.stdout + result.stderr
