# mock-interview · 大模型模拟面试

在「学习计划」顶部点击日期旁的「修改」，输入目标日期并保存。页面从保存当天起排到目标日，分为 11 个阶段，刷新后保留起点。下方路线图以 2027 年 2 月 28 日为例。

用浏览器打开本地 [index.html](index.html)。先在「学习计划」做本周精选题，答题时卡在哪一步，就去「面试专题」补哪一章。临近面试时，从「岗位练习」选择对应岗位，做一轮五题模拟。

参见 [11 周总表、能力矩阵与面经出处](docs/roadmap.md)。

## Learning 新题

在本地打开 [本期新题](index.html#updates)，可以只练尚未掌握的题。按岗位准备时，从「社招专项」选一个方向，每组三题。先盲答，再对照解析中的原文链接查漏补缺。

[2026 年 12 月 18 日](index.html#updates/2026-12-18) 新增 28 道模拟题，覆盖 15 个新增专题及相关论文、岗位场景。按推荐系统背景，建议先练下面三道。

| 面试场景 | 站内盲答 | Learning 原文 |
| --- | --- | --- |
| 搜推算法 | [共享一级语义码时，曝光未点击损失会伤到正例吗？](index.html#round/one/a6.8) | [RedMall](https://daiwk.github.io/collections/learning/llm-interview/algorithm/07-search-recommendation/redmall.html) |
| 后训练 | [只改 padding 长度，GSPO 的梯度为何从零变成非零？](index.html#round/one/p5.8) | [GSPO](https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/gspo.html) |
| 推理系统 | [跨实例补齐 KV 缺块，什么时候多读一块反而更慢？](index.html#round/one/b7.8) | [CoRE 与 APP](https://daiwk.github.io/collections/learning/llm-interview/serving/recent-serving-systems/serving-core-app.html) |

全书 21 章聚焦面试问题、追问与答题依据。每章都链接到 [Learning](https://www.daiwk.net/7.learning) 的对应专题和已上线的[深入讲义](https://daiwk.github.io/collections/learning/llm-interview/deep-dives.html)。外部阅读需要联网，题库与本地实验可离线使用。

## 站内内容

- 11 周、44 项任务，预计投入 127 小时。按周选题或按章盲答，全部 21 章在计划中各主修一次。
- 145 道主问和 145 道追问，含示范答案、易错点、先修关系和对应专题阅读。按 `/` 搜索，也可以先筛选方向，再按原理、推导、工程取舍三个难度抽题，每次最多 5 题。
- 三类岗位模拟、六组团队专题，以及按 [Learning 社招实战](https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html) 组织的 11 组岗位练习。题目由公开面经和技术报告改写，无法穷尽实际面试。
- 答题前可用文字记录思路，然后查看追问与解析。掌握程度由自己评定。收藏、复习状态与笔记存于浏览器，右上角可导出或导入。

## 可运行的练习

| 练习 | 命令 |
| --- | --- |
| [10 道白板题与自测](lab.py) | `python3 lab.py` |
| [5 道社招加练](labs/whiteboard.py) · 交叉熵、组批、SQL、Top-p、DAG | `python3 labs/whiteboard.py` |
| [共享前缀的等价性和三个反例](docs/prefix.md) | `python3 labs/prefix.py` |
| [从点击到偏好的一周实验](docs/preference.md) | `python3 labs/preference.py --self-test`，再运行 `python3 labs/preference.py` |

网页无需安装依赖。实验用 Python 3.10+ 标准库和合成数据，不需要 GPU。若浏览器限制本地文件存储，在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 [本机手册](http://127.0.0.1:8000/)。切换访问地址前先导出进度。

## 如何继续维护

- `data/plan.js` 管理周计划、岗位练习、公司来源和抽题编号。基础题号来自章节内顺序。后续新题统一追加到 `data/updates.js`，每章按现有最后一个题号顺延，保留原有记录和收藏。
- 每次对照最近一批的 `revision` 与 [Learning 源文件](https://github.com/daiwk/collections/tree/master/learning/llm-interview/_source) 和线上目录，核对主题合并、新增论文和岗位题。跳过重复选题和纯样式改动。每批记录日期、已核对的来源提交及题目，题目的 `lesson` 取原文文件名（省略 `.html`），可带锚点。按章节将对应链接加入 `data/reading.js`，再核对 `jobRounds` 和文档计数。
- 用 Node.js 18+ 运行 `node scripts/check.cjs` 核对题目字段、先修关系、计划日期、工时、练习引用及专题链接映射。脚本离线检查链接格式与章节覆盖，网页是否可访问需联网验证。

## 离线依赖

公式排版采用 [KaTeX](https://katex.org/) 0.16.22。仓库保留 npm 发布包中的压缩脚本、样式、WOFF2 字体及 [MIT 许可证](vendor/katex/LICENSE)，无需在线加载。
