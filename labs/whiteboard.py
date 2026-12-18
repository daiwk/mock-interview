"""五道面试白板题，使用 Python 3.10 标准库和内存中的合成数据。

全部自测       python3 labs/whiteboard.py
只练七日转化   python3 labs/whiteboard.py Whiteboard.test_sql

先读题意和测试，再尝试独立写出函数。其余单题可用 test_tokens、
test_batch、test_sampling 或 test_dag。SQL 测试不会创建磁盘数据库。
"""

from collections import deque
from contextlib import closing
from math import exp, fsum, isclose, isfinite, log
import sqlite3
import unittest


def token_loss(rows, labels):
    """01｜标签已和 logits 对齐。跳过 -100，求有效 token 平均交叉熵。

    每行减去最大值，先做 log-sum-exp 再减目标分数，避免极小概率下溢。
    无有效标签返回 None，以便调用者区分“没有监督”和“损失为零”。
    T 行、每行 V 类，时间 O(TV)，除输入外空间 O(1)。
    """
    if len(rows) != len(labels):
        raise ValueError("每行分数必须有一个目标")
    loss = 0.0
    count = 0
    for scores, target in zip(rows, labels):
        if target == -100:
            continue
        if type(target) is not int or not 0 <= target < len(scores):
            raise ValueError("目标类别越界")
        if not all(isfinite(s) for s in scores):
            raise ValueError("有效行必须为有限分数")
        peak = max(scores)
        # 先做减法，避免大分数加上很小的归一化项后丢失精度。
        loss += (peak - scores[target]) + log(fsum(exp(s - peak) for s in scores))
        count += 1
    return loss / count if count else None


def batches(lengths, max_rows, token_budget):
    """02｜按输入顺序组批，限制条数和右填充后的总 token 数。

    每次保留最长可行前缀，再开下一批。把后续批次的开头移到尚有余量
    的前一批，不会使后续批次超限，因此这种贪心切法使批数最少。
    返回各批的原始长度。单条放不下时整次调用报错，给出请求下标。
    时间 O(N)，除结果外空间 O(1)。这里不计生成中继续增长的 KV。
    """
    if any(type(x) is not int or x <= 0 for x in (max_rows, token_budget)):
        raise ValueError("批大小和 token 预算必须是正整数")
    result = []
    longest = 0
    for i, size in enumerate(lengths):
        if type(size) is not int or not 0 < size <= token_budget:
            raise ValueError(f"请求 {i} 的长度无效或单条超限")
        if (not result or len(result[-1]) == max_rows
                or (len(result[-1]) + 1) * max(longest, size) > token_budget):
            result.append([])
            longest = 0
        result[-1].append(size)
        longest = max(longest, size)
    return result


SEVEN_DAYS = 7 * 24 * 60 * 60

# 时间戳单位为秒，cut 为已完整观测区间的右端点。数据字段非空。
# EXISTS 只问是否至少一次支付，重复订单不会复制用户或抬高转化率。
CVR_SQL = """
WITH first_arm AS (
    SELECT uid, arm, MIN(ts) AS t0
    FROM assigned
    WHERE ts < :cut
    GROUP BY uid, arm
    HAVING MIN(ts) + :window <= :cut
)
SELECT arm, COUNT(*) AS users,
       AVG(EXISTS (
           SELECT 1 FROM orders AS o
           WHERE o.uid = a.uid AND o.paid = 1
             AND o.ts >= a.t0 AND o.ts < a.t0 + :window
       )) AS cvr
FROM first_arm AS a
GROUP BY arm
ORDER BY arm
"""


def seven_day_cvr(db, cut):
    """03｜按首次分组统计七日内至少支付一次的比例，保留零支付用户。

    表为 assigned(uid, arm, ts)、orders(uid, oid, ts, paid)。每个
    用户只可属于一组。支付行的 ts 是实际支付时间。仅统计满七天的
    用户，观察窗口左闭右开。返回 (组名, 成熟用户数, 转化率) 列表。
    orders(uid, ts) 索引可按人和时间范围定位订单，存在即停止扫描。
    """
    conflict = db.execute("""
        SELECT uid FROM assigned WHERE ts < ?
        GROUP BY uid HAVING COUNT(DISTINCT arm) > 1 LIMIT 1
    """, (cut,)).fetchone()
    if conflict:
        raise ValueError(f"用户 {conflict[0]} 跨组，需先核查分流")
    return db.execute(CVR_SQL, {"cut": cut, "window": SEVEN_DAYS}).fetchall()


def nucleus(probs, p):
    """04｜取累计概率首次达到 p 的最短降序前缀，返回下标和重归一化权重。

    同分按原下标升序，p=1 时保留所有正概率项。输入须为已归一化分布。
    排序耗时 O(V log V)，额外空间 O(V)。该函数只构造采样分布。
    """
    if not 0 < p <= 1 or any(not 0 <= x <= 1 for x in probs):
        raise ValueError("要求 0 < p ≤ 1，且各概率均为 [0, 1] 内的有限值")
    if not isclose(fsum(probs), 1.0, rel_tol=1e-12):
        raise ValueError("概率总和应为 1")
    order = sorted((i for i, x in enumerate(probs) if x > 0),
                   key=lambda i: (-probs[i], i))
    if p < 1:
        mass = 0.0
        correction = 0.0
        for n, i in enumerate(order, 1):
            # 补偿求和，减小长概率列表的累计误差。
            term = probs[i] - correction
            updated = mass + term
            correction = (updated - mass) - term
            mass = updated
            if mass >= p:
                order = order[:n]
                break
    kept = fsum(probs[i] for i in order)
    return [(i, probs[i] / kept) for i in order]


