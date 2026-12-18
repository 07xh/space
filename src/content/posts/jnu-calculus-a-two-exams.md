---
title: "济南大学《高等数学（一）》两套 A 卷逐题精讲"
published: 2026-12-19
updated: 2026-12-19
description: "2015–2016、2016–2017 学年两套 A 卷：先读原题，再看分步推导、关键知识点和易错点。原图缺损处单独标注。"
category: "学习笔记"
tags: ["高等数学", "期末复习", "试卷解析"]
draft: false
---

这两套卷最值得练的不是背答案，而是看到题面时知道**先写哪一步**：幂指极限先取对数；隐函数切线先整体求导、后代点；证明题先把目标整理成中值定理或罗尔定理的形式。

本文依据 2015–2016、2016–2017 学年第一学期期末 A 卷的整理 PDF 编写，推导为独立解析，并非学校公布的标准答案。第一套有四处原图缺损，下文分别标注，只讲能确认的部分。本文不附原卷扫描或手写内容。每题先列原题，再给解析；选择题保留全部选项。

## 第一套：2015–2016 学年 A 卷

### 一、选择题

#### 第 1 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\lim_{x\to0}(1-x)^{\tfrac1x}=\underline{\qquad}$。

- A. $1$
- B. $\frac{1}{e}$
- C. $e$
- D. $\infty$

</div>

<details class="jnu-exam-solution" id="jnu-solution-1">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：幂指极限：B，$e^{-1}$。**

</div>

当 $x\to0$ 时底数趋于 1，但指数的绝对值趋于无穷，不能直接代入。因 $1-x>0$ 在 0 附近成立，令 $u=(1-x)^{\tfrac1x}$，则
$$
\begin{aligned}
\ln u&=\frac{\ln(1-x)}x \\
&=-\frac{\ln(1-x)}{-x}\longrightarrow-1.
\end{aligned}
$$
指数函数连续，所以 $u\to e^{-1}$。

错误选项 $e$ 往往是漏写了分母换成 $-x$ 带来的负号。

</details>

</div>

#### 第 2 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设 $f(x)$ 在 $x\ne0$ 时为 $x\sin\frac{1}{x}$，在 $x=0$ 时为 $0$。则 $x=0$ 是函数 $f(x)$ 的$\underline{\qquad}$。

- A. 可去间断点
- B. 跳跃间断点
- C. 第二类间断点
- D. 连续点

</div>

<details class="jnu-exam-solution" id="jnu-solution-2">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$x\sin(\tfrac1x)$ 在 0 处的连续性：D。**

</div>

$\sin(\tfrac1x)$ 本身不停振荡，但振幅被 $|x|$ 压小：$|x\sin(\tfrac1x)|\le |x|\to0$。极限等于题设的 $f(0)=0$，所以连续。

别混淆连续与可导：差商是 $\sin(\tfrac1x)$，它没有极限，因此此处不可导。

</details>

</div>

#### 第 3 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

当 $x\to0$ 时，下列变量中与 $x$ 是等价无穷小的是$\underline{\qquad}$。

- A. $\ln(1+x)$
- B. $e^x$
- C. $1-\cos(x^2)$
- D. $\sin(2x)$

</div>

<details class="jnu-exam-solution" id="jnu-solution-3">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：与 $x$ 等价的无穷小：A，$\ln(1+x)$。**

</div>

“等价”要求与 $x$ 的比值趋于 1。$\frac{\ln(1+x)}x\to1$；$e^x\to1$，自身不是无穷小；$1-\cos(x^2)\sim \frac{x^4}{2}$，除以 $x$ 趋于 0；$\frac{\sin(2x)}x\to2$，和 $x$ 同阶但不等价。

</details>

</div>

#### 第 4 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

函数 $f(x)$ 在 $x_0$ 点连续是它在该点可微的$\underline{\qquad}$。

- A. 充分必要条件
- B. 必要条件
- C. 充分条件
- D. 以上都不对

</div>

<details class="jnu-exam-solution" id="jnu-solution-4">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：连续是可微的什么条件：B，必要条件。**

</div>

一元函数在一点可微意味着 $\Delta y=f'(x_0)\Delta x+o(\Delta x)$，故 $\Delta y\to0$，即连续。逆命题不成立：$|x|$ 在 0 连续，左右导数分别为 $-1$、$1$。判条件时先写箭头：可微 $\Rightarrow$ 连续。

</details>

</div>

#### 第 5 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设函数 $f(x)$ 具有连续的导函数，则下列等式正确的是$\underline{\qquad}$。

