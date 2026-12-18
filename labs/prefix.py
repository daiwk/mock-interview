"""合成精排练习。运行 python3 labs/prefix.py，无训练、网络或第三方依赖。"""

from dataclasses import dataclass
from math import cos, exp, sin, sqrt, tanh
from random import Random

D = 4
LAYERS = 2
HISTORY = (2, 7, 3, 5, 9)
ITEMS = (("A", (11, 4)), ("B", (1, 3, 8, 6)), ("C", (2, 8, 1)))
EPS = 1e-12


def weights():
    rng = Random(7)

    def matrix():
        return [[rng.uniform(-0.75, 0.75) for _ in range(D)] for _ in range(D)]

    return [(matrix(), matrix(), matrix()) for _ in range(LAYERS)]


PARAMS = weights()
READOUT = (0.5, -0.2, 0.6, 0.3)
EMPTY = ((),) * LAYERS  # 每层保存一个不可变的 (k, v) 序列


@dataclass
class Work:
    token_layers: int = 0
    attention_pairs: int = 0


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def project(matrix, x):
    return tuple(dot(row, x) for row in matrix)


def embed(token, position):
    # 显式位置编码，使“物理排列位置”和“分支逻辑位置”混用时可见误差。
    return tuple(sin((token + 1) * 0.71 * i) + 0.35 * cos((position + 1) * 0.63 * i)
                 for i in range(1, D + 1))


def forward(tokens, past, start, work):
    """只为新 token 算 Q/K/V。past 的每层长度代表可见历史，start 是逻辑位置。"""
    xs = [embed(t, start + i) for i, t in enumerate(tokens)]
    updated = []
    for layer, (wq, wk, wv) in enumerate(PARAMS):
        history = past[layer]
        kv = history + tuple((project(wk, x), project(wv, x)) for x in xs)
        updated.append(kv)
        hidden = []
        for j, x in enumerate(xs):
            visible = kv[:len(history) + j + 1]  # 包括自己，不能看未来
            query = project(wq, x)
            logits = [dot(query, key) / sqrt(D) for key, _ in visible]
            peak = max(logits)
            weights = [exp(s - peak) for s in logits]
            total = sum(weights)
            context = [sum(w * value[d] for w, (_, value) in zip(weights, visible)) / total
                       for d in range(D)]
            hidden.append(tuple(tanh(a + b) for a, b in zip(x, context)))
            work.token_layers += 1
            work.attention_pairs += len(visible)
        xs = hidden
    return xs, tuple(updated)


def rank(history, items, mode="shared"):
    """按长度分桶后仍须按唯一候选 ID 回填。最后三种模式故意只破坏一项约束。"""
    if mode not in {"full", "shared", "leak", "position", "restore"}:
        raise ValueError("未知模式")
    if not items or len({name for name, _ in items}) != len(items) or any(not ts for _, ts in items):
        raise ValueError("需要非空候选，且每项有唯一 ID 和非空 token 序列")
    work = Work()
    if mode == "full":
        scores = {}
        for name, tokens in items:
            xs, _ = forward(history + tokens, EMPTY, 0, work)
            scores[name] = dot(xs[-1], READOUT)
        return scores, work

    _, prefix = forward(history, EMPTY, 0, work)
    batch = sorted(items, key=lambda item: -len(item[1]))
    physical_start = len(history)
    scores = {}
    for i, (name, tokens) in enumerate(batch):
        start = physical_start if mode == "position" else len(history)
        xs, branch = forward(tokens, prefix, start, work)
        if mode == "leak":
            prefix = branch  # 错误示范，后续候选会看到前一个候选的 K/V
        target = items[i][0] if mode == "restore" else name
        scores[target] = dot(xs[-1], READOUT)
        physical_start += len(tokens)
    return scores, work


def error(a, b):
    assert a.keys() == b.keys()
    return max(abs(a[k] - b[k]) for k in a)


def check(history, items):
    full, wf = rank(history, items, "full")
    shared, ws = rank(history, items)
    assert error(full, shared) <= EPS
    p, n = len(history), len(items)
    assert wf.token_layers - ws.token_layers == LAYERS * (n - 1) * p
    assert wf.attention_pairs - ws.attention_pairs == LAYERS * (n - 1) * p * (p + 1) // 2


def main():
    print("合成数据，计数覆盖所有层。没有测量 GPU 性能。")
    print("模式           A          B          C       最大误差    token×层   注意力对")
    reference, _ = rank(HISTORY, ITEMS, "full")
    for mode in ("full", "shared", "leak", "position", "restore"):
        scores, work = rank(HISTORY, ITEMS, mode)
        diff = error(scores, reference)
        values = " ".join(f"{scores[k]:10.6f}" for k, _ in ITEMS)
        print(f"{mode:9s}{values}  {diff:10.3g}  {work.token_layers:8d}  {work.attention_pairs:8d}")
        assert (diff <= EPS) == (mode in {"full", "shared"})

    # 空前缀、单候选、不同顺序、同内容不同 ID 也应等价。
    for history in ((), HISTORY[:1], HISTORY):
        for items in (ITEMS, ITEMS[:1], ITEMS[::-1], ITEMS + (("D", ITEMS[0][1]),)):
            check(history, items)
    assert error(reference, rank(HISTORY, ITEMS[::-1])[0]) <= EPS

    # B 最长，最先处理。只改变 B，正确分支里 A 和 C 的分数必须不变。
    changed = (ITEMS[0], ("B", (4, 4, 4, 4)), ITEMS[2])
    for mode in ("shared", "leak"):
        before, _ = rank(HISTORY, ITEMS, mode)
        after, _ = rank(HISTORY, changed, mode)
        delta = max(abs(before[k] - after[k]) for k in ("A", "C"))
        print(f"只改 B，{mode} 下 A/C 最大变化 = {delta:.6g}")
        assert (delta <= EPS) == (mode == "shared")
    print("通过。正确实现匹配逐条前向，三个反例均被检出。")


if __name__ == "__main__":
    main()
