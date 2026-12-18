// Selected further reading from https://www.daiwk.net/7.learning
window.reading={
  s1:[
    ["深入讲义 · 在线推理与编译排障","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-operations/deep-dives/inference-compilation-debugging.html"],
    ["KV Cache 容量与 MHA、GQA、MQA","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-execution/serving-kv-cache.html"],
    ["Prefix Cache 命中、共享与隔离","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-execution/serving-prefix-cache.html"],
    ["CUDA Graph 捕获、Batch Bucket 与 Padding","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-scheduler/serving-cuda-graphs.html"],
    ["推理 Trace 与尾延迟定位","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-operations/serving-trace-diagnosis.html"]
  ],
  s2:[
    ["深入讲义 · 资深岗位的判断与协作","https://daiwk.github.io/collections/learning/llm-interview/practice/design-debug/deep-dives/technical-decisions-collaboration.html"],
    ["准确率、召回率与切片 · 怎样判断真的有进步","https://daiwk.github.io/collections/learning/llm-interview/foundations/product-decisions/foundation-evaluation.html"],
    ["Agent 产品价值 · 每个成功任务省了多少工作","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-quality/agent-product-value.html"],
    ["诊断题 · 模型升级的切片回归","https://daiwk.github.io/collections/learning/llm-interview/practice/design-debug/design-quality-regression.html"],
    ["AI 产品经理 · 该不该上线自动客服","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#product"]
  ],
  b1:[
    ["深入讲义 · Transformer 与手写注意力","https://daiwk.github.io/collections/learning/llm-interview/algorithm/01-transformer/deep-dives/transformer-attention.html"],
    ["因果注意力与 QKV","https://daiwk.github.io/collections/learning/llm-interview/algorithm/01-transformer/causal-attention.html"],
    ["LayerNorm、RMSNorm 与残差","https://daiwk.github.io/collections/learning/llm-interview/algorithm/01-transformer/norm-residual.html"],
    ["SwiGLU 与 FFN 宽度","https://daiwk.github.io/collections/learning/llm-interview/algorithm/01-transformer/swiglu-ffn.html"],
    ["线性注意力与状态递推","https://daiwk.github.io/collections/learning/llm-interview/algorithm/02-architectures/linear-attention.html"],
    ["DeltaNet 与 Gated DeltaNet","https://daiwk.github.io/collections/learning/llm-interview/algorithm/02-architectures/gated-delta-net.html"]
  ],
  b2:[
    ["深入讲义 · RoPE 与长上下文","https://daiwk.github.io/collections/learning/llm-interview/algorithm/01-transformer/deep-dives/rope-long-context.html"],
    ["RoPE 与相对位置","https://daiwk.github.io/collections/learning/llm-interview/algorithm/01-transformer/rope-position.html"],
    ["DeepSeek-V3.2 · 先索引，再稀疏读取","https://daiwk.github.io/collections/learning/llm-interview/models/deepseek-family/model-deepseek-v32.html"],
    ["FlashAttention 与 Online Softmax","https://daiwk.github.io/collections/learning/llm-interview/training/gpu-kernels/training-flashattention-io.html"],
    ["Context Parallel 与 Ring Attention","https://daiwk.github.io/collections/learning/llm-interview/training/distributed-training/context-parallel-ring.html"],
    ["FlashAttention-4 · 什么时候可以跳过重缩放","https://daiwk.github.io/collections/learning/llm-interview/training/recent-training-systems/training-flashattention4.html"],
    ["GPU 算子与编译 · 优化是否真的生效","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#kernel"]
  ],
  b3:[
    ["深入讲义 · 预训练数据与 Scaling Laws","https://daiwk.github.io/collections/learning/llm-interview/algorithm/03-pretraining/deep-dives/pretraining-data-scaling.html"],
    ["Tokenizer 与 BPE","https://daiwk.github.io/collections/learning/llm-interview/algorithm/01-transformer/tokenizer-bpe.html"],
    ["自回归交叉熵与困惑度","https://daiwk.github.io/collections/learning/llm-interview/algorithm/01-transformer/cross-entropy-perplexity.html"],
    ["Scaling Law 与计算预算","https://daiwk.github.io/collections/learning/llm-interview/algorithm/02-architectures/scaling-law.html"],
    ["预训练数据配比与去重","https://daiwk.github.io/collections/learning/llm-interview/algorithm/03-pretraining/data-mixture.html"],
    ["基模预训练 · 算力怎么分给数据和参数","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#base"]
  ],
  b4:[
    ["深入讲义 · 训练优化与稳定性","https://daiwk.github.io/collections/learning/llm-interview/algorithm/03-pretraining/deep-dives/optimization-stability.html"],
    ["AdamW、动量与梯度裁剪","https://daiwk.github.io/collections/learning/llm-interview/algorithm/03-pretraining/adamw.html"],
    ["学习率调度与有效 Token 计数","https://daiwk.github.io/collections/learning/llm-interview/algorithm/03-pretraining/lr-token-schedule.html"],
    ["混合精度、Loss Scale 与溢出","https://daiwk.github.io/collections/learning/llm-interview/training/training-systems/training-mixed-precision.html"],
    ["Muon · 数据切换后，旧动量还影响几步？","https://daiwk.github.io/collections/learning/llm-interview/algorithm/03-pretraining/muon-optimizer.html"]
  ],
  b5:[
    ["深入讲义 · 分布式训练与显存预算","https://daiwk.github.io/collections/learning/llm-interview/training/distributed-training/deep-dives/distributed-training-memory.html"],
    ["DDP 与梯度 Bucket","https://daiwk.github.io/collections/learning/llm-interview/training/distributed-training/ddp-gradient-buckets.html"],
    ["Tensor Parallel：列切与行切","https://daiwk.github.io/collections/learning/llm-interview/training/distributed-training/tensor-parallel-linear.html"],
    ["Pipeline Parallel 与 1F1B","https://daiwk.github.io/collections/learning/llm-interview/training/distributed-training/pipeline-parallel-schedule.html"],
    ["ZeRO 与 FSDP：模型状态分片","https://daiwk.github.io/collections/learning/llm-interview/training/distributed-training/fsdp-zero-sharding.html"],
    ["训练显存预算与 OOM","https://daiwk.github.io/collections/learning/llm-interview/training/training-systems/training-memory-budget.html"],
    ["训练 Infra · 显存够了，扩卡却变慢","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#training"],
    ["分布式 Checkpoint、恢复与保存频率","https://daiwk.github.io/collections/learning/llm-interview/training/training-systems/training-checkpoint-restart.html"]
  ],
  b6:[
    ["深入讲义 · MoE 路由与专家并行","https://daiwk.github.io/collections/learning/llm-interview/algorithm/02-architectures/deep-dives/moe-routing-expert-parallel.html"],
    ["MoE 路由与专家容量","https://daiwk.github.io/collections/learning/llm-interview/algorithm/02-architectures/moe-routing.html"],
    ["DeepSeek-V3 · 多 token 预测怎样增加学习信号","https://daiwk.github.io/collections/learning/llm-interview/models/deepseek-family/model-deepseek-v3.html"],
    ["Expert Parallel 与 AllToAll","https://daiwk.github.io/collections/learning/llm-interview/training/distributed-training/expert-parallel-routing.html"],
    ["DeepEP · 专家通信的两种节奏","https://daiwk.github.io/collections/learning/llm-interview/training/recent-training-systems/training-deepep-communication.html"]
  ],
  b7:[
    ["深入讲义 · 推理、缓存与部署","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-execution/deep-dives/inference-cache-deployment.html"],
    ["MHA、GQA 与 MQA","https://daiwk.github.io/collections/learning/llm-interview/algorithm/01-transformer/gqa-mqa.html"],
    ["MLA 与低秩 KV 压缩","https://daiwk.github.io/collections/learning/llm-interview/algorithm/02-architectures/multi-head-latent-attention.html"],
    ["PagedAttention 与块式 KV 分配","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-execution/serving-paged-attention.html"],
    ["权重量化、激活量化与 Kernel 支持","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-optimization/serving-weight-quantization.html"],
    ["Speculative Decoding 与接受率","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-optimization/serving-speculative-decoding.html"],
    ["CoRE 与 APP · 多实例怎样接上同一段前缀","https://daiwk.github.io/collections/learning/llm-interview/serving/recent-serving-systems/serving-core-app.html"],
    ["推理 Infra · 从 KV 字节到可承诺容量","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#serving"]
  ],
  p1:[
    ["深入讲义 · 指令微调与 LoRA","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/deep-dives/sft-lora.html"],
    ["Sequence Packing 与文档边界","https://daiwk.github.io/collections/learning/llm-interview/algorithm/03-pretraining/sequence-packing.html"],
    ["SFT、Chat Template 与 Loss Mask","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/sft-loss-mask.html"],
    ["LoRA 与低秩参数高效微调","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/lora.html"],
    ["知识蒸馏与温度","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/distillation.html"],
    ["在策略蒸馏 · 让教师看见学生走过的前缀","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/on-policy-distillation.html"]
  ],
  p2:[
    ["深入讲义 · 奖励建模与验证器","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/deep-dives/reward-modeling-verifiers.html"],
    ["LLM-as-a-Judge 与成对对照","https://daiwk.github.io/collections/learning/llm-interview/algorithm/05-evaluation/judge-evaluation.html"],
    ["推理时计算与 Best-of-N 验证","https://daiwk.github.io/collections/learning/llm-interview/algorithm/06-decoding/test-time-best-of-n.html"],
    ["奖励建模与验证器 · 为什么多选几次反而选错","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/reward-model-verifier.html"],
    ["后训练与 RL · 奖励涨了，正确率没涨","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#align"]
  ],
  p3:[
    ["深入讲义 · 策略梯度与 PPO","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/deep-dives/policy-gradient-ppo.html"],
    ["RLHF、奖励模型与 PPO","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/rlhf-ppo.html"],
    ["反向传播 · 谁该为这次错误负责","https://daiwk.github.io/collections/learning/llm-interview/foundations/learning-memory/foundation-backprop.html"]
  ],
  p4:[
    ["深入讲义 · DPO 与离线偏好","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/deep-dives/dpo-offline-preference.html"],
    ["DPO 与偏好对","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/dpo.html"],
    ["RLHF、奖励模型与 PPO","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/rlhf-ppo.html"]
  ],
  p5:[
    ["深入讲义 · GRPO 与推理强化学习","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/deep-dives/grpo-reasoning-rl.html"],
    ["GRPO 与可验证奖励","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/grpo.html"],
    ["DeepSeek-R1 · 可验证奖励与推理数据","https://daiwk.github.io/collections/learning/llm-interview/models/deepseek-family/model-deepseek-r1.html"],
    ["DAPO · 长回答在强化学习里怎样计权","https://daiwk.github.io/collections/learning/llm-interview/models/reasoning-agents/model-dapo.html"],
    ["GSPO · 把重要性比和裁剪放到整条回答上","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/gspo.html"],
    ["VA-SPO · 序列级策略更新的方差","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/gspo.html#paper"]
  ],
  p6:[
    ["深入讲义 · 训练系统与评测诊断","https://daiwk.github.io/collections/learning/llm-interview/training/training-systems/deep-dives/rl-training-evaluation.html"],
    ["Pass@k、Best-of-N 与推理采样","https://daiwk.github.io/collections/learning/llm-interview/algorithm/05-evaluation/pass-at-k.html"],
    ["LLM-as-a-Judge 与成对对照","https://daiwk.github.io/collections/learning/llm-interview/algorithm/05-evaluation/judge-evaluation.html"],
    ["训练 FLOPs、MFU 与工期","https://daiwk.github.io/collections/learning/llm-interview/training/training-systems/training-compute-mfu.html"],
    ["RL 系统 · 采样提速后的策略退化","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#rollout"],
    ["GSPO · 把重要性比和裁剪放到整条回答上","https://daiwk.github.io/collections/learning/llm-interview/algorithm/04-posttraining/gspo.html"]
  ],
  a1:[
    ["深入讲义 · 向量检索与重排","https://daiwk.github.io/collections/learning/llm-interview/algorithm/05-evaluation/deep-dives/vector-retrieval-reranking.html"],
    ["向量与矩阵 · 把文字放进数字表格","https://daiwk.github.io/collections/learning/llm-interview/foundations/first-steps/foundation-vectors.html"],
    ["Embedding · 相似内容怎样靠得更近","https://daiwk.github.io/collections/learning/llm-interview/foundations/first-steps/foundation-embedding.html"],
    ["手写分片 Top-K 合并","https://daiwk.github.io/collections/learning/llm-interview/practice/coding/implement-sharded-topk.html"],
    ["双塔召回与 InfoNCE · 哪些商品被当成了负例","https://daiwk.github.io/collections/learning/llm-interview/algorithm/07-search-recommendation/retrieval-contrastive.html"],
    ["多模态算法 · 文档识别还是推理出错","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#multimodal"]
  ],
  a2:[
    ["深入讲义 · RAG 与证据归因","https://daiwk.github.io/collections/learning/llm-interview/algorithm/05-evaluation/deep-dives/rag-evidence-attribution.html"],
    ["检索增强与 RRF 排名融合","https://daiwk.github.io/collections/learning/llm-interview/algorithm/05-evaluation/retrieval-rag.html"],
    ["Agent 检索 · 找到资料还要找到证据","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-context/agent-rag-evidence.html"],
    ["RAG 与搜索工程 · 召回、引用和权限","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#rag"]
  ],
  a3:[
    ["深入讲义 · Agent 工具与可靠性","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-tools/deep-dives/agent-tools-reliability.html"],
    ["Agent 循环 · 从回答到完成任务","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-basics/agent-loop.html"],
    ["ReAct · 查到新信息后改变行动","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-basics/agent-loop.html#second"],
    ["幂等执行 · 重试一次却不重复下单","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-tools/agent-retries.html#second"],
    ["上下文工程 · 给模型留下一张有用的工作桌","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-context/agent-context-budget.html"],
    ["预算与停止 · 下一轮还值得做吗","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-control/agent-budget-stop.html"],
    ["Leto · 找到了记忆，任务就能做得更好吗？","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-context/agent-leto-utility.html"],
    ["Agent 应用 · 跨系统写入与断点恢复","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#agent"]
  ],
  a4:[
    ["深入讲义 · 评测与在线实验","https://daiwk.github.io/collections/learning/llm-interview/algorithm/05-evaluation/deep-dives/evaluation-online-experiments.html"],
    ["准确率、召回率与切片 · 怎样判断真的有进步","https://daiwk.github.io/collections/learning/llm-interview/foundations/product-decisions/foundation-evaluation.html"],
    ["LLM-as-a-Judge 与成对对照","https://daiwk.github.io/collections/learning/llm-interview/algorithm/05-evaluation/judge-evaluation.html"],
    ["Agent 评测 · 偶尔成功与稳定成功","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-quality/agent-evaluation.html"],
    ["精排 AUC、UAUC 与请求内 GAUC","https://daiwk.github.io/collections/learning/llm-interview/algorithm/07-search-recommendation/ranking-auc-gauc.html"],
    ["A/B 实验与 CUPED · 指标更精确，为什么显著性消失了？","https://daiwk.github.io/collections/learning/llm-interview/algorithm/05-evaluation/online-cuped.html"],
    ["模型评测与数据 · 裁判更喜欢长答案吗","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#eval"]
  ],
  a5:[
    ["深入讲义 · 推理服务与成本","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-scheduler/deep-dives/serving-cost.html"],
    ["Prefill、Decode 与推理 Roofline","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-execution/serving-prefill-decode.html"],
    ["Continuous Batching 与迭代级调度","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-scheduler/serving-continuous-batching.html"],
    ["Prefill/Decode 分离与 KV 传输","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-architecture/serving-pd-disaggregation.html"],
    ["TTFT、ITL、TPOT 与端到端时间","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-operations/serving-streaming-metrics.html"],
    ["SLO Goodput 与开环压测","https://daiwk.github.io/collections/learning/llm-interview/serving/serving-operations/serving-streaming-metrics.html#second"]
  ],
  a6:[
    ["深入讲义 · 搜索推荐与生成式推荐","https://daiwk.github.io/collections/learning/llm-interview/algorithm/05-evaluation/deep-dives/generative-recommendation.html"],
    ["Temperature、Top-k 与 Top-p","https://daiwk.github.io/collections/learning/llm-interview/algorithm/06-decoding/decoding-sampling.html"],
    ["Qwen3 · 把思考预算当作产品参数","https://daiwk.github.io/collections/learning/llm-interview/models/qwen-multimodal/model-qwen3.html"],
    ["Agent 产品价值 · 每个成功任务省了多少工作","https://daiwk.github.io/collections/learning/llm-interview/agents/agent-quality/agent-product-value.html"],
    ["GRAM-RR · 让召回与排序共享多种搜索意图","https://daiwk.github.io/collections/learning/llm-interview/algorithm/07-search-recommendation/gram-rr.html"],
    ["RedMall · 生成式召回怎样用好曝光未点击","https://daiwk.github.io/collections/learning/llm-interview/algorithm/07-search-recommendation/redmall.html"],
    ["Wayfair · 用查询与候选共同筛选长行为序列","https://daiwk.github.io/collections/learning/llm-interview/algorithm/07-search-recommendation/search-dual-history.html"],
    ["PAT · 码字均匀，为什么流量还会集中？","https://daiwk.github.io/collections/learning/llm-interview/algorithm/07-search-recommendation/semantic-id-rq.html#paper"],
    ["Beam Search 与前缀树 · 屏蔽非法词后要重新归一化吗？","https://daiwk.github.io/collections/learning/llm-interview/algorithm/06-decoding/constrained-beam-search.html"],
    ["搜索推荐与广告 · CTR 升了，成交为何下降","https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html#ranking"],
    ["RISE · 如何调整已选历史的注意力分数？","https://daiwk.github.io/collections/learning/llm-interview/algorithm/07-search-recommendation/search-dual-history.html#paper"],
    ["TIGER 与语义 ID · 从残差量化到合法前缀解码","https://daiwk.github.io/collections/learning/llm-interview/algorithm/07-search-recommendation/semantic-id-rq.html"]
  ]
}