- A. $\int df(x)=f(x)$
- B. $\int df(x)=f(x)\,dx$
- C. $\frac{d}{dx}\int f(x)\,dx=f(x)$
- D. $d\int f(x)\,dx=f(x)+C$

</div>

<details class="jnu-exam-solution" id="jnu-solution-5">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：原函数与微分：C。**

</div>

若 $F'=f$，则 $\int f(x)\,dx=F(x)+C$，对 $x$ 求导即得 $f(x)$。按不定积分表示全体原函数的约定，A 缺少积分常数；B 把积分结果写成了微分式；D 把微分和不定积分混淆，正确是 $d(F+C)=f(x)\,dx$。

</details>

</div>

### 二、填空题

#### 第 1 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\lim_{x\to0}\frac{\sin 2x}{x}=\underline{\qquad}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-6">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：基本极限：$2$。**

</div>

把分母凑成与正弦里的变量一致：$\frac{\sin(2x)}{x}=2\frac{\sin(2x)}{2x}\to2$。不是见到 $\sin$ 和 $x$ 就填 1。

</details>

</div>

#### 第 2 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

函数 $y=x^2\ln(1+x^2)$ 的微分 $dy=\underline{\qquad}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-7">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：乘积与链式法则：**

</div>


$$
dy=\left[2x\ln(1+x^2)+\frac{2x^3}{1+x^2}\right]dx.
$$
把 $x^2$ 和 $\ln(1+x^2)$ 分别看成两个因子。前者求导是 $2x$，后者先对对数外层求导，再乘内层的导数 $2x$。求完 $y'$ 再乘 $dx$。

</details>

</div>

#### 第 3 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

曲线 $y=x^3-x^2-x+1$ 的拐点是$\underline{\qquad}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-8">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：拐点：$\left(\frac13,\frac{16}{27}\right)$。**

</div>

对 $y=x^3-x^2-x+1$ 求二阶导数得 $y''=6x-2$。它在 $x=\frac13$ 两侧变号，故该点是拐点。代回原函数得纵坐标 $\frac{16}{27}$。$y''=0$ 只能给出候选点，例如 $y=x^4$ 在 0 的二阶导数为 0，却不变号。

</details>

</div>

#### 第 4 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\int \frac{1}{x^2}\,dx=\underline{\qquad}$。〔原图左侧裁切，积分限不可辨。〕

</div>

<details class="jnu-exam-solution" id="jnu-solution-9">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：积分上下限缺损。**

</div>

可确认被积函数是 $x^{-2}$，在不跨过 0 的区间上，原函数是 $-\tfrac1x+C$。若上下限 $a<b$ 且同为正数或同为负数，定积分为 $\frac1a-\frac1b$；若原题积分区间以 0 为端点或跨过 0，应在 0 分段取极限，积分发散。没有上下限，不能给唯一的原题数值。

</details>

</div>

#### 第 5 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

微分方程 $y''-y'-2y=0$ 的通解为$\underline{\qquad}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-10">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：二阶常系数齐次方程：$y=C_1e^{2x}+C_2e^{-x}$。**

</div>

令试解为 $e^{rx}$，把微分方程转为 $r^2-r-2=(r-2)(r+1)=0$。两个不同实根各贡献一个指数解；通解是它们的线性组合，而不是把两项相乘。

</details>

</div>

### 三、计算题

#### 第 1 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

可见式子：$\frac{\sqrt{5x-4}-\sqrt{x}}{x-1}$。〔最左侧的求极限符号及趋近条件未完整入镜。〕

</div>

<details class="jnu-exam-solution" id="jnu-solution-11">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：根式差：可见部分可化简，趋近条件未确认。**

</div>

在实数定义域 $x\ge\frac45$、$x\ne1$ 内，乘以共轭式可得
$$
\begin{aligned}
\frac{\sqrt{5x-4}-\sqrt{x}}{x-1}&=\frac{(5x-4)-x}{(x-1)(\sqrt{5x-4}+\sqrt x)} \\
&=\frac{4}{\sqrt{5x-4}+\sqrt{x}}.
\end{aligned}
$$
如果原题确为 $x\to1$，结果为 2。约去 $x-1$ 是对去心邻域里的表达式操作，不是说原式在 $x=1$ 有定义。

</details>

</div>

#### 第 2 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

〔题干未入镜。〕

</div>

<details class="jnu-exam-solution" id="jnu-solution-12">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：题干未入镜。**

</div>

不用另一年度同编号题顶替，不列答案。

</details>

