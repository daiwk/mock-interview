"""面试白板练习 · 10 道纯 Python 题。

运行全部自测    python3 lab.py
单练第 2 题     python3 lab.py Lab.test_02_attention

先读函数签名和题意，遮住答案，自己写完再跑测试。复杂度中的额外空间
不含返回值。神经网络题采用单样本、普通浮点数，作为核对优化实现的参考。
"""

from heapq import heappush, heapreplace
from math import cos, exp, fsum, isfinite, log, log1p, sin, sqrt
import random
import unittest


def softmax(logits):
    """01｜给一行分数求稳定 softmax，允许用 -inf 表示被屏蔽的位置。

    减去最大分数后再取指数，有限行的分母至少为 1。本练习约定全屏蔽行
    输出全零，不能拿它做有效样本的概率分布。时间 O(n)，额外空间 O(n)。
    """
    if not logits or any(not isfinite(x) and x != -float("inf") for x in logits):
        raise ValueError("需要一行非空的有限分数或 -inf")
    maximum = max(logits)
    if maximum == -float("inf"):
        return [0.0] * len(logits)
    weights = [exp(x - maximum) for x in logits]
    total = fsum(weights)
    return [x / total for x in weights]


def causal_mha(q, k, v, heads):
    """02｜对已完成线性投影的 Q、K、V 做多头因果自注意力并拼接各头。

    三个输入均为 [T, D]，D 可整除 H。本题不含偏置、填充、缓存或输出投影。
    直接在每行遍历可见前缀，实现 j ≤ i 的因果约束。每头独立归一化，
    只保留当行权重。时间 O(T²D)，额外空间 O(T)。
    """
    if not q or len(q) != len(k) or len(q) != len(v):
        raise ValueError("Q、K、V 需要具有相同的非零序列长度")
    width = len(q[0])
    if heads <= 0 or not width or width % heads:
        raise ValueError("正整数头数必须整除非零宽度")
    if any(len(row) != width for matrix in (q, k, v) for row in matrix):
        raise ValueError("所有向量宽度必须相同")
    d = width // heads
    scale = 1.0 / sqrt(d)
    result = []
    for i, query in enumerate(q):
        visible = range(i + 1)
        row = []
        for start in range(0, width, d):
            channels = range(start, start + d)
            scores = [
                fsum(query[c] * k[j][c] for c in channels) * scale
                for j in visible
            ]
            p = softmax(scores)
            row.extend(fsum(p[j] * v[j][c] for j in visible) for c in channels)
        result.append(row)
    return result


def rope(vector, position, base=10000.0):
    """03｜将单个头的相邻通道两两配对，按位置旋转，验证相对位置恒等式。

    第 i 对转角为 position / base^(2i/d)。有些模型按前后半段配对，
    与其对比时需先对齐通道顺序。时间 O(d)，额外空间 O(1)。
    """
    d = len(vector)
    if d == 0 or d % 2 or base <= 0:
        raise ValueError("旋转维度必须为正偶数，频率基数必须为正")
    out = []
    for c in range(0, d, 2):
        angle = position / base ** (c / d)
        a, b = cos(angle), sin(angle)
        x, y = vector[c], vector[c + 1]
        out.extend((a * x - b * y, b * x + a * y))
    return out


def auc(labels, scores):
    """04｜二分类 AUC，同分记半胜，单类时显式报错。

    分数升序排列。当前同分组的正例胜过所有更低分负例，同组负例只计
    0.5。单类分桶应单独报告，避免用 0.5 伪造观测。时间 O(n log n)，空间 O(n)。
    """
    if len(labels) != len(scores) or any(y not in (0, 1) for y in labels):
        raise ValueError("标签和分数须对齐，标签只能是 0 或 1")
    if not all(isfinite(x) for x in scores):
        raise ValueError("分数必须为有限值")
    positives = sum(labels)
    negatives = len(labels) - positives
    if not positives or not negatives:
        raise ValueError("缺少正样本或负样本，AUC 无定义")
    pairs = sorted(zip(scores, labels))
    lower_neg = twice_wins = i = 0
    while i < len(pairs):
        j, pos = i, 0
        while j < len(pairs) and pairs[j][0] == pairs[i][0]:
            pos += pairs[j][1]
            j += 1
        neg = j - i - pos
        twice_wins += pos * (2 * lower_neg + neg)
        lower_neg += neg
        i = j
    return twice_wins / (2 * positives * negatives)


class _Node:
    def __init__(self, key=None, value=None):
        self.key, self.value = key, value
        self.prev = self.next = self