def makespan(times, edges):
    """05｜无限并行资源，边 (u, v) 表示 v 等待 u。求全部任务最早结束时刻。

    按拓扑顺序推进，后继最早开始时刻取所有前驱完成时刻的最大值。
    发现循环依赖返回 None，空图返回 0。时间和空间均为 O(V+E)。
    """
    if any(not isfinite(t) or t < 0 for t in times):
        raise ValueError("耗时必须非负且有限")
    n = len(times)
    successors = [[] for _ in times]
    pending = [0] * n
    for src, dst in edges:
        if any(type(i) is not int or not 0 <= i < n for i in (src, dst)):
            raise ValueError("依赖边的任务编号越界")
        successors[src].append(dst)
        pending[dst] += 1
    ready = deque(i for i in range(n) if pending[i] == 0)
    earliest = [0] * n
    remaining = n
    end = 0
    while ready:
        node = ready.popleft()
        finish = earliest[node] + times[node]
        remaining -= 1
        end = max(end, finish)
        for child in successors[node]:
            earliest[child] = max(earliest[child], finish)
            pending[child] -= 1
            if pending[child] == 0:
                ready.append(child)
    return None if remaining else end


class Whiteboard(unittest.TestCase):
    def test_tokens(self):
        self.assertIsNone(token_loss([], []))
        self.assertIsNone(token_loss([[1, 2]], [-100]))
        self.assertEqual(token_loss([[1200, -1200]], [1]), 2400)
        self.assertAlmostEqual(
            token_loss([[1e20, 1e20], [2, 3], [1, 1]], [0, -100, 1]), log(2))
        for scores, target in [([], [0]), ([[]], [0]), ([[0]], [-1]),
                               ([[0]], [1]), ([[float("nan")]], [0])]:
            with self.assertRaises(ValueError):
                token_loss(scores, target)

    def test_batch(self):
        self.assertEqual(batches([], 2, 7), [])
        self.assertEqual(batches([2, 5, 1, 3], 3, 10), [[2, 5], [1, 3]])
        self.assertEqual(batches([3, 3, 3, 1], 2, 20), [[3, 3], [3, 1]])
        self.assertEqual(batches([1, 7, 2, 2], 3, 7), [[1], [7], [2, 2]])
        with self.assertRaisesRegex(ValueError, "请求 2"):
            batches([1, 3, 10], 2, 9)
        for lengths, limit, budget in [([0], 1, 1), ([], 0, 7), ([2], 2, 0)]:
            with self.assertRaises(ValueError):
                batches(lengths, limit, budget)

    def test_sql(self):
        with closing(sqlite3.connect(":memory:")) as db:
            db.executescript("""
                CREATE TABLE assigned(uid INTEGER, arm TEXT, ts INTEGER);
                CREATE TABLE orders(uid INTEGER, oid TEXT, ts INTEGER, paid INTEGER);
                CREATE INDEX by_user_time ON orders(uid, ts);
            """)
            start = 500
            cut = start + SEVEN_DAYS
            self.assertEqual(seven_day_cvr(db, cut), [])
            db.executemany("INSERT INTO assigned VALUES(?,?,?)", [
                (1, "A", start), (1, "A", start + 1), (2, "A", start),
                (3, "A", start), (4, "A", start + 1), (5, "B", start - 1)])
            db.executemany("INSERT INTO orders VALUES(?,?,?,?)", [
                (1, "a", start, 1), (1, "a", start, 1), (1, "b", cut - 1, 1),
                (3, "c", cut, 1), (4, "d", start + 5, 1),
                (5, "e", start - 2, 1), (5, "f", start, 0)])
            self.assertEqual(seven_day_cvr(db, cut), [("A", 3, 1 / 3), ("B", 1, 0)])
            # 再观察一秒，4 号用户入组。3 号支付仍在首次分组的七日窗外。
            self.assertEqual(seven_day_cvr(db, cut + 1), [("A", 4, 0.5), ("B", 1, 0)])
            db.execute("INSERT INTO assigned VALUES(1, 'B', ?)", (start + 1,))
            with self.assertRaisesRegex(ValueError, "跨组"):
                seven_day_cvr(db, cut)

    def test_sampling(self):
        self.assertEqual(nucleus([0.25, 0.5, 0.25], 0.5), [(1, 1.0)])
        chosen = nucleus([0.25, 0.5, 0.25], 0.7)
        self.assertEqual(chosen, [(1, 2 / 3), (0, 1 / 3)])
        self.assertEqual(nucleus([0, 0.5, 0.5], 1), [(1, 0.5), (2, 0.5)])
        self.assertEqual(len(nucleus([1 - 1e-18, 1e-18], 1)), 2)
        for probs, p in [([], 1), ([0.9], 1), ([1], 0), ([1], 1.2),
                         ([1.1, -0.1], 1), ([float("nan")], 1)]:
            with self.assertRaises(ValueError):
                nucleus(probs, p)

    def test_dag(self):
        self.assertEqual(makespan([], []), 0)
        self.assertEqual(makespan([3, 8, 5, 1], [(0, 2), (1, 2), (2, 3)]), 14)
        self.assertEqual(makespan([0, 4, 9], [(0, 1)]), 9)
        self.assertIsNone(makespan([0], [(0, 0)]))
        self.assertIsNone(makespan([1, 2, 9], [(0, 1), (1, 0)]))
        for times, edges in [([1], [(-1, 0)]), ([1], [(1, 0)]),
                             ([-1], []), ([float("inf")], [])]:
            with self.assertRaises(ValueError):
                makespan(times, edges)


if __name__ == "__main__":
    unittest.main(verbosity=2)