</div>

#### 第 3 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设函数 $y=y(x)$ 由参数方程 $x=e^t\sin t$，$y=e^t\cos t$ 所确定，求 $\frac{dy}{dx}$。〔其后的印刷文字被手写笔迹遮挡，无法确认是否还有要求。〕

</div>

<details class="jnu-exam-solution" id="jnu-solution-13">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：参数求导：**

</div>


$$
\begin{aligned}
x'&=e^t(\sin t+\cos t) \\
y'&=e^t(\cos t-\sin t) \\
\frac{dy}{dx}&=\frac{\cos t-\sin t}{\sin t+\cos t}.
\end{aligned}
$$
这里前两个撇号是对 $t$ 求导；最后用的是 $\frac{dy}{dt}$ 除以 $\frac{dx}{dt}$，要求 $\sin t+\cos t\ne0$。当分母为 0 时分子非零，对应竖直切线，不是导数等于 0。题尾被遮挡；作为延伸而非确认的原题要求，再对该比值关于 $t$ 求导得到 $-\frac{2}{(\sin t+\cos t)^2}$，除以 $\frac{dx}{dt}$ 得 $\frac{d^2y}{dx^2}=-\frac{2e^{-t}}{(\sin t+\cos t)^3}$。

</details>

</div>

### 四、积分与微分方程

#### 第 1 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\int_{1}^{\sqrt{3}}\frac{1}{x^2\sqrt{1+x^2}}\,dx$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-14">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$\int_1^{\sqrt3}\frac{1}{x^2\sqrt{1+x^2}}\,dx=\sqrt2-\frac2{\sqrt3}$。**

</div>

分母同时含 $x^2$ 和 $\sqrt{1+x^2}$。令 $u=\tfrac1x$，则 $du=-\frac{1}{x^2}\,dx$，且因 $x>0$，$\frac1{\sqrt{1+x^2}}=\frac{u}{\sqrt{1+u^2}}$。原积分变为
$$
\begin{aligned}
-\int_1^{\frac1{\sqrt3}}\frac{u}{\sqrt{1+u^2}}\,du&=\left[-\sqrt{1+u^2}\right]_1^{\frac1{\sqrt3}} \\
&=\sqrt2-\frac2{\sqrt3}.
\end{aligned}
$$
快检：$-\frac{\sqrt{1+x^2}}{x}$ 求导恰为原被积函数，且定积分为正。

</details>

</div>

#### 第 2 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\int_0^1 xe^{-x}\,dx$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-15">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$\int_0^1 xe^{-x}\,dx=1-\frac{2}{e}$。**

</div>

分部积分选 $u=x$、$dv=e^{-x}dx$，因为 $x$ 求导会降阶，$v=-e^{-x}$。于是
$$
\begin{aligned}
\int xe^{-x}\,dx&=-xe^{-x}-e^{-x}+C \\
&=-(x+1)e^{-x}+C.
\end{aligned}
$$
代入上限得 $-\frac{2}{e}$，减下限 $-1$。

易错在把 $\int e^{-x}dx$ 写成正的。

</details>

</div>

#### 第 3 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$y'=\frac{x}{y}\cos(x^2)$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-16">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$y'=\frac{x\cos(x^2)}{y}$。**

</div>

原式要求 $y\ne0$。乘上 $2y$ 后利用 $(y^2)'=2yy'$，右边恰是 $(\sin(x^2))'$，所以 $y^2=\sin(x^2)+C$。显式写法是在 $\sin(x^2)+C>0$ 的连通区间上取 $y=\pm\sqrt{\sin(x^2)+C}$，符号固定；曲线不能穿过 $y=0$ 后仍当作原方程的解。

</details>

</div>

#### 第 4 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$y'+y\cos x=e^{-\sin x}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-17">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$y'+y\cos x=e^{-\sin x}$。**

</div>

一阶线性方程的积分因子为 $e^{\int\cos x\,dx}=e^{\sin x}$。乘后左侧成为 $(ye^{\sin x})'$，右侧正好变成 1。积分得 $ye^{\sin x}=x+C$，即 $y=(x+C)e^{-\sin x}$。

验算时，$y'$ 中因指数链式求导产生的负项会与 $y\cos x$ 抵消。

</details>

</div>

### 五、综合题

#### 第 1 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设函数 $y=f(x)$ 由方程 $e^{xy+y}-1+y=\int_0^{\sin x} e^{-t^2}\,dt$ 所确定，求曲线 $y=f(x)$ 在点 $(0,0)$ 处的切线方程和法线方程。

