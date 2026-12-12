"""Publica apenas contagens e somas, sem IDs nem médias pré-agregadas."""
from pathlib import Path
import json
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]


def resumo():
    base = ROOT / "data/limpa"
    p = pd.read_csv(base / "fato_pedidos.csv", low_memory=False)
    p = p.loc[p.flag_entregue.eq(1)].copy()
    assert p.order_id.is_unique and p.flag_atraso.dropna().isin([0, 1]).all()
    p["ano"] = p.ano_mes.str[:4]
    p = p.merge(pd.read_csv(base / "dim_geo_uf.csv"), left_on="uf_cliente",
                right_on="uf", validate="m:1", how="left")
    p = p.merge(pd.read_csv(base / "dim_categoria.csv"), left_on="categoria_principal",
                right_on="categoria_codigo", validate="m:1", how="left")
    rows = []
    for keys, g in p.groupby(["ano", "regiao", "uf", "categoria_pt", "categoria_en"], dropna=False):
        assert all(pd.notna(v) for v in keys)
        late = g.flag_atraso.eq(1)
        a, b = g.loc[late, "nota_review"], g.loc[g.flag_atraso.eq(0), "nota_review"]
        rows.append([*keys, len(g), len(a), int(a.count()), int(a.sum()), int(b.count()), int(b.sum()), int(g.flag_atraso.isna().sum())])
    assert sum(r[5] for r in rows) == len(p)
    return rows


if __name__ == "__main__":
    rows = resumo()
    (ROOT / "docs/dados/prioridades.js").write_text(
        "window.prioridades = " + json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8")
    print(len(rows), sum(r[5] for r in rows), sum(r[6] for r in rows))
