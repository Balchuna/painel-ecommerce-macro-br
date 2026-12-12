import json
from pathlib import Path
from scripts.prioridades import resumo


def test_ranking_reconcilia_pedidos():
    rows = resumo()
    arquivo = Path(__file__).resolve().parents[1] / "docs/dados/prioridades.js"
    assert rows == json.loads(arquivo.read_text(encoding="utf8").split(" = ",1)[1].strip().rstrip(";"))
    assert [sum(r[i] for r in rows) for i in (5, 6, 11)] == [96478, 6534, 8]
    assert all(r[7] <= r[6] and r[9] <= r[5]-r[6]-r[11] for r in rows)