</div>

<details class="jnu-exam-solution" id="jnu-solution-18">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：隐函数在原点的切线和法线：$y=\frac{x}{2}$、$y=-2x$。**

</div>

把 $xy+y$ 写成 $(x+1)y$，其导数是 $y+(x+1)y'$；变上限积分求导是“把上限代入被积函数，再乘上限的导数”。因此
$$
e^{(x+1)y}\big[y+(x+1)y'\big]+y'=e^{-\sin^2x}\cos x.
$$
代入 $(0,0)$ 得 $2y'=1$。切线通过原点且斜率 $\frac12$；法线的斜率是负倒数 $-2$。从隐函数定理看，方程移到一边后在原点对 $y$ 的偏导为 2，确实可以在原点附近把 $y$ 写成 $x$ 的可导函数。

</details>

</div>

#### 第 2 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设抛物线 $y=ax-\frac{1}{20}(a+1)^2x^2$（其中 $a>0$）与 $x$ 轴所围成的图形的面积为 $f(a)$。问 $a$ 为何值时，$f(a)$ 达到最大值，并求此最大值。

</div>

<details class="jnu-exam-solution" id="jnu-solution-19">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：抛物线围成的面积最大值：$a=3$ 时取 $\frac{225}{32}$。**

</div>

令 $b=\frac{(a+1)^2}{20}$，则 $y=ax-bx^2=x(a-bx)$，根为 0 和 $L=\frac{a}{b}$，两根间曲线在横轴上方。先把面积写成参数函数：
$$
\begin{aligned}
f(a)&=\int_0^L(ax-bx^2)\,dx \\
&=\frac{aL^2}{2}-\frac{bL^3}3 \\
&=\frac{aL^2}{6} \\
&=\frac{200}{3}\frac{a^3}{(a+1)^4}.
\end{aligned}
$$
求导得 $f'(a)=\frac{200}{3}\frac{a^2(3-a)}{(a+1)^5}$。因为 $a>0$，符号由 $3-a$ 决定：先增后减，故 $a=3$ 是全局最大点。代回得 $\frac{200}{3}\cdot\frac{27}{256}=\frac{225}{32}$。只解 $f'(a)=0$ 还不算证明最大，变号才是关键。

</details>

</div>

### 六、证明题：两段斜率互为相反数

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设函数 $f(x)$ 在闭区间 $[0,2]$ 上连续，在开区间 $(0,2)$ 内可导，且 $f(0)=0$，$f(2)=\frac{8}{3}$。证明：

(I) 存在一点 $\xi\in(0,1)$，使得 $f(1)=f'(\xi)-\xi^2+\frac{1}{3}$；

(II) 对于 (I) 中的 $\xi$，存在一点 $\eta\in(0,2)$，使得 $f'(\xi)+f'(\eta)=\xi^2+\eta^2$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-20">
<summary><span class="jnu-show-closed">展开证明</span><span class="jnu-show-open">收起证明</span></summary>

**证明思路**

令 $g(x)=f(x)-\frac{x^3}{3}$。为什么减的是 $\frac{x^3}{3}$？因为目标里的 $f'(\xi)-\xi^2$ 正是 $g'(\xi)$，同时已知端点值给出 $g(0)=g(2)=0$。

1. 对 $g$ 在 $[0,1]$ 用拉格朗日中值定理：存在 $\xi\in(0,1)$，使 $g'(\xi)=g(1)-g(0)=f(1)-\frac13$。移项就是第一问。
2. 对 $g$ 在 $[1,2]$ 再用一次：存在 $\eta\in(1,2)$，使 $g'(\eta)=g(2)-g(1)=-g(1)=-g'(\xi)$。展开得到 $f'(\xi)+f'(\eta)=\xi^2+\eta^2$。$\eta\in(1,2)$ 当然也满足题目要求的 $\eta\in(0,2)$。

关键：在 $[0,2]$ 直接用罗尔定理只能得到某点导数为 0，不能保证抵消第一问已经固定的 $g'(\xi)$；分成两个等长区间才解决了这一点。

</details>

</div>

## 第二套：2016–2017 学年 A 卷

### 一、选择题

#### 第 1 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\lim_{x\to\infty}\frac{\sin(-x)}{x}=\underline{\qquad}$。

- A. $-1$
- B. $0$
- C. $1$
- D. $\infty$

</div>

<details class="jnu-exam-solution" id="jnu-solution-21">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：振荡量除以趋于无穷的量：B，$0$。**

</div>

$\left|\frac{\sin(-x)}{x}\right|\le\frac1{|x|}\to0$，所以夹逼。不要试图把极限拆成 $\lim\sin(-x)$ 乘 $\lim \tfrac1x$，前一个极限不存在，乘法法则不能这样用。

</details>

</div>

#### 第 2 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设 $f(x)=\frac{1-\cos x}{x^2}$，则 $x=0$ 是函数 $f(x)$ 的$\underline{\qquad}$。

- A. 可去间断点
- B. 跳跃间断点
- C. 第二类间断点
- D. 连续点

</div>

<details class="jnu-exam-solution" id="jnu-solution-22">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$\frac{1-\cos x}{x^2}$ 在 0 的间断类型：A，可去间断点。**

</div>

用 $1-\cos x=2\sin^2(\frac{x}{2})$ 化成 $\frac12\left[\frac{\sin(\tfrac{x}{2})}{\tfrac{x}{2}}\right]^2$，极限是 $\frac12$。题设没有定义 $f(0)$，所以还不连续；补上 $f(0)=\frac12$ 即可。与第一套选择 2 对比：两题都求出了极限，但只有第一套已给出匹配的点值。

</details>

</div>

#### 第 3 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

当 $x\to0$ 时，下列变量中与 $x$ 是等价无穷小的是$\underline{\qquad}$。

- A. $\ln(1-x)$
- B. $\sqrt{1+x}-1$
- C. $\cos x$
- D. $e^x-1$

</div>

<details class="jnu-exam-solution" id="jnu-solution-23">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：与 $x$ 等价的无穷小：D，$e^x-1$。**

</div>

$\frac{\ln(1-x)}x\to-1$；$\frac{\sqrt{1+x}-1}{x}=\frac{1}{\sqrt{1+x}+1}\to\frac12$；$\cos x\to1$；$\frac{e^x-1}{x}\to1$。一个常见失分点是把可忽略的高阶项和不可忽略的常数系数混为一谈。

</details>

</div>

#### 第 4 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设 $f(x)=x^3-3x^2-9x$，下列命题中正确的是$\underline{\qquad}$。

- A. $f(-1)$ 是极大值，$f(3)$ 是极大值。
- B. $f(-1)$ 是极小值，$f(3)$ 是极小值。
- C. $f(-1)$ 是极大值，$f(3)$ 是极小值。
- D. $f(-1)$ 是极小值，$f(3)$ 是极大值。

</div>

<details class="jnu-exam-solution" id="jnu-solution-24">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：判定极值：C，$f(-1)$ 极大、$f(3)$ 极小。**

</div>

$f'(x)=3(x+1)(x-3)$，三个区间上的符号依次为 $+,-,+$。所以 $-1$ 处先增后减，3 处先减后增。也可用 $f''(-1)=-12$、$f''(3)=12$ 复核。这里是局部极值；三次函数在整个实数轴上并无全局最大和最小值。

</details>

</div>

#### 第 5 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设 $I_k=\int_0^1\frac{\ln(1+x)}{1+x^k}\,dx$（$k=1,2,3$），则有$\underline{\qquad}$。

- A. $I_1\leq I_2\leq I_3$
- B. $I_3\leq I_2\leq I_1$
- C. $I_2\leq I_1\leq I_3$
- D. $I_3\leq I_1\leq I_2$

</div>

<details class="jnu-exam-solution" id="jnu-solution-25">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：三个定积分排序：A，实际是 $I_1<I_2<I_3$。**

</div>

在 $0<x<1$，$x>x^2>x^3$，因此 $1+x>1+x^2>1+x^3$。取倒数不等号反向，乘正的 $\ln(1+x)$ 保持顺序。被积函数在整个开区间严格有序，积分也严格有序。题目不需要算出任何一个积分。

</details>

</div>

### 二、填空题

#### 第 1 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\lim_{x\to0}(1+2x)^{\tfrac1x}=\underline{\qquad}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-26">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：幂指极限：$e^2$。**

</div>

$\ln[(1+2x)^{\tfrac1x}]=2\frac{\ln(1+2x)}{2x}\to2$。和上一套的区别只在一阶系数：$\ln(1+kx)\sim kx$，所以此模板的结果是 $e^k$。

</details>

</div>

#### 第 2 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

函数 $y=x^2\arctan x$ 的微分 $dy=\underline{\qquad}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-27">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：微分：**

</div>


$$
dy=\left(2x\arctan x+\frac{x^2}{1+x^2}\right)dx.
$$
前一项来自 $x^2$ 求导，后一项来自 $(\arctan x)'=\frac1{1+x^2}$。

别把反正切的导数和反正弦的导数混用。

</details>

</div>

#### 第 3 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

曲线 $y=x^3-6x^2+15x-10$ 的拐点是$\underline{\qquad}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-28">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：拐点：$(2,4)$。**

</div>

$y''=6x-12$ 在 2 两侧由负变正。代入 $y=8-24+30-10=4$。求拐点看凹凸改变，不要求 $y'(2)=0$。

</details>

</div>

#### 第 4 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\int_1^{+\infty}\frac{1}{1+x^2}\,dx=\underline{\qquad}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-29">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：无穷上限反常积分：$\frac{\pi}{4}$。**

</div>

先用有限的上限 $R$，再取极限：
$$
\begin{aligned}
\int_1^\infty\frac{dx}{1+x^2}&=\lim_{R\to+\infty}\big(\arctan R-\arctan 1\big) \\
&=\frac{\pi}{2}-\frac{\pi}{4}.
\end{aligned}
$$
$\infty$ 不是可直接代入的实数。只判敛时也可用 $0<\frac1{1+x^2}\le\frac{1}{x^2}$ 比较；求数值则必须继续计算。

</details>

</div>

#### 第 5 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

微分方程 $y''-2y'+y=0$ 的通解为$\underline{\qquad}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-30">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：重根方程：$y=(C_1+C_2x)e^x$。**

</div>

特征方程 $(r-1)^2=0$。重根只写两次 $e^x$ 不会得到两个独立解；可令 $y=e^xu$，代回得 $y''-2y'+y=e^xu''=0$，因此 $u=C_1+C_2x$。

</details>

</div>

### 三、计算题

#### 第 1 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\lim_{x\to4}\frac{x^2-6x+8}{x^2-5x+4}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-31">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：有理式的可去型极限：$\frac23$。**

</div>

直接代 4 得 $\frac00$。分子分母分解为
$$
\frac{(x-2)(x-4)}{(x-1)(x-4)}=\frac{x-2}{x-1}\quad(x\ne4),
$$
故极限为 $\frac{4-2}{4-1}$。能因式分解就先约公共因子，不必优先用洛必达。

</details>

</div>

#### 第 2 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

求曲线 $\sin(xy)+\ln(y-x)=x$ 在点 $(0,1)$ 处的切线方程。

</div>

<details class="jnu-exam-solution" id="jnu-solution-32">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$\sin(xy)+\ln(y-x)=x$ 在 $(0,1)$ 的切线：$y=x+1$。**

</div>

在该点 $y-x=1>0$，对数有意义。对 $x$ 求导：
$$
\cos(xy)(y+xy')+\frac{y'-1}{y-x}=1.
$$
代点得 $1+(y'-1)=1$，所以 $y'=1$，写成点斜式即 $y-1=x$。在原方程还没求导前代点，只会得到 $0=0$，求不出斜率。

</details>

</div>

#### 第 3 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设函数 $y=y(x)$ 由参数方程 $x=1-t^2$，$y=t-t^2$ 所确定，求 $\frac{dy}{dx}$ 和 $\frac{d^2y}{dx^2}$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-33">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：参数曲线的两阶导数：**

</div>


$$
\begin{aligned}
\frac{dy}{dx}&=\frac{1-2t}{-2t} \\
&=1-\frac1{2t} \\
\frac{d^2y}{dx^2}&=\frac{\frac{d}{dt}\left(1-\frac{1}{2t}\right)}{\frac{dx}{dt}} \\
&=\frac{\frac{1}{2t^2}}{-2t} \\
&=-\frac1{4t^3} \\
&\quad t\ne0.
\end{aligned}
$$
第二次求导仍是对 $x$，所以对 $t$ 求完还要再除一次 $\frac{dx}{dt}$。在 $t=0$，$\frac{dx}{dt}=0$、$\frac{dy}{dt}=1$，曲线有竖直切线；在一般位置要理解为 $t>0$ 或 $t<0$ 对应的局部分支，并不是整条参数曲线全局单值。

</details>

</div>

### 四、积分与微分方程

#### 第 1 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\int\frac{x^2}{\sqrt{2+x^3}}\,dx$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-34">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$\int\frac{x^2}{\sqrt{2+x^3}}\,dx=\frac23\sqrt{2+x^3}+C$。**

</div>

根号里的 $2+x^3$ 求导恰好给 $3x^2$。用 $u=2+x^3$ 得 $\frac13\int u^{-\frac12}\,du=\frac23\sqrt u+C$，再代回。实值被积函数要求 $2+x^3>0$。可直接求导验算系数 $\frac23$。

</details>

</div>

#### 第 2 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\int x^2\ln x\,dx$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-35">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$\int x^2\ln x\,dx=\frac{x^3}{3}\ln x-\frac{x^3}{9}+C$。**

</div>

对数求导后会变简单，取 $u=\ln x$、$dv=x^2dx$。于是
$$
\begin{aligned}
\int x^2\ln x\,dx&=\frac{x^3}{3}\ln x-\int\frac{x^3}{3}\cdot\frac1x\,dx \\
&=\frac{x^3}{3}\ln x-\frac{x^3}{9}+C \\
&\quad x>0.
\end{aligned}
$$
求导检查时，多出来的 $\frac{x^2}{3}$ 和第二项的导数正好抵消。

</details>

</div>

#### 第 3 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

$\int_0^1\frac{x^2}{\sqrt{4-x^2}}\,dx$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-36">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$\int_0^1\frac{x^2}{\sqrt{4-x^2}}\,dx=\frac{\pi}{3}-\frac{\sqrt3}{2}$。**

</div>

根号是 $\sqrt{a^2-x^2}$，用 $x=2\sin\theta$；$x\in[0,1]$ 对应 $\theta\in[0,\tfrac{\pi}{6}]$，这个区间余弦为正，所以 $dx=2\cos\theta\,d\theta$ 正好与分母 $2\cos\theta$ 抵消。
$$
\begin{aligned}
\int_0^{\tfrac{\pi}{6}}4\sin^2\theta\,d\theta&=\int_0^{\tfrac{\pi}{6}}(2-2\cos2\theta)\,d\theta \\
&=\left[2\theta-\sin2\theta\right]_0^{\tfrac{\pi}{6}}.
\end{aligned}
$$
两种常见失分：仍用原来的上限 1；把 $\int2\cos2\theta\,d\theta$ 算成 $2\sin2\theta$。

</details>

</div>

#### 第 4 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

求微分方程 $\frac{dy}{dx}=2xy(y-1)$ 满足初值条件 $y|_{x=0}=-1$ 的特解。

</div>

<details class="jnu-exam-solution" id="jnu-solution-37">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：$y'=2xy(y-1)$，$y(0)=-1$。**

</div>

先记 $y=0,1$ 都是平衡解，但不满足初值。初值附近可除以 $y(y-1)$：
$$
\begin{aligned}
\int\!\left(\frac1{y-1}-\frac1y\right)dy&=\int2x\,dx \\
\ln\left|\frac{y-1}{y}\right|&=x^2+C.
\end{aligned}
$$
由初值知 $\frac{y-1}{y}$ 在初值附近为正，且在 $x=0$ 比值为 2，故 $\frac{y-1}{y}=2e^{x^2}$，解得
$$
y=\frac1{1-2e^{x^2}}.
$$
分母对所有实数均不为 0，公式在 $\mathbb R$ 可用。

验算：代 0 得 $-1$；求导得 $\frac{4xe^{x^2}}{(1-2e^{x^2})^2}$，与 $2xy(y-1)$ 相同。

</details>

</div>

### 五、综合题

#### 第 1 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

已知函数 $f(x)$ 在 $0<|x|<2$ 时为 $\frac{1}{x}\int_0^x\frac{\cos t}{2+t}\,dt$，在 $x=0$ 时为 $a$。若 $f(x)$ 在 $x=0$ 点可导，求数 $a$ 并求 $f'(0)$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-38">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：积分平均值在原点的可导性：$a=\frac12$、$f'(0)=-\frac18$。**

</div>

令 $g(t)=\frac{\cos t}{2+t}$。做代换 $t=xs$，对正的、负的 $x$ 都有
$$
\frac1x\int_0^xg(t)\,dt=\int_0^1g(xs)\,ds.
$$
当 $x\to0$，右侧趋于 $g(0)=\frac12$，可导必须先连续，因此 $a=\frac12$。接着 $g'(0)=-\frac14$，由一阶展开 $g(t)=\frac12-\frac{t}{4}+o(t)$，
$$
\begin{aligned}
\int_0^x g(t)\,dt&=\frac x2-\frac{x^2}8+o(x^2) \\
f(x)&=\frac12-\frac x8+o(x).
\end{aligned}
$$
这里余项的积分确实是 $o(x^2)$：当 $t$ 足够靠近 0，余项的绝对值不超过任意给定的 $\varepsilon|t|$，积分绝对值至多 $\varepsilon \frac{x^2}{2}$，左右两侧都成立。

为什么不是 $-\frac14$？$f(x)$ 取的是从 0 到 $x$ 的**平均值**，线性项在这段的平均位置是 $\frac{x}{2}$，不是 $x$。

</details>

</div>

#### 第 2 题

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设函数 $f(x)$ 在 $[0,1]$ 上连续，在 $(0,1)$ 内大于零，并满足 $xf'(x)=f(x)+3x^2$，又曲线 $y=f(x)$ 与 $x=1$、$y=0$ 所围成的图形的面积为 $2$，求函数 $f(x)$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-39">
<summary><span class="jnu-show-closed">展开本题解析</span><span class="jnu-show-open">收起本题解析</span></summary>

<div class="jnu-exam-key">

**要点：由微分方程与面积确定函数：$f(x)=2x+3x^2$。**

</div>

先在 $0<x<1$ 作变形：
$$
\left(\frac{f(x)}x\right)'=\frac{xf'(x)-f(x)}{x^2}=3.
$$
因此 $f(x)=3x^2+Cx$。由两端连续延拓可知 $f(0)=0$，所以横轴、$x=1$ 和曲线所围的面积是 $\int_0^1 f(x)\,dx$，且在开区间上 $f>0$，不需要绝对值。面积条件给出 $1+\frac{C}{2}=2$，所以 $C=2$。回代有 $xf'-f=3x^2$，并且 $\int_0^1(2x+3x^2)dx=2$。

</details>

</div>

### 六、证明题：先用积分找到零点，再用罗尔定理

<div class="jnu-exam-card">

<div class="jnu-exam-question">

**原题**

设函数 $f(x)$ 在 $[0,1]$ 上连续，在 $(0,1)$ 内可导，且有 $f(0)=0$，$\int_0^1 f(x)\,dx=\frac{1}{2}$。证明：

(I) 存在一点 $c\in(0,1)$，使得 $f(c)=c$；

(II) 存在一点 $\xi\in(0,1)$，使得 $f'(\xi)=f(\xi)-\xi+1$。

</div>

<details class="jnu-exam-solution" id="jnu-solution-40">
<summary><span class="jnu-show-closed">展开证明</span><span class="jnu-show-open">收起证明</span></summary>

**证明思路**

令 $g(x)=f(x)-x$。那么 $g(0)=0$，$\int_0^1g(x)\,dx=0$，第二问则变成证明存在 $\xi$ 使 $g'(\xi)=g(\xi)$。

1. 令 $G(s)=\int_0^s g(x)\,dx$。$G$ 在 $[0,1]$ 上连续，在 $(0,1)$ 可导，且 $G(0)=G(1)=0$。应用罗尔定理，存在 $c\in(0,1)$ 使 $G'(c)=g(c)=0$，即 $f(c)=c$。用积分中值定理也行；写成罗尔定理可直接保证点在开区间。
2. 希望出现 $g'-g$，就构造 $H(x)=e^{-x}g(x)$：$H'(x)=e^{-x}(g'(x)-g(x))$。因 $g(0)=g(c)=0$，在 $[0,c]$ 对 $H$ 用罗尔定理，得 $\xi\in(0,c)$，使 $g'(\xi)=g(\xi)$。把 $g'=f'-1$ 代回便有 $f'(\xi)=f(\xi)-\xi+1$。

易错点：直接对 $g$ 用罗尔定理，只能得到 $g'(\xi)=0$；题目要的是 $g'(\xi)-g(\xi)=0$。指数因子正是为凑齐这两项而选的，与第一套一阶线性方程的积分因子是同一个思路。

</details>

</div>

## 两套卷一起复习，优先练这三组

1. **极限与连续。** 先识别结构：有界量乘趋零量用夹逼；根式相减先有理化；$1^\infty$ 型先取对数；分段函数要分别写极限和点值。对等价无穷小，用比值是否趋于 1 自检。
2. **导数、积分、微分方程。** 隐函数先整体求导再代点；参数二阶导数每轮都要除以 $\frac{dx}{dt}$；积分可逆查原函数；微分方程的答案至少回代一次，初值题还要单独核对初值。
3. **证明题。** 先把目标移到等号的一边，问“这是不是某个函数的导数？”第一套用减去 $\frac{x^3}{3}$ 凑出 $f'-x^2$；第二套用 $e^{-x}$ 凑出 $g'-g$。构造后再找满足定理条件的区间，别先套定理再猜辅助函数。