class LRU:
    """05｜手写定容 LRU。读命中或覆盖写入都会更新最近访问顺序。

    字典按键查节点，循环双向链表以哨兵分隔最新与最旧节点。get 缺省
    返回 -1，可另传 default。get/put 均摊 O(1)，总空间 O(capacity)。
    """

    def __init__(self, capacity):
        if capacity < 0:
            raise ValueError("容量不能为负")
        self.capacity = capacity
        self.root = _Node()
        self.nodes = {}

    @staticmethod
    def _unlink(node):
        node.prev.next = node.next
        node.next.prev = node.prev

    def _touch(self, node):
        self._unlink(node)
        node.prev, node.next = self.root, self.root.next
        node.next.prev = self.root.next = node

    def get(self, key, default=-1):
        node = self.nodes.get(key)
        if node is None:
            return default
        self._touch(node)
        return node.value

    def put(self, key, value):
        if key not in self.nodes:
            self.nodes[key] = _Node(key)
        node = self.nodes[key]
        node.value = value
        self._touch(node)
        if len(self.nodes) > self.capacity:
            victim = self.root.prev
            self._unlink(victim)
            del self.nodes[victim.key]


def top_k(values, k):
    """06｜单遍读取分数流，降序返回最大的 k 个值，允许重复，数量不足就全返。

    小根堆保留已读前缀的最大 k 项，堆顶是入选门槛。结束时只排序堆内
    结果。k≥1 时，时间 O(n log(k+1))，空间 O(min(n,k))。
    """
    if k < 0:
        raise ValueError("k 不能为负")
    if k == 0:
        return []
    heap = []
    for x in values:
        if len(heap) < k:
            heappush(heap, x)
        elif x > heap[0]:
            heapreplace(heap, x)
    return sorted(heap, reverse=True)


def longest_unique(text):
    """07｜求最长无重复子串的长度，按 Unicode 码点计数。

    左边界只能前进，遇到重复字符时跳到上次位置之后。时间 O(n)，
    空间 O(u)，u 为不同字符数。
    """
    left = best = 0
    last = {}
    for right, char in enumerate(text):
        left = max(left, last.get(char, -1) + 1)
        best = max(best, right - left + 1)
        last[char] = right
    return best


def edit_distance(a, b):
    """08｜插入、删除、替换各花费 1，求字符串最短编辑距离。

    dp[i,j] 表示前 i、j 个字符的距离，从上、左、左上角转移。滚动数组
    只保留当前行和上一行。时间 O(mn+m+n)，空间 O(min(m,n)+1)。
    """
    if len(a) < len(b):
        a, b = b, a
    previous = list(range(len(b) + 1))
    for i, x in enumerate(a, start=1):
        current = [i]
        for j, y in enumerate(b, start=1):
            current.append(min(previous[j] + 1, current[j - 1] + 1,
                               previous[j - 1] + (x != y)))
        previous = current
    return previous[-1]


def dpo_loss(pi_chosen, pi_rejected, ref_chosen, ref_rejected, beta=0.1):
    """09｜给定四个回答序列的对数概率和，求单对标准 DPO 损失。

    每项只累加有效回答 token 的条件 log p，提示词作为条件。先算相对
    参考模型的偏好间隔 z，再用 softplus(-z) 稳定实现 -log σ(z)。
    已有四个标量时，时间和空间均为 O(1)。
    原论文 https://arxiv.org/abs/2305.18290
    """
    if beta <= 0:
        raise ValueError("beta 必须为正")
    margin = (pi_chosen - ref_chosen) - (pi_rejected - ref_rejected)
    z = beta * margin
    return max(0.0, -z) + log1p(exp(-abs(z)))


def group_advantages(rewards, eps=1e-8):
    """10｜对同一提示的多条回答按组标准化结果奖励，得到每条回答的优势。

    这里约定总体标准差和分母 std+eps。同奖励组返回全零。只实现组内
    优势，完整 GRPO 还涉及策略概率比、裁剪、掩码等。时间 O(G)，额外空间 O(1)。
    参考 https://arxiv.org/abs/2402.03300
    """
    if not rewards or eps <= 0 or not all(isfinite(x) for x in rewards):
        raise ValueError("需要非空的有限奖励和正 eps")
    if min(rewards) == max(rewards):
        return [0.0] * len(rewards)
    mean = fsum(rewards) / len(rewards)
    std = sqrt(fsum((x - mean) ** 2 for x in rewards) / len(rewards))
    return [(x - mean) / (std + eps) for x in rewards]


