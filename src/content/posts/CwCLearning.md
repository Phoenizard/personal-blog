---
"title": "Convolutional Channel-wise Competitive Learning"
"description": "本文介绍了卷积通道竞争学习（CwC）算法，该算法通过通道维度的竞争机制实现无需反向传播的卷积网络训练。核心思想是将特征图划分为\
  类别相关的通道组，并通过最大化目标类别的激活强度引导网络自主学习特征，从而摆脱对全局梯度和负样本生成的依赖。文章详细描述了CFSE模块的结构与算法流程，包\
  括特征子集划分、专家输出计算等关键步骤，展示了这一创新方法在特征提取与分类任务中的潜力，为深度学习模型的高效训练提供了新思路。"
"publishedAt": "2026-01-25 21:47:03"
"updatedAt": "2026-01-26 05:47:06"
"categories":
  - "学习笔记"
"tags":
  - "Machine Learning"
  - "HPC"
"math": true
"hidden": false
"legacyPath": "/2026/01/25/CwCLearning/"
"sourceFile": "CwCLearning.md"
---

该算法通过**通道维度的竞争机制**实现完全无反向传播的卷积网络训练。其核心思想是将特征图划分为类别相关的通道组，通过最大化目标类别的激活强度来引导网络自主学习特征，摆脱了对全局梯度和负样本生成的依赖。

---

## 1. 算法部署框架

### 1.1 核心架构：CFSE Block
<img src="https://phoenizard-picgo.oss-cn-hangzhou.aliyuncs.com/img/notion_15d7d1c2.png" alt="" loading="lazy" decoding="async">

网络由多个 **CFSE (Convolutional Feature Space Separation and Extraction)** 模块堆叠而成。每个模块包含两层卷积操作，旨在逐步分离特征空间。

```plain text
输入 X
  ↓
[层1：标准卷积 Conv2D] → 局部更新 L_CwC
  ↓ 输出中间特征
[层2：通道分组卷积 GroupConv] → 局部更新 L_CwC
  ↓ (执行 ReLU + MaxPool + BatchNorm)
输出特征传递至下一 Block
```

**关键变量定义**：

- $J$：目标类别的总数
- $C_{in}, C_{out}$：每一层的输入与输出通道数
- $S$：单个类别的通道组大小，计算为 $S = C_{in}/J$ 或 $S = C_{out}/J$
- $x_j, \hat{y}_j$：第 $j$ 个类别的输入和输出特征子集
- $\hat{S}_j$：第 $j$ 个类别的专家卷积核权重

---

## 2. 详细算法流程

### 第一步：特征子集划分 (Channel Partitioning)

将输入特征图 $Y \in \mathbb{R}^{N \times C \times H \times W}$ 沿通道维度切割成 $J$ 个独立子集。

- 每个子集 $\hat{Y}_j \in \mathbb{R}^{N \times S \times H \times W}$ 的通道大小为 $S$

### 第二步：计算专家输出 (Expert Computation)
<img src="https://phoenizard-picgo.oss-cn-hangzhou.aliyuncs.com/img/notion_0b282037.png" alt="" loading="lazy" decoding="async">

在 **GroupConv** 层中，每一组输入只与对应的专家核运算，其本质是分块对角矩阵运算：

$$
\hat{y}_j = x_j * \hat{S}_j + b_j, \quad j = 1, \ldots, J
$$

> 注意：该步结构上实现了物理隔离，确保特征提取的专业性，同时大幅减少了参数量。

### 第三步：优度评估 (Goodness Formulation)

计算每一类通道组的"优度"分值 $G_{n,j}$，代表该层对第 $j$ 类的响应强度：

$$
G_{n,j} = \frac{1}{S \times H \times W} \sum_{s=1}^{S} \sum_{h=1}^{H} \sum_{w=1}^{W} \hat{Y}_{n,j,s,h,w}^{2}
$$

### 第四步：通道竞争损失计算 (CwC Loss)

利用 Softmax 机制在通道间引入竞争，不再需要生成负样本：

1. **提取正优度** $g_n^+$：通过掩码矩阵从 $\mathbf{G}$ 中获取对应样本真实标签 $z_n$ 的列分值
   - 定义二值标签掩码 $\mathbf{Z} \in \{0, 1\}^{N \times J}$，其中：

     $$
     Z_{n,j} = \begin{cases} 1, & \text{if } z_n = j \\ 0, & \text{otherwise} \end{cases}
     $$

   - 正优度计算：$\mathbf{g}^+ = \mathbf{G} \cdot \mathbf{Z}^T$
   - 负优度计算：$\mathbf{g}^- = \mathbf{G} \cdot (\mathbf{1} - \mathbf{Z}^T)$
2. **计算** $L_{CwC}$：

   $$
   L_{CwC} = -\frac{1}{N} \sum_{n=1}^{N} \log \left( \frac{\exp(g_{n}^{+})}{\sum_{j=1}^{J} \exp(G_{n,j})} \right)
   $$

> 该函数强制模型增加正确类别的置信度，同时抑制错误类别的得分。

---

## 3. 训练策略：ILT (交错层训练)

为了实现高效部署，采用 **ILT (Interleaved Layer Training)** 策略代替全局 BP：

1. **并行初始化**：所有 CFSE 层同时启动训练，不进行梯度跨层回传
1. **局部更新**：每一层仅根据自身的 $L_{CwC}$ 产生的梯度更新本层参数
1. **分步冻结**：
   - 监测每一层的性能表现
   - 当某一层性能达到平台期（Plateau）时，停止该层权重更新
   - 冻结后的层为后续层提供稳定且经过精炼的特征输出

---

## 4. 算法原理解析

- **通道即类别**：CwC 强制将神经网络的通道与特定的语义类别挂钩。通过 $L_{CwC}$ 的约束，模型学会在看到特定物体时，让对应的通道组产生最强的激活。
- **空间与语义分离**：标准卷积层用于学习联合特征，而分组卷积层则专门提取类内特征并划分类别空间。
- **高效与透明**：分组卷积显著降低了计算开销。由于每一层都能独立分类，这种架构具有极高的透明度，方便观察模型对各维度的响应情况。

**部署建议**：在推理阶段，若追求极致轻量化，可选用 **GA-pred (全局平均预测器)** 直接根据最后一层的优度值分布输出类别，无需任何复杂的全连接层。
