import json
from datetime import datetime

import akshare as ak
import pandas as pd


def clean_number(value, default=0):
    if pd.isna(value):
        return default
    try:
        return round(float(value), 2)
    except Exception:
        return default


def market_for_code(code):
    if str(code).startswith(("6", "9")):
        return "sh"
    if str(code).startswith(("8", "4")):
        return "bj"
    return "sz"


def build_indices():
    # AkShare 的 A 股指数实时接口偶尔会受源站影响，这里失败就留给前端样例兜底。
    return [
        {"name": "上证指数", "code": "000001", "price": 0, "change": 0, "amount": "--"},
        {"name": "深证成指", "code": "399001", "price": 0, "change": 0, "amount": "--"},
        {"name": "创业板指", "code": "399006", "price": 0, "change": 0, "amount": "--"},
    ]


def build_sectors():
    concept = ak.stock_board_concept_name_em()
    fund = ak.stock_sector_fund_flow_rank(indicator="今日", sector_type="概念资金流")

    fund_map = {}
    for _, row in fund.iterrows():
        name = str(row.get("名称", ""))
        fund_map[name] = clean_number(row.get("主力净流入-净额", 0)) / 100000000

    sectors = []
    for _, row in concept.head(20).iterrows():
        name = str(row.get("板块名称", ""))
        change = clean_number(row.get("涨跌幅", 0))
        up_count = clean_number(row.get("上涨家数", 0))
        down_count = clean_number(row.get("下跌家数", 0))
        flow = round(fund_map.get(name, 0), 2)
        hot = min(98, max(40, round(60 + change * 5 + flow * 0.4 + (up_count - down_count) * 0.2)))
        sectors.append(
            {
                "name": name,
                "hot": hot,
                "change": change,
                "flow": flow,
                "leader": str(row.get("领涨股票", "")),
                "days": "今日",
            }
        )
    return sectors


def build_stocks(sectors):
    spot = ak.stock_zh_a_spot_em()
    spot = spot[~spot["名称"].astype(str).str.contains("ST", na=False)]
    spot = spot[pd.to_numeric(spot["最新价"], errors="coerce") > 3]
    spot = spot[pd.to_numeric(spot["成交额"], errors="coerce") > 200000000]

    leaders = []
    hot_sector_names = [item["name"] for item in sectors[:10]]
    leader_names = {item["leader"]: item["name"] for item in sectors[:10] if item.get("leader")}

    ranked = spot.sort_values(["涨跌幅", "量比", "成交额"], ascending=[False, False, False]).head(80)
    for _, row in ranked.iterrows():
        code = str(row.get("代码", ""))
        name = str(row.get("名称", ""))
        sector = leader_names.get(name, hot_sector_names[0] if hot_sector_names else "热点")
        change = clean_number(row.get("涨跌幅", 0))
        volume_ratio = clean_number(row.get("量比", 1), 1)
        amount = clean_number(row.get("成交额", 0)) / 100000000
        pe = clean_number(row.get("市盈率-动态", 0))
        pb = clean_number(row.get("市净率", 0))

        fundamental = 70
        if 0 < pe < 60:
            fundamental += 6
        if 0 < pb < 8:
            fundamental += 4
        fundamental = min(90, fundamental)

        risk = 72
        if change > 9.5:
            risk -= 8
        if pe > 100 or pe < 0:
            risk -= 8

        score = min(96, max(45, round(55 + change * 2 + volume_ratio * 4 + amount * 0.2)))
        stock = {
            "name": name,
            "code": code,
            "sector": sector,
            "price": clean_number(row.get("最新价", 0)),
            "change": change,
            "flow": round(amount * 0.08, 2),
            "score": score,
            "type": "core" if name in leader_names else "trend",
            "stage": "启动期" if change > 3 and volume_ratio >= 1.4 else "观察期",
            "fundamental": fundamental,
            "volumeRatio": volume_ratio,
            "risk": risk,
        }
        leaders.append(stock)

    leaders = sorted(leaders, key=lambda item: item["score"], reverse=True)[:30]
    return leaders


def build_global_markets():
    # 免费方案先预留外围字段；后续可以接 Yahoo/券商/付费数据源。
    return [
        {"name": "纳斯达克", "change": 0, "score": 70, "effect": "等待外围数据源"},
        {"name": "费城半导体", "change": 0, "score": 70, "effect": "等待外围数据源"},
        {"name": "美元/美债压力", "change": 0, "score": 65, "effect": "等待外围数据源"},
    ]


def main():
    sectors = build_sectors()
    leaders = build_stocks(sectors)
    picks = leaders[:10]
    data = {
        "updatedAt": datetime.now().isoformat(timespec="seconds"),
        "indices": build_indices(),
        "sectors": sectors[:20],
        "leaders": leaders,
        "watchlist": leaders[:8],
        "picks": picks,
        "globalMarkets": build_global_markets(),
    }
    with open("market.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