class Lab(unittest.TestCase):
    def test_01_softmax(self):
        self.assertEqual(softmax([10000, 10000, -float("inf")]), [0.5, 0.5, 0.0])
        self.assertEqual(softmax([-float("inf")] * 2), [0.0, 0.0])
        self.assertAlmostEqual(sum(softmax([-10000, -9999])), 1.0)
        with self.assertRaises(ValueError):
            softmax([float("nan")])

    def test_02_attention(self):
        # 两头分别产生 [0, ln 3] 和 [0, 0]，第二个位置应按 1:3 和 1:1 加权。
        q = [[0, 0, 0, 0], [sqrt(2), 0, 0, 0]]
        k = [[0, 0, 0, 0], [log(3), 0, 99, 99]]
        v = [[2, 4, 0, 2], [6, 8, 10, 12]]
        out = causal_mha(q, k, v, 2)
        self.assertEqual(out[0], v[0])
        self.assertEqual(len(out[1]), 4)
        for x, y in zip(out[1], [5, 7, 5, 7]):
            self.assertAlmostEqual(x, y)
        with self.assertRaises(ValueError):
            causal_mha(q, k, v, 3)

    def test_03_rope(self):
        def dot(x, y):
            return fsum(i * j for i, j in zip(x, y))

        q, k = [1, 2, 3, 4], [2, 0, -1, 3]
        self.assertAlmostEqual(dot(rope(q, 5), rope(k, 2)), dot(q, rope(k, -3)))
        self.assertAlmostEqual(dot(rope(q, 9), rope(q, 9)), dot(q, q))
        self.assertAlmostEqual(rope([1, 0, 1, 0], 1)[3], sin(0.01))
        with self.assertRaises(ValueError):
            rope([1, 2, 3], 0)

    def test_04_auc(self):
        self.assertEqual(auc([0, 1], [7, 7]), 0.5)
        self.assertEqual(auc([1, 0], [7, 8]), 0.0)
        with self.assertRaises(ValueError):
            auc([1, 1], [7, 8])
        rng = random.Random(2026)
        for _ in range(40):
            pos = [rng.randrange(4) for _ in range(7)]
            neg = [rng.randrange(4) for _ in range(9)]
            wins = sum((p > n) + 0.5 * (p == n) for p in pos for n in neg)
            self.assertEqual(auc([1] * 7 + [0] * 9, pos + neg), wins / 63)

    def test_05_lru(self):
        cache = LRU(2)
        cache.put("x", 1)
        cache.put("y", 2)
        self.assertEqual(cache.get("x"), 1)
        cache.put("z", 3)
        self.assertEqual(cache.get("y"), -1)
        cache.put("x", 4)
        cache.put("p", 5)
        self.assertEqual(cache.get("x"), 4)
        self.assertEqual(cache.get("z"), -1)
        empty = LRU(0)
        empty.put("a", 1)
        self.assertIsNone(empty.get("a", None))

    def test_06_top_k(self):
        values = [-1, 2, 0, 0, 1, 2]
        for k in range(9):
            self.assertEqual(top_k(iter(values), k), sorted(values, reverse=True)[:k])

    def test_07_longest_unique(self):
        self.assertEqual(longest_unique("abba"), 2)
        self.assertEqual(longest_unique("模型大模型"), 3)
        self.assertEqual(longest_unique(""), 0)

    def test_08_edit_distance(self):
        self.assertEqual(edit_distance("kitten", "sitting"), 3)
        self.assertEqual(edit_distance("", "abc"), 3)
        self.assertEqual(edit_distance("甲乙", "甲乙"), 0)

    def test_09_dpo(self):
        self.assertAlmostEqual(dpo_loss(-1, -3, -1, -3), log(2))
        self.assertLess(dpo_loss(-1, -5, -1, -3), log(2))
        self.assertAlmostEqual(dpo_loss(-10001, -1, -2, -2), 1000)
        self.assertAlmostEqual(dpo_loss(-1, -10001, -2, -2), 0)

    def test_10_group_advantages(self):
        self.assertEqual(group_advantages([0.1] * 3), [0.0] * 3)
        self.assertEqual(group_advantages([2]), [0.0])
        a, b = group_advantages([0, 1])
        self.assertAlmostEqual(a, -1)
        self.assertAlmostEqual(a + b, 0)
        with self.assertRaises(ValueError):
            group_advantages([])


if __name__ == "__main__":
    unittest.main(verbosity=2)
