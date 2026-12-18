"""Synthetic click logs, logistic baselines and a DPO loss check. Standard library only."""

import argparse
import json
import math
import random
from dataclasses import asdict, dataclass
from statistics import mean, stdev


def sigmoid(z):
    t = math.exp(-abs(z))
    return 1 / (1 + t) if z >= 0 else t / (1 + t)


def softplus(z):
    return max(z, 0) + math.log1p(math.exp(-abs(z)))


def dpo_loss(win, lose, ref_win, ref_lose, beta):
    """Inputs are conditional log probabilities summed over the answer tokens."""
    return softplus(-beta * ((win - ref_win) - (lose - ref_lose)))


@dataclass(frozen=True)
class Item:
    match: float
    hot: int
    position: int
    seen: bool
    click: int


def oracle(match, hot):
    # Known only to the simulator and evaluator. Never passed into fit().
    return sigmoid(-0.8 + 1.4 * match + 0.2 * hot)


def requests(rng, size, swap):
    # Keep item identity fixed while independently randomizing display order.
    for _ in range(size):
        first = -1 if rng.random() < swap else 1
        pair = []
        for hot in (1, -1):
            match = rng.uniform(-1, 1)
            position = 1 if hot == first else 2
            seen = rng.random() < (0.95 if position == 1 else 0.20)
            relevant = rng.random() < oracle(match, hot)
            pair.append(Item(match, hot, position, seen, int(seen and relevant)))
        yield tuple(pair)


def pointwise(logs, keep, rng):
    return [
        (1, item.match, item.hot, item.click)
        for pair in logs for item in pair
        if item.seen and (item.click or rng.random() < keep)
    ]


def pairwise(logs, require_seen):
    return [
        (0, a.match - b.match, a.hot - b.hot, a.click)
        for a, b in logs
        if a.click != b.click and (not require_seen or (a.seen and b.seen))
    ]


def example_pair(logs):
    """Show one ambiguous comparison where the unclicked item was unseen."""
    for a, b in logs:
        if (a.click and not b.seen) or (b.click and not a.seen):
            return [asdict(a), asdict(b)]
    return None


def fit(rows, steps=80):
    """Full-batch gradient descent on mean binary cross entropy."""
    if not rows or len({row[3] for row in rows}) < 2:
        raise ValueError("样本不足或只有一种标签，请增加 --train 或 --keep")
    b = m = h = 0.0
    for _ in range(steps):
        db = dm = dh = 0.0
        for bias, match, hot, label in rows:
            residual = sigmoid(b * bias + m * match + h * hot) - label
            db += residual * bias
            dm += residual * match
            dh += residual * hot
        rate = 1.2 / len(rows)
        b, m, h = b - rate * db, m - rate * dm, h - rate * dh
    return b, m, h


def evaluate(weights, test, calibrated):
    """The test target is fully examined relevance, independent of display order."""
    b, m, h = weights
    hits, regret, losses = [], [], []
    for pair in test:
        logits = [b + m * item.match + h * item.hot for item in pair]
        probs = [oracle(item.match, item.hot) for item in pair]
        best = max(probs)
        pick = int(logits[1] > logits[0])
        hits.append(int(probs[pick] == best))
        regret.append(best - probs[pick])
        if calibrated:
            losses.extend(softplus(z) - p * z for z, p in zip(logits, probs))
    result = dict(weights=weights, top1=mean(hits), regret=mean(regret))
    if calibrated:
        result["logloss"] = mean(losses)
    return result, hits


def experiment(seed, train_size, test_size, swap, keep):
    logs = list(requests(random.Random(seed), train_size, swap))
    test = list(requests(random.Random(seed + 1), test_size, 0.5))
    full = pointwise(logs, 1, random.Random(seed + 2))
    sampled = pointwise(logs, keep, random.Random(seed + 2))
    naive = pairwise(logs, False)
    seen = pairwise(logs, True)
    matched = random.Random(seed + 3).sample(naive, len(seen))
    b, m, h = fit(sampled)
    systems = [
        ("point_all_seen", fit(full), True),
        ("point_sampled", (b, m, h), True),
        ("point_corrected", (b + math.log(keep), m, h), True),
        ("pair_naive", fit(naive), False),
        ("pair_matched_size", fit(matched), False),
        ("pair_both_seen", fit(seen), False),
    ]
    metrics, hits = {}, {}
    for key, weights, calibrated in systems:
        metrics[key], hits[key] = evaluate(weights, test, calibrated)
    delta = [a - b for a, b in zip(hits["pair_both_seen"], hits["pair_naive"])]
    se = stdev(delta) / math.sqrt(test_size)
    return {
        "seed": seed, "train": train_size, "test": test_size, "swap": swap, "keep": keep,
        "counts": dict(seen_rows=len(full), sampled_rows=len(sampled),
                       naive_pairs=len(naive), seen_pairs=len(seen)),
        "example": example_pair(logs),
        "metrics": metrics,
        "pair_top1_delta": mean(delta),
        "paired_95ci": [mean(delta) - 1.96 * se, mean(delta) + 1.96 * se],
        "dpo_example": dpo_loss(-8, -10, -9, -9, 0.5),
    }


def self_test():
    def check(condition, message):
        if not condition:
            raise AssertionError(message)

    a = Item(0.5, 1, 1, True, 1)
    b = Item(0.3, -1, 2, False, 0)
    c = Item(0.3, -1, 2, True, 0)
    logs = [(a, b), (a, c), (a, a), (c, c)]
    check(len(pairwise(logs, False)) == 2, "naive pair count")
    check(len(pairwise(logs, True)) == 1, "both seen pair count")
    check(len(pointwise(logs, 1, random.Random(0))) == 7, "unseen item excluded")
    check(math.isclose(sigmoid(math.log(0.1)), 1 / 11), "logit correction sign")
    check(math.isclose(dpo_loss(-2, -3, -2, -3, 0.5), math.log(2)), "DPO tie")
    loss = dpo_loss(-8, -10, -9, -9, 0.5)
    check(math.isclose(loss, 0.31326168751822286), "DPO margin")
    check(math.isclose(dpo_loss(-10, -8, -9, -9, 0.5) - loss, 1), "swap label")
    check(math.isclose(dpo_loss(-9, -11, -9, -9, 0.5), loss), "shared shift")
    check(math.isfinite(dpo_loss(-10000, -1, -2, -2, 1)), "stable softplus")
    # In a two-action softmax with a uniform reference, DPO at beta=1 reduces to pairwise BCE.
    z = 1.7
    check(math.isclose(dpo_loss(-softplus(-z), -softplus(z), -math.log(2),
                                -math.log(2), 1), softplus(-z)), "binary reduction")
    print("PASS · 10 checks")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--train", type=int, default=10000)
    parser.add_argument("--test", type=int, default=3000)
    parser.add_argument("--swap", type=float, default=0.1, help="probability cold item ranks first")
    parser.add_argument("--keep", type=float, default=0.1, help="negative retention probability")
    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    if not (0 < args.keep <= 1 and 0 <= args.swap <= 1 and args.train > 0 and args.test >= 2):
        parser.error("require 0 < keep ≤ 1, 0 ≤ swap ≤ 1, train > 0, test ≥ 2")
    try:
        result = experiment(args.seed, args.train, args.test, args.swap, args.keep)
    except ValueError as exc:
        parser.error(str(exc))
    if args.json:
        print(json.dumps(result, indent=2))
        return
    print("Synthetic only", {k: result[k] for k in ("seed", "train", "test", "swap", "keep")})
    print("Training counts", result["counts"])
    print(f"{'model':<20} {'bias':>7} {'match':>7} {'hot':>7} {'top1':>8} {'regret':>8} {'logloss':>8}")
    for key, row in result["metrics"].items():
        b, m, h = row["weights"]
        ce = format(row["logloss"], ".4f") if "logloss" in row else "—"
        print(f"{key:<20} {b:7.3f} {m:7.3f} {h:7.3f} {row['top1']:8.2%} {row['regret']:8.6f} {ce:>8}")
    lo, hi = result["paired_95ci"]
    print(f"Pair Δ top1 {result['pair_top1_delta']:.2%}    95% CI [{lo:.2%}, {hi:.2%}]")
    print(f"DPO loss {result['dpo_example']:.6f}")


if __name__ == "__main__":
    main()
