---
title: "用 MT 管理器读懂 Android 代码：从 Java 到 smali（6.14 旧版案例）"
published: 2026-12-16
description: "从一个计数器看懂参数、寄存器和返回值，再对照 Java 与 smali，学习区分反编译结果、运行现象和推测。附某运动 App 6.14 的历史分析记录与代码对照。"
category: "逆向学习"
draft: false
tags: ["MT管理器", "Android逆向", "Smali", "实战教程"]
slug: "mt-manager-android-reverse-tutorial"
lang: zh-CN
---

<div class="mt-reading" id="mt-start">
<strong>你想从哪里开始？</strong>
<div class="mt-route">
<a href="#mt-first"><span>01</span><b>第一次读代码</b><small>从一句 Java 看懂输入和返回值</small></a>
<a href="#mt-compare"><span>02</span><b>想动手试试</b><small>连按两次，比较 A、B 的结果</small></a>
<a href="#mt-terms"><span>03</span><b>只想查一个词</b><small>先查术语，再看语言和格式</small></a>
</div>
</div>

**全文目录**

- **快速上手**　[01 读懂一个方法](#01-读懂一个方法) · [02 跟着数字走](#02-跟着数字走) · [03 计数器逐行练习](#03-计数器逐行练习)
- **方法论进阶**　[04 读代码时先问什么](#04-读代码时先问什么) · [05 界面和服务器各能证明什么](#05-界面和服务器各能证明什么) · [06 语言与文件格式](#06-语言与文件格式) · [07 怎样核对 AI 的解释](#07-怎样核对-ai-的解释)
- **附录字典**　[08 旧版案例记录](#08-旧版案例记录) · [09 旧版差异与备忘](#09-旧版差异与备忘) · [10 附录 C 代码对照](#10-附录-c-代码对照)

计数器上显示着 **3**。按一下按钮，它会变成 **4** 吗？

得看按钮背后的规则。如果每次加 1，答案是 4。如果每次加 2，答案就是 5。读程序时也可以这样想。先找它拿到了什么，再看它做了什么，最后看它把什么交了回来。

> [!NOTE]
> **案例范围**　本文记录的是已失效的某运动 App 6.14（versionCode 157），样本为 `base.apk`，涉及 `classes3.dex`。分析在授权范围内进行。平台名称、包名、域名及签名指纹已脱敏，`com.example.runapp` 和 `api.example.com` 是占位符。文中界面以 MT 管理器 2.x 为准。计数器是另写的教学例子，旧版的观察结果不能直接推广到其他版本。

## Part 1 快速上手篇

### 01 读懂一个方法

<span class="mt-old-link" id="28-零基础怎么结合-ai-快速读懂-smali--java"></span>

**先认清谁在做什么。** 按钮把当前数字交给一段叫 `next` 的程序。我们把这样一段有名字、能被调用的程序叫作**方法**。`next(3)` 读作“把 3 交给 next，算一次”。至于怎么算，要看方法里面写了什么。

<span id="mt-first" class="mt-old-link"></span>

**第一步，读声明。** 想象你拿到一张只写着方法名字和收发要求的说明卡。这张卡能告诉你该传什么，却没有写计算规则。

<div class="mt-reading mt-signature">
<small>Java</small>
<code>public static int next(int count)</code>
<small>smali</small>
<code>.method public static next(I)I</code>
<dl>
<dt>next</dt><dd>两个名字相同。先找到它，左右两边的内容就容易区分了。</dd>
<dt>(int count) ↔ (I)</dt><dd>括号里是输入。这里需要一个整数，Java 里给它取名 count。smali 的 I 只告诉你它的类型。</dd>
<dt>int ↔ 最后的 I</dt><dd>两者都表示交回一个整数。Java 把返回类型写在方法名前，smali 把它写在右括号后。</dd>
<dt>public static</dt><dd>public 表示公开访问，static 表示可以通过类调用，不需要先创建对象。</dd>
</dl>
</div>

**第二步，读方法体。** 假如里面写着 `return count + 1;`，就先取出 count，加 1，再把结果交给调用者。分号结束这条语句。把 3 代进去，得到 4。

**第三步，看谁接收。** 在 `int shown = next(3);` 中，等号右边先算，左边的变量 `shown` 接住 4。这里的 `=` 叫赋值。比较两个整数是否相等时才写 `==`。

<div class="mt-terms">
<details><summary>括号、花括号、分号和点号分别怎么读？</summary><p><code>next(3)</code> 的圆括号装着传入的值。方法声明后的 <code>{ }</code> 圈出方法体。Java 中的 <code>;</code> 常用来结束一条语句。<code>Counter.next(3)</code> 里的点号把类名和它的方法连在一起。</p></details>
<details><summary>为什么 3 和 "3" 看起来一样，算出来却可能不同？</summary><p>在 Java 里，<code>3 + 1</code> 是整数相加，结果为 4。<code>"3" + 1</code> 从字符串开始，结果是文字 <code>"31"</code>。引号会改变值的类型。</p></details>
<details><summary>0、false、null 和空字符串有什么区别？</summary><p>0 是数字，false 表示假，null 表示引用没有指向对象。空字符串 <code>""</code> 是一个存在但长度为零的字符串。在 Java 里，这几种写法不能随便互换。</p></details>
</div>

<details class="mt-quiz"><summary>试一试　如果写成 <code>next()I</code>，变了什么？</summary><p>括号里空了，调用者不再传入显式参数。括号后的 I 还在，所以仍会返回整数。只凭这一行，看不出它究竟返回几。</p></details>

<div class="mt-links"><a href="#mt-start">回到导读</a><a href="#mt-slots">接着看寄存器 →</a></div>

<span id="06-ai-时代学习权重全书学什么--交给-ai-什么地图" class="mt-old-link"></span>

<span class="mt-old-link" id="06-第一次读学到哪一步就够了"></span>

**先猜，再打开答案。** 下面三道题都围绕同一次调用。

<div class="mt-terms">
<details><summary>只看到 next(3)，知道结果吗？</summary><p>不知道。3 是传进去的数字，名字 next 没有说明每次加几。还要读方法体，也就是花括号里的内容。<a href="#mt-first">读一行声明</a></p></details>
<details><summary>方法交回了 4，屏幕就一定显示 4 吗？</summary><p>不一定。调用它的代码可以显示 4、保存 4，也可以不用这个结果。<a href="#mt-slots">看一次计算的过程</a></p></details>
<details><summary>按第二次时，该从 3 算还是从 4 算？</summary><p>取决于按钮有没有把第一次的结果保存下来。保存并传入 4，下一次就从 4 算。每次都传 3，就永远从 3 算。<a href="#mt-compare">在计数器里试一次</a></p></details>
</div>

### 02 跟着数字走

<span id="281-先扫盲读-smali-只需要认-7-类词" class="mt-old-link"></span>

<span class="mt-old-link" id="281-读-smali-时怎样知道一个数去了哪里"></span>

<span id="mt-slots" class="mt-old-link"></span>

**先把寄存器想成有编号的小格子。** 它们在方法运行时暂存数据。同一个格子可以先装 3，稍后又装 4。看到它第二次出现时，要找最近一次写入的值。

先沿用“每次加 1”的规则。下面只看一次调用。**p0 存传入的数字，v0 暂存算出的数字。** 这两个名字在本例里指向不同的位置。

<div class="mt-reading mt-trace">
<strong>跟着 next(3) 走一遍</strong>
<ol>
<li><b>收到 3</b><p>调用刚开始，p0 已经有值，v0 还没有写入结果。</p><samp>p0 = 3　 v0 未赋值</samp></li>
<li><b>计算 3 + 1</b><p>读出 p0 里的 3，加 1，把 4 写进 v0。读一个值不会自动清空它。</p><samp>p0 = 3　 v0 = 4</samp></li>
<li><b>返回 4</b><p>调用者收到 4。这次调用结束，下一次调用不会自动沿用这次的 v0。</p><samp>shown = 4</samp></li>
</ol>
<details class="mt-quiz"><summary>如果下一次仍然传入 3，会得到 5 吗？</summary><p>仍然是 4。只有调用者把刚得到的 4 作为下次输入，再加 1 才得到 5。</p></details>
<div class="mt-links"><a href="#mt-first">重看方法声明</a><a href="#mt-compare">试试连续按键 →</a></div>
</div>

**把一次计算画出来。** 箭头表示数据传递的方向。按第二次时，起点取决于调用者上一次保存了什么。

```mermaid
flowchart TD
    A["调用者送入 3"] --> B["参数 count 收到 3"]
    B --> C["加 1，算出 4"]
    C --> D["交回 4"]
    D --> E{"下一次传什么？"}
    E -->|保存了结果| F["传 4，得到 5"]
    E -->|仍用原值| G["传 3，得到 4"]
```

> [!TIP]
> 每次只跟一个值。先读谁把它写进去，再读谁把它取出来。

### 03 计数器逐行练习

**从同一个数字开始，每按一次，A 加 1，B 加 2。** 第一次都从 3 出发，各自算出 4 和 5。再按一次，两个版本的输入还一样吗？

<div id="mt-compare" class="mt-reading">
<strong>计数器 · 比较同一次按键</strong>
<div class="mt-controls" hidden>
<label for="mt-number">起始数字　<span data-count="start">3</span></label>
<input id="mt-number" type="range" min="0" max="20" step="1" value="3">
<p>拖动滑块，从新数字开始第一次计算。</p>
</div>
<div class="mt-scores" aria-live="polite" aria-atomic="true">
<b>第 <span data-count="turn">1</span> 次按键</b>
<div><small>A 版 · 每次加 1</small><samp><span data-count="Ain">3</span> + 1 = <strong><span data-count="Aout">4</span></strong></samp></div>
<div><small>B 版 · 每次加 2</small><samp><span data-count="Bin">3</span> + 2 = <strong><span data-count="Bout">5</span></strong></samp></div>
</div>
<div class="mt-controls" hidden>
<button type="button" id="mt-next">再按一次</button>
<button type="button" id="mt-reset">回到第 1 次</button>
</div>
<fieldset><legend>下面每一步显示哪种写法？</legend>
<label><input type="radio" name="mt-language" value="java" checked> Java</label>
<label><input type="radio" name="mt-language" value="smali"> smali</label>
<label><input type="radio" name="mt-language" value="both"> 两种都看</label>
</fieldset>
<p>行号按语言分别计算。变动的数字有底色，相同的代码在第二次按键时也可能收到不同的值。</p>
<div class="mt-action" id="mt-input"><strong>01　接收输入</strong>
<div class="mt-java"><small>Java · 第 1 行</small><div class="mt-pair"><div><b>A 版</b><code>public static int next(int count) {</code><span>count 收到 <span data-count="Ain">3</span>。左花括号表示方法体从这里开始。</span></div><div><b>B 版</b><code>public static int next(int count) {</code><span>count 收到 <span data-count="Bin">3</span>。左花括号表示方法体从这里开始。</span></div></div></div>
<div class="mt-smali"><small>smali · 第 1 行</small><div class="mt-pair"><div><b>A 版</b><code>.method public static next(I)I</code><span>这是静态方法。传入的整数 <span data-count="Ain">3</span> 放在 p0。末尾的 I 表示还会交回一个整数。</span></div><div><b>B 版</b><code>.method public static next(I)I</code><span>这是静态方法。传入的整数 <span data-count="Bin">3</span> 放在 p0。末尾的 I 表示还会交回一个整数。</span></div></div></div>
<div class="mt-smali"><small>smali · 第 2 行</small><div class="mt-pair"><div><b>A 版</b><code>.locals 1</code><span>为这次计算留出一个局部位置 v0。它现在还没有结果。</span></div><div><b>B 版</b><code>.locals 1</code><span>为这次计算留出一个局部位置 v0。它现在还没有结果。</span></div></div></div>
</div>
<div class="mt-action" id="mt-add"><strong>02　计算并返回</strong>
<div class="mt-java"><small>Java · 第 2 行</small><div class="mt-pair"><div><b>A 版</b><code>return count + <mark>1</mark>;</code><span>先算 <span data-count="Ain">3</span> + 1，再交回 <span data-count="Aout">4</span>。分号结束这条语句。</span></div><div><b>B 版</b><code>return count + <mark>2</mark>;</code><span>先算 <span data-count="Bin">3</span> + 2，再交回 <span data-count="Bout">5</span>。分号结束这条语句。</span></div></div></div>
<div class="mt-smali"><small>smali · 第 3 行</small><div class="mt-pair"><div><b>A 版</b><code>add-int/lit8 v0, p0, <mark>0x1</mark></code><span>从 p0 读出 <span data-count="Ain">3</span>，加 1，把 <span data-count="Aout">4</span> 写进 v0。这里还没有返回。</span></div><div><b>B 版</b><code>add-int/lit8 v0, p0, <mark>0x2</mark></code><span>从 p0 读出 <span data-count="Bin">3</span>，加 2，把 <span data-count="Bout">5</span> 写进 v0。这里还没有返回。</span></div></div></div>
<div class="mt-smali"><small>smali · 第 4 行</small><div class="mt-pair"><div><b>A 版</b><code>return v0</code><span>从 v0 取出 <span data-count="Aout">4</span>，交给调用者。下次按键会把这个结果作为新输入。</span></div><div><b>B 版</b><code>return v0</code><span>从 v0 取出 <span data-count="Bout">5</span>，交给调用者。下次按键会把这个结果作为新输入。</span></div></div></div>
</div>
<div class="mt-smali"><details class="mt-quiz"><summary>add-int/lit8 里的 8 是要加的数吗？</summary><p>这里的 8 说明指令中的常数按 8 位有符号数编码。要加几，看最后一项。0x1 是 1，0x2 是 2。前面的 v0 是结果写入的位置，p0 是读取的位置。</p></details></div>
<div class="mt-action" id="mt-end"><strong>03　标明方法的范围</strong>
<div class="mt-java"><small>Java · 第 3 行</small><div class="mt-pair"><div><b>A 版</b><code>}</code><span>右花括号和第 1 行的左花括号配对。这里不再做计算。</span></div><div><b>B 版</b><code>}</code><span>右花括号和第 1 行的左花括号配对。这里不再做计算。</span></div></div></div>
<div class="mt-smali"><small>smali · 第 5 行</small><div class="mt-pair"><div><b>A 版</b><code>.end method</code><span>这行标明方法声明到此结束。返回结果的是第 4 行。</span></div><div><b>B 版</b><code>.end method</code><span>这行标明方法声明到此结束。返回结果的是第 4 行。</span></div></div></div>
</div>
<div class="mt-terms">
<details><summary>为什么 Java 第 2 行对应两行 smali？</summary><p>Java 把计算和返回写成一句。smali 第 3 行算出数字，第 4 行才把结果交回。按动作对照，就不需要让两边的行号一致。</p></details>
<details><summary>从 8 开始，连续按两次，答案是什么？</summary><p>A 从 8 到 9，再到 10。B 从 8 到 10，再到 12。第二次输入已经不同。把滑块调到 8，页面会先算第 1 次，再点一次按钮就能验证。</p></details>
<details><summary>如果按了两次，第二次仍然从 8 开始呢？</summary><p>这说明调用者又传入了 8。即使按很多次，A 每次也只返回 9，B 每次只返回 10。上面的练习会保存每次结果，这个假设则不会。</p></details>
</div>
<div class="mt-links"><a href="#mt-slots">回看寄存器</a><a href="#mt-terms">查术语</a><a href="#mt-start">回到导读 ↑</a></div>
</div>

<details class="mt-quiz"><summary>把同一句解释写进代码，注释应该放在哪儿？</summary><p>下面用 A 版演示原生注释。Java 用两条斜线，smali 用井号。短说明可以放在行末。需要解释两条指令的关系时，先在上方写一条完整的说明。</p>
<p><b>Java · 第 2 行</b></p>
<code class="mt-sample">return count + 1; // 原来的 count 没有改变</code>
<p><b>smali · 第 3、4 行</b></p>
<code class="mt-sample"># p0 保留输入，v0 暂存结果，直到调用者收到它。
add-int/lit8 v0, p0, 0x1
return v0</code>
</details>

**三段如何对应？**　在这个例子里，p0 接收本次输入，v0 暂存本次计算结果。对照时只看同一个段号。

| 段号 | Java | smali |
|---|---|---|
| [01 接收](#mt-input) | 第 1 行 | 第 1、2 行 |
| [02 计算和返回](#mt-add) | 第 2 行 | 第 3、4 行 |
| [03 结束](#mt-end) | 第 3 行 | 第 5 行 |

<details class="mt-quiz"><summary>为什么有的中文会写成反斜杠和数字？</summary><p>例如 <code>\u8ba1\u6570</code> 表示“计数”。这里每组反斜杠、字母 u 和四个十六进制数位代表一个 UTF-16 代码单元。有些字符会占两个代码单元。读说明时可以写出中文，核对原始文件时仍保留原来的写法。</p></details>

## Part 2 方法论进阶篇

### 04 读代码时先问什么

**从哪里开始看？** 假如只记得屏幕上写着“计数”，先区分文字、计算和显示这三件事。找到这两个字，可以解释按钮叫什么。要知道按下去会发生什么，还需要知道按钮调用了哪个方法。

**换一个方法，p0 还代表同一个东西吗？** 先看有没有 `static`，再看参数占几个位置。

- **`p` 从参数开始编号。** 在刚才的静态方法里，`p0` 装的是传进来的整数。实例方法还需要知道“哪个对象在做这件事”，所以它的 `p0` 是当前对象（`this`），显式参数从 `p1` 开始。
- **`v` 从整个寄存器区的开头编号。** 如果有一个局部位置和一个单格参数，`v0` 是局部位置，`v1` 和 `p0` 指的是同一个参数位置。
- **两种计数方式。** 在这个例子里，`.locals 1` 只数局部位置，`.registers 2` 把参数位置也算上。声明时选一种即可。`long` 和 `double` 各占两个连续位置，所以参数个数不一定等于所占位置数。

**再看数字怎么写。** `0x` 提醒你接下来按十六进制读。`0x1` 是 1，`0x10` 是 16。计数器里的 1 表示数量。如果一个值表示“是或否”，才按布尔值理解。

<div class="mt-terms">
<details><summary>为什么从 0x9 再加 1 会得到 0xA？</summary><p>十六进制用 0 至 9 和 A 至 F 表示一位数。A 是十，F 是十五。十五再加一才进位，写成 0x10。前面的 0x 只说明记数方式。</p></details>
<details><summary>类型名很长，怎样判断有几个参数？</summary><p>把 <code>(ILjava/lang/String;)V</code> 分成三段。括号里的 I 是一个整数，L 开始到分号为止是一个字符串类型。括号外的 V 表示没有返回值。所以有两个显式参数。这里的分号属于类型名，和 Java 的语句结尾含义不同。</p></details>
<details><summary>为什么一个 long 参数会占两个位置？</summary><p>一个普通寄存器位置能容纳 32 位数据。long 和 double 各用 64 位，需要两个相邻位置。一个静态方法只接收一个 long，如果还留一个局部位置，就需要三个位置。</p></details>
</div>

<span class="mt-old-link" id="283-零基础读-java-只需要盯-6-个东西"></span>

**六个常见的 Java 写法**

1. **方法头**　以 `public final boolean isEmpty(String text)` 为例，名字前的 `boolean` 说明结果为真或假。括号里的 `String` 是类型，`text` 是参数名。这里的 `final` 表示子类不能重写这个方法。
2. **条件**　`if (...) { ... } else { ... }` 像一道选择题。括号里是问题。条件成立执行第一组花括号里的内容，否则执行第二组。遇到 `return` 时，这次调用会向调用者返回。
3. **可见性**　`private` 限制访问范围，`public` 允许公开访问。能访问它和实际调用过它是两件事。
4. **字段**　点号可以用来读对象保存的数据。例如 `counter.value` 是计数器当前保存的值。读到这个值，还不知道它是谁写入的。
5. **编译器生成的代码**　`getXxx()` 可能用于读取属性，`INSTANCE` 常见于单例对象。它们可以帮助理解写法，但名字本身不足以证明代码的用途。
6. **异常**　`try` 里放可能出错的操作。如果抛出与 `catch (Exception e)` 匹配的异常，就进入相应的处理段。读完正常情况后，记得再问一句“如果失败，会怎样？”

<span class="mt-old-link" id="287-零基础读代码的-4-个常见误区都是-kotlin编译产物"></span>

**读第二遍时，注意这四处细节**

1. **调试行号和指令混在一起。** `.line 75` 记录源码行号，程序不会执行“第 75 次”。`.annotation` 是注解，有些会在运行时使用，不能一概忽略。
2. **以为参数检查总能跳过。** `Intrinsics.checkNotNullParameter` 常由 Kotlin 编译器生成。如果传入空引用，它可能抛出异常，后面的计算就不会照常发生。
3. **认为每次调用都得接结果。** 调用者可能只关心执行动作。例如让界面重画一次，就未必需要收到数字。
4. **看见 `$` 就认定是协程。** 嵌套类、匿名函数和其他编译产物都可能带这个符号。lambda 可以先理解成一段能作为参数传递的代码。

<span class="mt-old-link" id="288-10-分钟读懂一个陌生方法的-sop"></span>

**合上注释，自己走一遍**

1. **遮住方法体，读声明。** 先说出参数类型和返回类型，再猜一个合法的输入。
2. **把名字换成数字。** 例如把 `count` 换成 3，在纸上写出每次计算后的值。
3. **遇到条件，分两次走。** 假设规则是“数字等于 0 时显示暂无记录，否则显示数量”，分别用 0 和 3 试一次。
4. **标出方法结束的位置。** 说出哪一步算出结果、哪一步返回结果，以及谁收到它。
5. **写一句结论。** 把能确定的内容和仍然缺少的证据分开。最后用[计数器](#mt-compare)换一个起始值，看看预测是否正确。

### 05 界面和服务器各能证明什么

**用“保存笔记”理解客户端与服务器。** 你在手机上写下一句话，屏幕立即显示出来。即使此时没有网络，应用也可能把文字暂存在本地。其他设备能否读到它，取决于后续的同步。下面讨论的是不同环节各自能观察到什么，涉及远端实现的解释都需要独立验证。

拿“笔记已保存”做一次判断。先写下能确认的事实，再想一个还能解释同一现象的原因。

- **屏幕出现文字。** 可以确认界面更新了。也可能是应用先显示提示，稍后才开始同步。
- **重启应用后还有这条笔记。** 可以确认这一次重新打开时还能读到它。只凭这一点，仍然无法区分本地保存和远端同步。
- **另一台设备能看到相同内容。** 这是跨设备同步的证据。要知道服务器内部怎样保存和处理这条笔记，还需要相应的服务端记录。

> [!WARNING]
> 阅读旧版案例无需卸载应用。卸载可能清除本地数据，安装包备份也不等于个人数据备份。

### 06 语言与文件格式

<div class="mt-terms" id="mt-terms">
<strong>术语速查</strong>
<details><summary>APK、DEX、类和方法，是什么关系？</summary><p>APK 是 Android 应用的安装包。包里可以有多个 DEX 文件，里面保存着类的定义和可执行指令等内容。一个类可以把相关数据和方法组织在一起。比如，一个计数器类可以有“读出数字”和“计算下一个数字”两个方法。</p></details>
<details><summary>参数、实参和返回值，分别指什么？</summary><p>方法声明里的 <code>count</code> 是参数名，也叫形参。调用 <code>next(3)</code> 时传进去的 3 叫实参。如果规则是加 1，方法交回的 4 就是返回值。屏幕是否显示 4，还要看收到结果的代码接下来做了什么。</p></details>
<details><summary>Java 和 smali，为什么要看两遍？</summary><p>Java 容易读出大意，smali 用文字表示 DEX 指令，能看清一次计算拆成了哪些动作。比如 Java 的一条返回语句，在 smali 里可能分成“先计算”和“再交回结果”两行。</p></details>
<details><summary>源码、反编译结果和注释，有什么区别？</summary><p>源码由开发者编写。反编译工具根据已有指令尝试还原较易阅读的代码，变量名和原来的写法可能已经改变。本文的中文注释是阅读笔记，解释也需要核对。</p></details>
<details><summary>静态方法和实例方法，差别在哪里？</summary><p>静态方法属于类，可以直接用类名调用。实例方法需要一个具体对象。假设有两个计数器，各自保存着数字，读取时就要说明读哪一个。实例方法里的 <code>this</code> 指的正是当前这个对象。</p></details>
<details><summary>界面、客户端、服务器，指的是同一处吗？</summary><p>你看到的按钮和数字是界面。手机上运行的程序是客户端。远端负责接收或处理请求的程序叫服务器。看到数字改变，只能直接证明界面更新了。</p></details>
</div>

**先分清你正在看的东西。** Java、Kotlin 和 JavaScript 是编程语言。XML 和 JSON 是组织数据的格式。WebView 是在应用里显示网页的组件。JNI 是 Java 等代码与原生代码交互的接口。`.so` 通常是编译后的共享库。

例如，计数器的按钮文字可以存在资源文件里，点击后“加几”由程序决定，当前数字还可能保存在本地。它们都和同一个按钮有关，但回答的是三个不同的问题。

**反编译视图能回答什么？** APK 运行时用到的是编译后的指令。JADX 尝试把这些指令还原成容易阅读的 Java。局部变量名、循环和条件的写法都可能和原始源码不同。遇到 `/* JADX WARN */`，先把附近的还原结果标成待核对。警告本身不能证明原程序有错。

**看清配置和界面的区别。** Manifest 用来声明应用的组件等信息。界面的文字和布局可以放在资源文件里。看到一个名为“计数”的按钮，只能说明界面上有这段文字。每次究竟加几，要回到计算规则。

**先看值两边有没有引号。** 在 JSON 里，`{"count": 3}` 保存的是数字，`{"count": "3"}` 保存的是文字。两者打印出来可能都是 3，程序读取时却要按不同类型处理。JSON 描述数据的组织方式，文件存在哪、关掉应用后是否还在，是另外两个问题。

**同一个按钮，也可以写成网页。** HTML 描述页面上有什么，CSS 决定它看起来怎样，JavaScript 可以响应点击。WebView 是 Android 应用里显示网页的组件。仅看按钮外观，通常分不清它来自网页还是原生界面。

**先读懂缩写。** JNI 是 Java 和原生代码之间的接口。一个方法可以在 Java 这边声明，具体计算却由原生库完成。只看到声明时，可以确认输入和输出类型，计算过程仍然未知。

### 07 怎样核对 AI 的解释

<span class="mt-old-link" id="284-用-ai-读代码的-6-条规矩决定你得到模型在带你看还是模型在编"></span>

假如 AI 解释说“这个方法每次都会让屏幕加 1”，你可以这样核对。

1. **先保护隐私。** 只使用能公开的教学片段。真实账号、设备标识、密钥和私人记录不要放进提问里。
2. **说明自己已经懂了什么。** 例如“我知道 count 是输入，但不理解 return 把值交给谁”。
3. **给足必要的上下文。** 连同方法声明一起看。只留一个加号，看不出它在做加法还是连接文字。
4. **要求逐句标明依据。** `return count + 1;` 能说明方法交回一个结果。屏幕是否刷新，还要看调用方。
5. **换一组输入。** 把 3 换成 0，再换成 8。若解释在某次计算中对不上，先核对那一步。
6. **用自己的话复述。** 可以说“这个方法把收到的整数加 1 再交回去。只看这段，还不知道界面显示什么”。

如果样本里的方法名还保留着原意，AI 往往可以给出通顺的解释。检验它是否讲对，有个简单办法。先让它预测 `next(3)` 会返回几，再请它指出每一步的输入和结果。接着自己把 3 换成 8，看看解释是否仍然成立。分享片段前，去掉个人信息、账号标识和密钥。

> **自测**　如果回答写着“这个方法返回 4，所以用户能在别的设备上看到 4”，试着在“所以”前停住。前半句可以用输入和计算规则核对，后半句还需要保存与同步的证据。

> [!TIP]
> 让 AI 先说明它看到了什么，再指出缺哪些信息。几种说法听起来一致，也可能只是重复了同一个错误。

## Part 3 附录字典篇

### 08 旧版案例记录

**关于旧编号**　以下是历史案例。文中引用的 0、2.8、3.4 等编号属于当时的记录，保留作交叉核对。主文的 01 至 10 是本次整理后的阅读顺序。读完前两篇，已经可以独立完成计数器练习。

[回到全文目录](#mt-start) · [查术语](#mt-terms)

#### 0. 一页总览：到底要改哪 14 个地方


**原始资料索引**　历史记录沿用旧文中的版本号和文件行号。主案例共 14 项，另有 1 项补充记录。完整索引只保留在[附录 C](#10-附录-c-代码对照)。

---

#### 0.5 为什么要改这 14 个地方？（先看懂，再动手）


下面是样本当时的流程笔记。界面反馈、设备上的计算和远端状态是三种不同的证据，不能只凭其中一种推断其余两种。

##### 0.5.1 正常流程长什么样（6 道关卡）

<details class="mt-fold"><summary>原始记录 · 纯文本示意图</summary>

```
DemoRunApp.onCreate()                      ← App 一启动先过这里
  └─ 关卡1  SecurityHelper.checkSecurity()   校验“签名证书指纹”+查调试器+查 Frida
        └─ 不通过 → SecurityGuard.block() → 每个页面一打开就被踢到「检测到重打包」页

LicenseActivity.onCreate() → 同意隐私 → checkLicense()
  └─ 关卡2  LicenseHelper.verifyDetailed()   把 序列号(SN-+android_id)/指纹/证书MD5 发到
        │                                     api.example.com/api.php
        │                                     (action=issue-token 换 token → action=verify)
        │                                     服务器查白名单：这个设备授权了吗？未授权 → authorized=false
        └─ 未授权 → 停在「尚未授权：请把上方序列号发给管理员」页，永进不了主页
        └─ 授权 → 关卡6  UpdateHelper.checkUpdate()  ota.example.com/dl/update.php
                      有强制新版本 → 弹「必须更新 vX」不可取消弹窗
        └─ 没更新 → enterMain() → 600ms 后进 MainActivity

MainActivity.onAuthorized()
  ├─ 关卡5  RemoteGuard.apply()              公告弹窗；及「版本过低，当前版本无法继续使用」
  ├─ 点「开始」→ RemoteConfig.get().getFeatureRun()  服务器可远程把跑步功能关掉（弹「功能暂停」）
  └─ 关卡3  RunLimitHelper.check()           api.php action=check-run → allowed/remaining/limit/locked_until
        └─ allowed=false 且 locked_until>0 → 弹「今日次数已用完」；否则进选点页

MapSelectionActivity（选点页）
  └─ 点「开始运动」→ 关卡3 RunLimitHelper.ensureRunTicket()  action=start-run → 拿 runTicket
        └─ 关卡4 SecureChannel.fetchRoutePack()  action=route-pack（带 token+runTicket+你画的轨迹点）
             服务器检查 token/票据/次数 → 返回 AES 加密的轨迹，客户端用 SHA256(token) 解密并验 HMAC
             失败 → Toast「获取轨迹失败 / 缺少跑单票据 / 授权已失效」，进不了跑步页
        └─ 成功 → 带上 lat_array/lng_array/run_ticket 进 RunningActivity 开始模拟

RunningActivity 结束 → RunLimitHelper.finishRun()  action=finish-run
     服务器回 passed/msg → 客户端“只打一行日志”，不影响任何界面 → 所以这处不用改
```

</details>

##### 0.5.2 三个原则（为什么不是“每处都改”）

1. **改“返回结论”的方法，不改“用结论”的地方。**
   - 例：`LicenseActivity`、`LicensedActivity` 两处都调 `verifyDetailed()` 并只看 `authorized`；只改 `verifyDetailed()` 恒返回“已授权”，两个页面一起生效，比逐个改 UI 分支稳得多。
   - 例：`RunLimitHelper.check / startRun / ensureRunTicket` 三个入口最终都走**同一个私有方法 `request()`**；改 `request` 一处，三个入口一起变成放行。
2. **找汇聚点、找最短路径。**
   - `check-run` / `start-run` 的回调虽然有三处消费，但结果对象都是 `State`，出口只有 `request()` 一个 → 改它。
   - 授权结果虽然多处判断，但对象都来自 `verifyDetailed / runCheckinDetailed` → 改这两个。
3. **服务器算的、加密的，不去逆它，直接绕开。**
   - `route-pack` 的密文用 token 派生密钥，还带 HMAC，没 token 造不出来；但客户端解密后只把它当“一份经纬度列表 + 一个里程”用。而列表来自你画的 `outline`，那客户端干脆自己把 `outline` 转成 `LatLng` 就好了——不碰加密，从根上不需要服务器。
   - 授权同理：不改服务器数据库，只改“客户端信不信服务器的结论”。

##### 0.5.3 每道关卡不改会怎样 + 我们怎么改

| 关卡        | 服务器原意（给付费/白名单用户用的流程）                                                              | 不改的后果                                                                                                                    | 我们的改法                                                                                                                            |
| --------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| ① 签名/环境   | 证书 SHA-256 必须等于 `a1b2c3d4…9f0e`；检测到调试器/Frida 写 `env_suspicious` 并上报               | **重签名后必失败**（指纹变了），且 MT 签名后 `checkSignature` 返回 false → `SecurityGuard.block()` → 全页面进「TamperActivity」；就算能过，Frida 一开又会被标记 | `checkSecurity` 恒 `true`（签名比对、反调试、反 Frida 全不执行）；`isEnvSuspicious`/`isSuspicious` 恒 `false`（清掉历史标记）                               |
| ② 授权      | 序列号必须在服务器白名单里；响应还要过 `HMAC-SHA256(key=token, data=serial-竖线-1-竖线-ts)` 验签           | 未授权设备永远停在授权页，进不了主页                                                                                                       | `verifyDetailed/runCheckinDetailed` 恒返回 `LicenseInfo(true,"2099-12-31",-1,null,false)`（`-1` 天 = 永久）；`verify/runCheckin` 恒 `true` |
| ③ 次数 + 票据 | 服务端记录每天跑步次数，超了 `allowed=false`；开跑要发 `runTicket`，后续轨迹、结算都认这张票                      | 主页显示“今日次数已用完”；点开始弹「次数已用完」；就算进了选点页，没 `runTicket` 会在取轨迹时提示「缺少跑单票据」                                                         | 在汇聚点 `request()` 直接回调 `State(true, 9, 9, 0L, "", null, "LOCAL-TICKET-0001")`：放行 + 本地票据，不再联网                                      |
| ④ 轨迹包     | 没 token/没票据就不给轨迹；返回加密轨迹包                                                          | 我们没真 token、票据也是本地的，服务器必拒 → 卡在「获取轨迹失败」                                                                                    | `fetchRoutePack` 不走网络：把画出的 `outline`（`Pair(纬度,经度)`）直接转成 `LatLng` 列表，包成 `RoutePack(points, 0.0)` 回调给页面                            |
| ⑤ 远程配置/强更 | 服务器随时下发：`feature_run=false` 暂停跑步、`version_code_min>157` 强制更新、公告、每日上限、提示语等（RSA 验签） | 可能今天能用、明天被“强制更新/功能暂停”卡死                                                                                                  | `RemoteConfig.get()` 恒返回内置 `DEFAULTS`（全是安全出厂值）；`loadCached/refresh` 置空（不读缓存、不联网）；`RemoteGuard.apply` 置空（不弹窗）                     |
| ⑥ OTA 更新  | `checkUpdate` 拉到“强制更新”就弹不可取消的“必须更新 vX”                                            | 授权页/设置页都可能被强制更新拦住                                                                                                        | `checkUpdate` 直接回 `null`（= 没有新版本）                                                                                                |

##### 0.5.4 为什么偏偏是这些“魔法值”

| 填的值                                                    | 为什么这么填                                                                                                                                                                                    |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LicenseInfo(true, "2099-12-31", -1, null, false)`     | `authorized=true` 才会 `enterMain()`；`daysLeft < 0` 时 UI 原样显示「已 永 久 授 权 / 永久有效」（代码里就有 `<0` 分支）；`error=null, networkError=false` 以免显示错误提示                                                    |
| `State(true, 9, 9, 0L, "", null, "LOCAL-TICKET-0001")` | `allowed=true` 才放行进选点/开跑；`lockedUntil=0` 不触发「次数已用完」弹窗；`9/9` 让主页显示「今日剩余 9 / 9 次」且 `remaining>=0` 时会给“本次已开始”toast；`runTicket` 必须非空——`fetchRoutePack` 与 `RunningActivity` 都会判断它              |
| `RoutePack(points, 0.0)`                               | 回调 `points` 至少 2 个点（否则页面会当失败）；`distance` 传 `0.0` 是因为页面自己算过 `routeDistance`，只有 `>0` 才覆盖，传 0 等于“不覆盖”，保持原里程显示                                                                                |
| `RemoteConfig.get()` 返回 `DEFAULTS`                     | `DEFAULTS` 在类加载时就是内置常量：`featureRun=true、featureMap=true、featureNfc=true、versionCodeMin=0、versionCodeTarget=0、notice=null、runDailyLimit=0、tipsText=""、speedMs=0、speedPresets=[]`——全是不拦截的状态 |
| `checkUpdate` 回调 `null`                                | 许可页代码：`updateInfo == null` → 直接 `enterMain()`；设置页收到 null 只弹一句「检查更新失败」，无害                                                                                                                  |
| `checkSecurity` 恒 `true`                               | `DemoRunApp.onCreate` 里 `if (!checkSecurity) { SecurityGuard.block(this); return; }`——返回 true 就不会 block，后面的地图初始化、崩溃上报等照常执行                                                              |

<span id="055-为什么改完必须重签名--先卸载旧版" class="mt-old-link"></span>

##### 0.5.5 签名和安装有什么关系？

签名可以帮助 Android 核对安装包内容和签名者身份。即使文件名一样，只要包里的内容变了，原来的签名就可能不再有效。系统判断能否把一个包当作已安装应用的更新时，还会检查签名身份是否兼容。

**先保护数据。** 卸载通常会删除应用的本地数据。阅读本文不需要卸载任何应用，也不用给文件管理器额外权限。
- 主动不处理 `finish-run`：`RunningActivity` 里它的回调只有 `Log.d("finish-run passed=...")` 一行，没有任何 `if` 分支、不改 UI、不拦流程；改了等于白改。

#### 1. 准备工作（5 分钟）

只读基础讲解和计数器练习，不需要安装工具。下面的界面说明留给需要对照旧版环境的读者。
##### 1.1 装 MT 管理器

MT 管理器打开后会显示文件列表。有些屏幕会同时显示左右两个目录。先看顶部路径，确认自己正在看哪个文件夹。涉及存储权限时，先确认访问范围是否符合你的需求。

##### 1.2 拿到 6.14 的原版 APK

任选一种：

- **手机已装官方 6.14**：MT 侧滑菜单 →「安装包提取」→ 找到「目标运动 App」→ 提取到 `/sdcard/MT工作/`。
- **有微信发来的 `base.apk`**：微信里点开文件 → 右上角「…」→「用其他应用打开」→ 选 MT 管理器（或先保存到手机，文件通常在 `Download/WeiXin/` 或 `Android/data/com.tencent.mm/MicroMsg/Download/`）。

##### 1.3 建工作目录、备份、改名

1. MT 主页 → 进入 `/sdcard/` → 新建文件夹 `MT工作`。
2. 把 `base.apk` 复制进 `/sdcard/MT工作/`。
3. 长按 `base.apk` → 复制 → 粘贴，得到副本，重命名为 `6.14_work.apk`；原 `base.apk` 改名 `原版备份_别动.apk`（**永远留着它**）。
4. 确认版本：点击 `6.14_work.apk` → 弹菜单 →「APK 信息」→ 应看到：包名 `com.example.runapp`，版本名 `6.14`，版本号 `157`。看不到「APK 信息」就点「查看」→ 看根目录有没有 `classes3.dex`。


> 为什么要改名：MT 编辑时会直接改这个 APK 文件，原件留作备份，改坏了随时重来。

---

#### 2. 先练 4 个基本动作

**先分清三个层次。** 文件列表里看到的是安装包。打开包后看到的是包内文件。进入 DEX 视图后，才会看到类和方法。找不到刚才的内容时，先看看现在处在哪一层。
##### 动作 A：打开 Dex 编辑器++
1. 在 `/sdcard/MT工作/` 点击 `6.14_work.apk` → 弹菜单 → 选「**查看**」（进入压缩包内部）。
2. 看到：`AndroidManifest.xml`、`classes.dex`、`classes2.dex`、`classes3.dex`、`lib`、`res`、`resources.arsc`、`META-INF`……
3. **点击 `classes3.dex`** → 弹出方式选择 → 选「**Dex 编辑器++**」→ 勾选 `classes3.dex` → 确定。
4. 进入后看到包名树：`com` → `example` → `runapp` → `...`。上方有**放大镜（搜索）**。

##### 动作 B：搜类 / 进类
- 方式 1（搜索）：点放大镜 → 输入类名（如 `SecurityHelper`）→ 搜索类型选「**类名**」→ 点结果进入。
- 方式 2（翻目录）：`com` → `example` → `runapp` → `util` → 点 `SecurityHelper`。

##### 动作 C：找到方法并进入编辑
1. 类页面下方是「方法」列表，显示形如 `checkSecurity(Landroid/content/Context;)Z` 的一行行（括号里是参数，末尾是返回值）。
2. 点目标方法 → 进入方法详情（能看到 smali 代码）。
3. 点右上角菜单/铅笔图标 →「**编辑**」（或「编辑代码」）→ 进入文本编辑界面，能看到 `.method ...` 开头、`.end method` 结尾的整段文本。
4. **长按 → 全选 → 删除 → 粘贴**（粘贴前先把本文对应代码块整段复制到剪贴板——在手机上看本文时，长按代码块复制；建议电脑/另一台设备看、手机 MT 操作，或者把本文发到手机备忘录）。
5. 点右上角「**保存**」（磁盘图标/√）。
   - 如果 MT 提示「仅可编辑方法体/签名行不能改」：保留首行 `.method ...` 和末行 `.end method` 原样不动，只把两行中间的内容全选替换成代码块中间的内容（每个代码块都是完整方法，首尾行一致）。
6. 返回方法列表 → 继续改下一个方法。

##### 动作 D：保存 dex 并写回 APK（最容易忘！）
1. 改完一个类（或全部类）后，**按返回键**退出到类列表 → 再返回到 dex 界面，MT 会提示「**是否保存修改**」/右上角有「保存」→ 点保存（可能要等几秒，MT 重新生成 dex）。
2. 再返回，回到 APK 压缩包浏览界面，会问「压缩包已被修改，是否更新？」→ 选「**确定/更新**」。
3. 返回文件列表后 `6.14_work.apk` 的修改时间/大小会变。**每次改完都走一遍 A→D，别攒着，防手滑把 dex 改坏**。

> 小技巧：修改前把原方法内容全选复制到备忘录留底；改完后如果类是红色/显示异常，直接放弃退出不保存。

---

#### 2.5 定位授权函数：从零开始怎么找（MT 实操）

**术语说明**　下文的“命中”只表示搜到了某段文字。“入口”指一段流程从哪里开始。“落点”指跳转后从哪里继续读。同名方法可能出现在不同类中。
> 第 3 节直接告诉了你改哪 14 个方法；这一节讲**“没人告诉你的情况下，怎么自己把它找出来”**。学会这一节，以后换新版、换别的 App 都能自己定位。
> 共用入口：MT 的 Dex 编辑器++ 里点**放大镜**打开搜索页，搜索类型可在 **类名 / 方法名 / 字段名 / 字符串 / 代码** 之间切换（不同版本文案略有差异）。

##### 2.5.1 定位顺序：5 个入口，从“最省事”到“最费劲”

| 顺序 | 入口 | MT 里怎么做 | 适合场景 |
|---|---|---|---|
| ① | **界面文案 → 字符串** | 搜索类型选「**字符串**」，输入 App 界面上看到的字：`尚未授权`、`立即验证`、`已 永 久 授 权`、`今日次数已用完` | 最快。文案唯一 → 直接落到对应页面/类 → 顺藤摸瓜找到校验函数 |
| ② | **入口 Activity → 调用链** | 看 `AndroidManifest.xml` 找 `MAIN/LAUNCHER` 的 Activity → 进这个类的 smali → 看 `onCreate` 调了谁 → 一路跟下去 | 最系统。授权/门禁通常挂在启动链上，从入口顺下去不会迷路 |
| ③ | **类名关键词** | 搜索类型选「**类名**」，关键词：`License`、`Auth`、`Verify`、`Token`、`Activation`、`Vip`、`Pay`、`Key`、`Guard`、`Security` | 类名没混淆时（6.14）一秒命中：`LicenseActivity`、`LicenseHelper`、`LicensedActivity` |
| ④ | **方法名关键词** | 搜索类型选「**方法名**」，关键词：`verify`、`checkLicense`、`isAuthorized`、`hasLicense`、`checkSecurity`、`isVip`、`canRun` | 知道大概调用名时用，会列出所有同名方法及所在类 |
| ⑤ | **协议/请求特征 → 调用者** | 字符串搜 `issue-token`、`verify`、`run-checkin`、`check-run`、`start-run`、`route-pack`、`finish-run`、`authorized`、`serial`、`token`、`sign`、`hmac`；或用「代码」搜 `openConnection` | 混淆包（类名全是 a/b/c，如 6.05）时最有效：字符串不会跟着混淆 |

> 口诀：**先搜字（界面文案），再顺藤（入口 → 调用），后猜名（类名/方法名），遇到混淆就搜协议。**

##### 2.5.2 实战：在 6.14 里 5 分钟定位到授权函数（跟着点）

**路线 A：从界面文案搜（最快，新手先走一遍）**

1. Dex 编辑器++ 打开 `classes3.dex` → 点放大镜 → 搜索类型切到「**字符串**」→ 输入 `立即验证`（授权页按钮文字）→ 搜索。
2. 结果指向 `LicenseActivity` → 点进去 → 方法列表里能看到 `checkLicense()`、`checkUpdateThenEnter()`、`enterMain()`、`showExpiry()`、`renderState()`。
3. 看 `checkLicense()` 的 smali：它启动一个协程，真正的判断在 `LicenseActivity$checkLicense$1` → 再跟到 `LicenseActivity$checkLicense$1$info$1`，里面有一句：
   `invoke-virtual {v0, p1}, Lcom/example/runapp/LicenseHelper;->verifyDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;`
   （寄存器号不同版本可能不同，认准 `LicenseHelper;->verifyDetailed` 这段就行）。
4. 搜索类名 `LicenseHelper` 进类 → 方法列表就是授权全套：`verifyDetailed`、`runCheckinDetailed`、`verify`、`runCheckin`、`issueToken`、`callWithToken`、`getSerial`、`peekToken`…… 到这里就定位完了。
5. 再搜字符串 `已 永 久 授 权` 能看到显示逻辑：`daysLeft < 0` 就显示“永久授权”——这就是为什么我们填 `-1`。

**路线 B：从入口 Activity 顺调用链（最系统）**

1. 点 APK →「查看」→ 点 `AndroidManifest.xml` → 反编译/查看 → 搜 `LAUNCHER`：
   `<activity android:name="com.example.runapp.LicenseActivity">` 的 `<intent-filter>` 里有 `android.intent.action.MAIN` + `android.intent.category.LAUNCHER` → **入口类 = `LicenseActivity`**。
2. Dex 编辑器++ 搜类名 `LicenseActivity` → 点 `onCreate` → 看 smali 里的两个分支：
   - 已同意隐私 → `checkLicense()`；
   - 未同意 → `showConsentDialog()`（同意后同样走 `checkLicense()`）。
3. `checkLicense` →（协程 lambda 类 `LicenseActivity$checkLicense$1$info$1`）→ `LicenseHelper.verifyDetailed` → 命中授权函数。
4. 同思路看 `LicensedActivity`（主页们的基类）：`onCreate` 里也调 `LicenseHelper.verifyDetailed`，失败就 `redirectToLicense()`——这是第二道授权门。

**路线 C：混淆包怎么找（拿 6.05 练手，类名全是 a/b/c）**

1. 6.05 搜类名 `License` 啥也没有，但**字符串还在**：搜索类型「字符串」输入 `issue-token` → 命中 `com.example.runapp.r`（jadx 里叫 C0161r）→ 这就是 6.05 的授权类，`o(Context)`、`m(Context)`、`e(Context,String)`、`j(Context)` 就是授权方法。
2. 搜 `run-checkin` 会命中同一个类；搜 `尚未授权` 命中 `LicenseActivity` 调的协程类 `p`、`o`。
3. 搜类名 `LicenseActivity`（入口 Activity 名一般不改）→ 看它的 `t()` → 跟到 `p` → `o` → 最后落到 `r.o(...)`。

##### 2.5.3 找到之后，怎么确认“这就是授权函数”（三条判据）

| 判据 | 在 MT 里看什么 | 6.14 对应 |
|---|---|---|
| ① 返回类型是“结论” | 方法签名返回值是 `Z`（boolean），或一个带 `authorized`/`getAuthorized` 的类（如 `LicenseInfo`） | `verifyDetailed(...)LicenseInfo;`、`verify(...)Z` |
| ② 它的返回值决定“能不能进下一步” | smali 里调用处有 `if-eqz vX, :xxx` 跳去“留在授权页/弹窗”，或 `iget-boolean ..., LicenseInfo;->authorized:Z` 后分支 | `LicenseActivity` 里 `authorized=true` 才 `enterMain()`；`LicensedActivity` 里 false 就 `redirectToLicense()` |
| ③ 方法内部有“校验动作” | 能看到 `openConnection`/`URL`（联网）、`getSharedPreferences`（读本地 token）、`MessageDigest`/`Mac`（哈希/HMAC）、`equals` 后接分支 | `verifyDetailed` 里有 `api.php`、`issue-token`、`hmacSha256`、`sign` 比对 |

三条都中 = 授权函数。只有 ① 没有 ③（如 `isSuspicious`）= 辅助校验；只有 ③ 没有 ①②（如 `getSerial` 只负责拼 `SN-<android_id>`）= 工具方法，**别改**。

##### 2.5.4 常见误判（别改错地方）

- **`getSerial` / `getFingerprint` / `getLegacyFingerprint`**：只是拼设备号发给服务器，不判断授权 → 不用动。
- **`checkSecurity`**：是“签名/环境”校验（第 ① 关），不是授权；但它失败会把整个 App 锁进 Tamper 页 → 必须改，但改它是“让改过的包能跑”，不是“破解授权”。
- **`finishRun`**：名字像“结算门禁”，实际回调只 `Log.d` 一行 → 改了没用。
- **`RunLimitHelper.check`**：不是授权，是“次数”，但和授权一起卡流程 → 要改它的总出口 `request`。
- **`LicenseActivity` 本身**：改它的 `onCreate` 跳过校验也行，但 `LicensedActivity`（主页基类）还会再验一次 → 不如直接改底层的 `verifyDetailed`（改结论、不改用法）。

##### 2.5.5 “看到现象 → 该搜什么 → 命中谁”对照表（6.14 全部落点）

| 你看到的 / 想找的 | 先用什么搜 | 命中 |
|---|---|---|
| 启动被踢去「检测到重打包」 | 字符串 `检测到重打包`，或类名 `SecurityGuard` | `SecurityGuard.block` ← 被 `DemoRunApp.onCreate` 里的 `SecurityHelper.checkSecurity` 调用 |
| 卡在「尚未授权」页 | 字符串 `尚未授权` / 类名 `LicenseHelper` | `LicenseActivity` → `checkLicense` → `LicenseHelper.verifyDetailed` |
| 主页/选点页弹「今日次数已用完」 | 字符串 `今日次数已用完` | `MainActivity` / `MapSelectionActivity` 的分支 ← 数据来自 `RunLimitHelper$State.allowed` ← `RunLimitHelper.request` |
| 取轨迹失败 / 缺少跑单票据 | 字符串 `缺少跑单票据`、`route-pack` | `SecureChannel.fetchRoutePack` |
| 弹「版本过低 / 功能暂停 / 公告」 | 字符串 `版本过低`、`功能暂停` | `RemoteGuard.apply`、`MainActivity.startRunWithLimit` ← 数据来自 `RemoteConfig.get()` |
| 弹「必须更新」 | 字符串 `必须更新`、`update.php` | `LicenseActivity.checkUpdateThenEnter` → `UpdateHelper.checkUpdate` |
| 服务器地址在哪 | 字符串 `api.php`、`.example.com` | `LicenseHelper`、`RemoteConfig`、`UpdateHelper`、`CrashReporter` |
| 服务器让带什么参数 | 字符串 `issue-token`、`fingerprint`、`cert_fp`、`run_ticket` | `LicenseHelper.issueToken`/`callWithToken`、`RunLimitHelper`、`SecureChannel` |

##### 2.5.6 MT 里定位时的小技巧

1. **先翻译再看**：进类后右上角菜单切「翻译」，smali 变 Java 伪代码，找 `if (authorized)`、`return true` 这类判断比看 smali 快；看懂后再切回 smali 改。
2. **搜索类型别选错**：搜中文文案一定用「字符串」；搜 `verifyDetailed` 这种名字用「方法名」；搜类用「类名」。
3. **认内部类**：`LicenseHelper$LicenseInfo` 这种带 `$` 的是内部类，MT 里会作为 `LicenseHelper` 下面单独一个类显示，点进去能看到 `getAuthorized()` 等字段读取方法。
4. **在 smali 里认调用**：`invoke-virtual {v?, ...}, Lcom/example/runapp/LicenseHelper;->verifyDetailed(...)` 就是“调了它”；`const-string v?, "xxx"` 就是字符串用在这个方法里。
5. **别被合成类干扰**：`$$ExternalSyntheticLambda`、`$1$info$1` 是 Kotlin 编译器/协程生成的，看到 `invokeSuspend` 别慌，里面往往就一句真正的调用，跟进去即可。
6. **找默认值看 `<clinit>`**：例如 `RemoteConfig.DEFAULTS` 的内容，进 `RemoteConfig` 看 `<clinit>`（MT 里可能显示为 static constructor）或搜 `DEFAULTS` 的 `sget-object` 引用。

---

#### 2.6 怎么结合 AI 快速定位（以及 AI 的能与不能）

先自己用一句话描述观察到的现象，再看 AI 的解释有没有多说一步。例如，“按钮变灰了”是观察结果，“网络断开了”只是可能的原因。[第 04 节](#04-读代码时先问什么)讲如何核对一行代码，[第 07 节](#07-怎样核对-ai-的解释)讲如何检查整段回答。

> 先说清楚边界：你直接拿一个 APK 让通用 AI（ChatGPT / Claude / DeepSeek / 豆包等）“帮我破解掉 / 给我破解补丁 / 绕过它的授权”，**大多数会被拒绝，或者只回一段泛泛而谈的科普**。这不是因为你措辞不对，也不是 AI “不会”，而是各家产品对“生成破解补丁 / 绕过授权 / 绕过安全校验”这类请求有策略限制，改措辞、换模型、循环追问通常只是浪费时间。
> 但 AI 在**“读懂代码、生成搜索词、归类候选类、解释 smali、解释报错、写辅助脚本”**这些“定位”环节非常好用。正确姿势是：**别让 AI 写补丁，把“定位”拆成它能干的子任务**——定位清楚了，改哪、改成什么你自己定，最后在 MT 里动手。

##### 2.6.1 人机分工表

| 环节 | AI 可以帮你做 | 必须你自己做（AI 做不了/不该做） |
|---|---|---|
| 找方向 | 给你“该搜哪些类名/方法名/字符串”的关键词清单、定位步骤 | 在 MT 里真的搜、真的点进去看 |
| 看代码 | 解释一段 smali/反编译代码在干嘛、入参出参、分支条件、返回什么 | 判断“这是不是这个 App 的核心门禁”（以 MT 里搜到的事实为准） |
| 归类 | 把类名/方法名清单按“授权 / 次数 / 网络 / 配置 / 更新 / 界面”分组，猜候选 | 点进候选类确认（AI 可能编造类名，**只信 MT 搜出来的**） |
| 理调用链 | 把你贴的几段代码画成“入口 → 校验 → 返回 → 分支”的流程图 | 去 MT 里跟着调用链点一遍验证 |
| 查协议 | 解读请求字段含义、参数大概用途 | 决定哪些结论在客户端被消费、哪些不用管 |
| 写脚本 | 写 Python 批量处理（列类、解包、比对）；写 Frida 日志/调试骨架 | 真正改 APK 的那一步（MT 手动或你自己写脚本） |
| 看报错 | 解释 MT 的 smali 报错、指出要查哪一行 | 回 MT 按提示改好、保存、重测 |
| 改补丁 | ——（不指望它给） | 改哪个方法、改成什么值、签名、装机验证 |

一句话：**AI 当“副驾驶/查资料/读代码的翻译”，方向盘在你手里。**

##### 2.6.2 结合 AI 的 5 步快速定位流水线

**第 1 步：让 AI 出“搜索关键词表”**
把 App 的大概信息（包名可脱敏、语言技术栈、版本、有没有混淆）丢给 AI，让它按「类名 / 方法名 / 字符串 / 代码指令」四类各列 10~15 个关键词（模板 A）。你拿着词表去 MT 的 Dex 编辑器++ 里逐个搜——比盲搜快得多，也能覆盖到你没想到的问法（比如 `isVip`、`entitlement`、`trial`、`quota`、`credit`）。

**第 2 步：让 AI 给“类名清单”分组**
在电脑上用 androguard 把 dex 里所有类名列出来（一条命令，见 2.6.4 脚本），或者 MT 里看包结构，把**只有类名**的清单贴给 AI，让它按功能分组并点名“最可能的授权入口 3 个类 + 理由”（模板 B）。这一步能把几百个类压到五六个候选。

**第 3 步：把候选类的 smali 贴给 AI“只让它解释”**
在 MT 进候选类 → 打开可疑方法 → 复制 smali（**脱敏**后）贴给 AI：“逐行解释它在干嘛、返回什么、哪个分支决定通过”（模板 C）。AI 会把 `if-eqz`、`iget-boolean`、`invoke-*` 翻成人话，你就能判断它是不是“返回授权的结论函数”。遇到协程 / 匿名内部类（`$1$info$1`）看不懂，就把那一段也贴上一起解释。

**第 4 步：把“调用点”贴给 AI 理调用链**
在 MT 用「方法名」搜某个可疑方法（或在类里看 `invoke-*` 引用），把出现在别的类里的调用片段贴给 AI，让它总结“谁调它 → 返回什么 → 不通过会走哪个分支”（模板 D）。这能帮你确认改这个函数能“一处改、多处生效”。

**第 5 步：报错 / 语法问题交给 AI，改由你完成**
在 MT 里替换 smali 保存报错时，把**报错原文 + 你贴的那段**丢给 AI 问原因（模板 E），通常它指出的就是 `.registers` 数、`.end method` 缺失、修饰符不对这类问题。按提示自己改回去，不依赖它出补丁。

##### 2.6.3 可直接复制的提示词模板（模板都写明了“不要给补丁”，更容易得到有用的回复）

<details class="mt-fold"><summary>模板 A · 出关键词表</summary>

```
我在做安卓逆向学习（自己的测试机 + 自己的测试 App），在 MT 管理器的 Dex 编辑器++ 里手工定位代码。
App 情况：包名 com.example.demo，版本 6.14，Kotlin + Java，未加固，类名未混淆，启动页叫 LicenseActivity。
请按「类名 / 方法名 / 字符串 / 代码指令」四类，各列 10~15 个用来定位“授权校验、试用次数限制、远程配置”相关代码的搜索关键词，每个词一句话说明它通常对应什么逻辑。
只要关键词和解释，不要给任何修改或破解补丁。
```

</details>

<details class="mt-fold"><summary>模板 B · 给类名清单分组</summary>

```
下面是一个 APK 反编译出来的类名清单（只有类名，已脱敏）。请按「入口 Activity / 授权 / 次数配额 / 网络与加密 / 远程配置 / 更新 / 安全检测 / 界面」分组，说明每组可能干什么，并指出最可能藏着“授权判断函数”的 3 个类及理由。
（粘贴纯类名清单）
```

</details>


<details class="mt-fold"><summary>模板 C · 只解释 smali</summary>

```
请解释下面这段 smali 方法：它有哪些入参、返回什么类型、每个分支在什么条件下走、在什么情况下返回 true / false。只做代码解释，不要写修改后的代码。
（粘贴一段脱敏 smali）
```

</details>

<details class="mt-fold"><summary>模板 D · 理调用链</summary>

```
下面是从入口页到某个判断函数的几段反编译代码（已脱敏）。请画出“谁调用谁”的链条，并标出每一步“返回什么值决定继续、什么值决定中断/回到授权页”。
（粘贴几段方法代码片段）
```

</details>

<details class="mt-fold"><summary>模板 E · 问报错</summary>

```
我在 MT 管理器里编辑 smali 后保存，报错如下：
<粘贴报错原文>
我改的是这个方法（原样贴在下面）。请分析报错原因，指出应该检查哪一行、哪里不适配，不要给我重写后的方法。
```

</details>

<details class="mt-fold"><summary>模板 F · 写“定位计划”</summary>

```
我要在 MT 管理器里手工定位一个自己测试 App 的授权判断函数。已知：入口 Activity 是 LicenseActivity，授权页按钮文字是“立即验证”，界面还有“今日次数已用完”文案。
请给我一个不超过 8 步的定位计划，每步写清：在 MT 里点哪里、搜索类型选什么、输入什么关键词、看到什么结果算命中、下一步跟什么。
```

</details>

<details class="mt-fold"><summary>模板 G · 帮我写扫描/整理用的小脚本（不涉及修改 APK）</summary>

```
请用 Python + androguard 写一个小脚本：读取一个 APK，列出所有 dex 中包名以 com.example 开头的类名和方法名，按类排序输出到文本文件。只读取不修改。
```

</details>

<details class="mt-fold"><summary>模板 H · Frida 调试日志骨架</summary>

```
这是我自己的测试 App 的两个类和方法签名：
com.example.demo.LicenseHelper#verifyDetailed(Context) -> LicenseHelper$LicenseInfo
com.example.demo.RunLimitHelper#request(Context, String, Function1) -> void
请给一份 Frida 脚本骨架：hook 这些方法并打印入参和返回值用于调试，不改变返回值。
```

</details>

##### 2.6.4 配套：一条命令把“类名清单”导出来喂给 AI

电脑上（本机已有 androguard 环境）可以用下面脚本把 `classes3.dex` 的类名导成 txt，直接贴给 AI 做第 2 步：

```python
# list_classes_for_ai.py —— 只读脚本，不修改任何 APK
import sys
from androguard.core.dex import DEX
path = sys.argv[1]            # 例如 re2/sample/extracted/classes3.dex
out = sys.argv[2]             # 例如 re2/out/classes_for_ai.txt
d = DEX(open(path, "rb").read())
names = sorted(c.get_name().lstrip("L").rstrip(";").replace("/", ".") for c in d.get_classes())
open(out, "w", encoding="utf-8").write("\n".join(names))
print("classes:", len(names), "->", out)
```

```powershell
python list_classes_for_ai.py "re2\sample\extracted\classes3.dex" "re2\out\classes_for_ai.txt"
```

> 把 `classes_for_ai.txt` 里 `com.example` 开头的行筛出来（约 250 行，脱敏成 `com.example` 再到 AI 那里也够用），贴进模板 B。

##### 2.6.5 脱敏：发给 AI 之前把这 5 类信息换掉

| 原文 | 换成 |
|---|---|
| 真实包名 `com.example.runapp` | `com.example.demo` |
| 真实域名 `api.example.com`、`ota.example.com` | `API_HOST`、`OTA_HOST` |
| 序列号 / 设备 ID / token / 密钥 / HMAC secret | `SERIAL`、`TOKEN`、`SECRET` |
| 签名证书哈希、APK 路径、手机号等 | 删除 |
| 整个 APK 或整个 dex 文件 | **不要上传**（公共 AI 不需要、也可能塞不下）；只贴相关方法的片段 |

##### 2.6.6 为什么别跟 AI 较劲“帮我出破解补丁”

- 各家模型对“生成绕过授权/付费校验的成品补丁”普遍有策略限制；你换说法（“研究”“学习”“自用”）要小心——**改写用途来诱导输出本身就不是好用法**，而且通常也拿不到直接能用的东西。
- 就算某次 AI 给了个“补丁”，它也很可能**瞎编类名/方法名/偏移**（模型看不到你手机里的真实 APK，只能根据你贴的内容推断）。**唯一可信的是你在 MT 里搜到、点开、亲眼看到的 smali 和界面行为。**
- 所以最高效的组合是：**AI 负责“缩小范围 + 解释代码 + 查漏补缺 + 修语法报错”，你负责“用 MT 验证每一步、做决定、动手改与验收”。** 本教程第 2.5 节的定位方法 + 这一节的 AI 流水线，配合起来基本覆盖“从零到找到授权函数”的全过程。

---

#### 2.7 怎么自己检查：要改哪里 · 用什么加密 · 服务器验什么

**读这一节时，给结论加上来源。** 写在客户端代码里的内容可以直接引用。设备上发生的事需要运行记录。服务器内部的行为若没有独立证据，只能写成推测。
> 想把检验点“全部找全、一个不漏”，并且拿到 6.14 的 54 条全量清单，看 2.10 节。

> 2.5 教了“按现象找函数”，这一节教**“怎么把'要改哪些地方、用了什么加密、服务器在验什么'检查出来”**——也就是拿到一个没见过的包时，怎么用 MT 里的搜索 + 读 smali，把这三件事逐条核实、写成自己的清单。

##### 2.7.1 先分清三个问题（别混在一起）

| 问题 | 本质 | 主要靠什么查 | 查完的产物 |
|---|---|---|---|
| ① 哪些地方需要改？ | 找出**所有“返回值决定能不能继续”的门禁** | 界面拦截文案 → 反推 `if` 条件 → 条件来源方法 | 「拦截点 → 来源方法 → 改法」清单（2.7.2） |
| ② 用了什么加密？ | 识别代码里的算法/密钥/用途 | 搜算法名与调用点 → 按特征表认 → 看 key/iv 从哪来 | 「算法 → key → 要不要碰」清单（2.7.3） |
| ③ 服务器验什么？ | 从请求字段 + 响应字段倒推服务端逻辑 | 收集所有网络调用点的请求 JSON 字段与响应 `opt*` 字段 | 请求字段表、响应字段表、校验点推断（2.7.4） |

三者关系：**③ 决定门禁在哪（服务端结论），② 决定你绕不绕得开（加密数据），① 决定你最终要改哪几个方法。**

##### 2.7.2 怎么检查“需要改哪里”：四步核对法

**第 1 步：列出所有“拦路”的界面文案，反推它的 if 条件**

1. 把 App 从启动到“用不了”过程中见过的拦截提示都记下来（弹窗、Toast、页面文字）。
2. MT 里 Dex 编辑器++ → 放大镜 → 搜索类型「**字符串**」→ 逐个搜这些文案。
3. 命中后看方法里**哪一行 `const-string` 用了它**，往上看紧跟的 `if-*` 跳转，那个跳转的条件寄存器就是“门禁来源”。

6.14 实测结果（照着做一遍）：

| 界面拦截文案（搜这个） | 命中的位置 | 它依赖的“条件源” | 来源方法 |
|---|---|---|---|
| `检测到重打包` / `疑似重打包` | `SecurityGuard.block`、`DemoRunApp.onCreate` | `checkSecurity(this)` 返回 false | `SecurityHelper.checkSecurity` |
| `尚未授权` / `立即验证` | `LicenseActivity`（`checkLicense` → `showVerifyError` / `renderState`） | `verifyDetailed(...)` 返回的 `LicenseInfo.authorized == false` | `LicenseHelper.verifyDetailed` |
| `今日次数已用完` / `当前无法开始跑步` | `MainActivity.startRunWithLimit`、`MapSelectionActivity.startSimulation…` | `State.allowed == false`（及 `lockedUntil`） | `RunLimitHelper.request` |
| `缺少跑单票据` / `获取轨迹失败` | `SecureChannel.fetchRoutePack`（回调 err）、`MapSelectionActivity` | `fetchRoutePack` 回调传回 `RoutePack == null` + err | `SecureChannel.fetchRoutePack` |
| `功能暂停` | `MainActivity.startRunWithLimit` | `RemoteConfig.get().getFeatureRun() == false` | `RemoteConfig` |
| `版本过低` / `当前版本无法继续使用` | `RemoteGuard.enforceVersion` | `currentVc < cfg.versionCodeMin` | `RemoteConfig.get()`（+ `RemoteGuard.apply`） |
| `必须更新` / `无法继续使用，请更新` | `LicenseActivity.showForceUpdate` | `UpdateHelper.checkUpdate` 回调的 `UpdateInfo.force && versionCode > 157` | `UpdateHelper.checkUpdate` |

> **一个拦截文案一个来源，全部列完 = 门禁清单就出来了。** 这一步只靠搜索，不需要看懂全部代码。

**第 2 步：找全“所有联网的地方”，一个都别漏**

1. 搜索类型选「**代码**」（或对反编译源码 grep），搜 `openConnection`（Java 里是 `new URL(...).openConnection()` 或 `HttpURLConnection`）。
2. 只看包名属于业务包（`com.example.runapp` / `com.example.demo`）的，第三方 SDK（高德、百度、统计）一律跳过。
3. 6.14 里会命中 6 个业务类：

| 类 | 干什么 | 属于门禁吗 | 要不要改 |
|---|---|---|---|
| `LicenseHelper` | `action=issue-token` / `verify` / `run-checkin`（授权） | 是（授权） | 改 `verifyDetailed` / `runCheckinDetailed`（及其布尔包装） |
| `RunLimitHelper` | `check-run` / `start-run`（次数+票据）、`finish-run`（结算） | 次数：是；结算：否 | 改 `request`；`finishRun` 不改（回调只打日志） |
| `SecureChannel` | `route-pack`（取加密轨迹） | 是（开跑取轨迹） | 改 `fetchRoutePack` 为本地生成 |
| `RemoteConfig` | `remote_config.php`（远程配置/强更/功能开关） | 是（可随时锁死） | `get` 恒 DEFAULTS + `loadCached/refresh` 置空 |
| `UpdateHelper` | `update.php`、`changelog.json`（更新） | 是（强制更新弹窗） | 改 `checkUpdate` 回调 null |
| `CrashReporter` | `crash.php`（崩溃/事件上报） | 否（只上报，无返回值影响流程） | 不改 |

**第 3 步：对每个候选点问三个问题，写出“改/不改”判定**

给每个方法画成一行表：

| 方法 | 返回/输出什么 | 谁消费它 | 不通过会怎样 | 改不改 |
|---|---|---|---|---|
| `SecurityHelper.checkSecurity` | `Z` | `DemoRunApp.onCreate` 的 `if` | 全页面被踢 `TamperActivity` | **改**（恒 true） |
| `LicenseHelper.issueToken` / `callWithToken` | `LicenseInfo` | 被 `verifyDetailed` 等内部调用 | 私有内部实现 | 不改（改上层结论即可） |
| `LicenseHelper.verifyDetailed` | `LicenseInfo` | 授权页 + 主页基类 | 停在授权页 | **改** |
| `RunLimitHelper.request` | `State`（经回调） | 主页刷新/开始、选点开始 | 「次数已用完」/没有票据 | **改** |
| `SecureChannel.fetchRoutePack` | `RoutePack`（经回调） | 选点页 `doFetchRoutePack` | 「获取轨迹失败」 | **改** |
| `RemoteConfig.get` | `Config` | 主页、选点页、RemoteGuard、请求默认上限 | 功能被关/被强更 | **改**（返回 DEFAULTS） |
| `RemoteConfig.loadCached/refresh` | 无 | 启动/授权后调用 | 把服务器配置写进 `current` | **改**（置空） |
| `RemoteGuard.apply` | 无 | `MainActivity.onAuthorized` | 弹公告/版本过低 | **改**（置空，双保险） |
| `UpdateHelper.checkUpdate` | `UpdateInfo`（经回调） | `LicenseActivity`、`SettingsActivity` | 「必须更新」弹窗 | **改**（回调 null） |
| `RunLimitHelper.finishRun` | `passed/msg`（经回调） | `RunningActivity` 回调 | 只 `Log.d`，无界面影响 | **不改** |
| `CrashReporter.*` | 无/boolean | 仅上报 | 无 | 不改 |
| `LicenseHelper.getSerial/getFingerprint` | String | 拼请求参数 | 只组数据不判断 | 不改 |

判定规则（背下来）：**返回值被 `if` 或 `when` 用来决定“走/不走”的 → 是门禁；返回值只被拼进日志、请求参数、或纯展示文案（无分支）的 → 不是门禁。**

**第 4 步：查漏——用“拦截点自查表”过一遍**

改完后，按 2.7.2 第 1 步的文案表逐条问：“这条拦截现在还会不会出现？来源函数被我改掉了吗？” 全部答“不会/已改”才算改全。漏一条的典型表现见第 7 节踩坑表（比如只改授权没改 `request` → 授权过了仍弹「今日次数已用完」）。

##### 2.7.3 怎么检查“用了什么加密”：看代码认算法

**第 1 步：先搜算法名和加密 API（MT 搜索类型选「字符串」和「代码」）**

| 在 smali 里搜这些字符串 | 说明 |
|---|---|
| `AES`、`AES/CBC/PKCS5Padding`、`AES/GCM/NoPadding`、`AES/ECB/` | 对称加密（看模式定 CBC/GCM/ECB） |
| `HmacSHA256`、`HmacSHA1` | HMAC 签名 |
| `SHA-256`、`SHA-1`、`MD5` | 哈希摘要（不可逆，不是加密） |
| `SHA256withRSA`、`RSASSA`、`X509EncodedKeySpec`、`PublicKey` | 非对称验签/加密 |
| `Cipher;->getInstance`、`Mac;->getInstance`、`MessageDigest;->getInstance`、`Signature;->getInstance` | 加密 API 调用点（代码搜索） |
| `Base64;->decode` / `Base64;->encode` | 只是编码，**不是加密**（新手最常见误判） |

**第 2 步：按“特征 → 结论”对照，一条一条认**

| 代码里出现 | 结论 | 关键参数在哪看 | 6.14 里对应 |
|---|---|---|---|
| `Cipher.getInstance("AES/CBC/PKCS5Padding")` + `new SecretKeySpec(k,"AES")` + `new IvParameterSpec(iv)` + `cipher.init(2, ...)` + `doFinal(ct)` | AES-CBC 解密（`init` 第一个参数 `0x1`=加密 `0x2`=解密） | `k` 从哪来、`iv` 从哪来、密文从哪来 | `SecureChannel`：`k = SHA-256(token)`（32 字节 → AES-256），`iv`、`cipher` 来自服务器响应 |
| `Mac.getInstance("HmacSHA256")` + `SecretKeySpec(key,"HmacSHA256")` + `update(...)` + `doFinal()`，结果与响应 `sign` 用 `equals` 比 | HMAC-SHA256 验签 | key 是什么、message 由哪几段拼成 | `LicenseHelper`：`HMAC(key=token, data=serial+"｜1｜"+ts)`；`SecureChannel` 还有第二种：`SHA-256(iv‖cipher‖key)` |
| `MessageDigest.getInstance("SHA-256").digest(bytes)` 转 hex 后和常量比 | 证书/数据指纹校验（哈希） | 被哈希的 bytes 是什么 | `SecurityHelper.checkSignature` 比 `a1b2c3d4…9f0e`；密钥派生 `SHA-256(token)` |
| `MessageDigest.getInstance("MD5")` 转 hex | MD5 指纹（弱哈希） | —— | `SecurityHelper.certFingerprintMd5` 随请求上报的 `cert_fp` |
| `Base64.decode/encode` | 编码 | —— | 6.05 的 URL（Base64 后再异或）；`route-pack` 的 `cipher` 字段是 Base64 |
| 循环里 `charAt(i) ^ key.charAt(i % n)` 或 `[i] ^ k` | 异或混淆 | key 字符串/长度 | 6.05 `r.a()`：key=`kail_run_v2_cr_2026_8c4d` 还原出 URL |
| `Signature.getInstance("SHA256withRSA")` + `verify(...)` + 内置 Base64 公钥 | RSA 验签（客户端只验服务器签名） | 公钥、签什么数据 | `RemoteConfig.verifySignature`、`UpdateHelper.verifyUpdateSign` |

**第 3 步：把 key / iv / 密文的“来路”追清楚（三步法）**

以 6.14 的 `SecureChannel` 为例：
1. 找到加密调用点（搜 `AES/CBC/PKCS5Padding`）→ 在 `fetchRoutePack$lambda$1` 里。
2. 看 `cipher.init(...)` 前一行：
   - `SecretKeySpec` 第一个参数 ← 它的上一行是 `MessageDigest.getInstance("SHA-256").digest(token.getBytes())` → **key = SHA-256(token)**，32 字节 = AES-256；
   - `IvParameterSpec` 的参数 ← 来自 `hexToBytes(response.iv)` → **iv 是服务器随包下发的 16 字节**；
   - 密文 ← `Base64.decode(response.cipher)` → Base64 的 `cipher` 字段。
3. 看结果给谁用：解密后 `ByteBuffer.getFloat()` 两两转 `LatLng`，再算 `distance` —— **只是把服务器给的点还原成经纬度**。

**第 4 步：判断“要不要碰这个加密”（结论比算法更重要）**

| 加密数据的用途 | 例子 | 处理方式 |
|---|---|---|
| 服务器把**数据**加密给客户端用（客户端只解密） | `route-pack` 的 `cipher` | **不碰加密**：找“解密后的数据给谁用”（`LocationSimulator` 拿点数组），在那之前用本地数据替换（本例直接把画的点转 `LatLng`） |
| 服务器把**结论**签个名让客户端验（客户端只验签） | `verify` 的 `sign`、`remote_config` 的 RSA 签名 | **不碰签名**：改“验完后的结论”（`verifyDetailed` 直接返回已授权）；或改“还验不验”（`RemoteConfig` 不刷新） |
| 客户端要自己算签名发给服务器、服务器会验 | 如果 `finish-run` 被客户端消费 | 这种最难：要么有密钥/算法完全写在客户端能算，要么就找服务端不校验的点。**本项目 6.14 没有需要客户端自己算并回传签名的拦路点**（`finish-run` 的回 `passed` 只 `Log.d`） |
| 只是编码/混淆（Base64、XOR） | 6.05 的 URL、`cipher` 的 Base64 外壳 | 直接解，不需要密钥 |

一句话：你只需要认得出"这是 AES-CBC / HMAC / SHA-256 / RSA 验签 / Base64 / XOR"分别是什么，然后看数据往哪流——数据只是给客户端用的，就绕开取数函数；结论是被客户端信的，就改结论。

##### 2.7.4 怎么检查“服务器验了什么”：从客户端倒推

**第 1 步：抄请求字段表（请求里发出去什么 = 服务端可能验什么）**


在每个联网方法里找 `new JSONObject().put("key", value)...` 链，把 `key` 列出来。6.14 全部 5 个业务请求：

| 请求（调用处） | `action` | 字段 | 推断服务端在验什么 |
|---|---|---|---|
| `LicenseHelper.issueToken` | `issue-token` | `serial`、`fingerprint`、`fp_legacy`、`cert_fp`、`env_suspicious` | 设备序列号是否在授权白名单；设备指纹是否一致（防换机）；证书指纹是否官方签发（防重打包客户端）；环境是否可疑（调试/Frida） |
| `LicenseHelper.callWithToken` | `verify` / `run-checkin` | 上面全部 + `token`、`ts` | token 是否有效/未过期、时间戳是否在窗口内、设备是否被解绑、授权是否到期 |
| `RunLimitHelper.request` | `check-run` / `start-run` | `serial`、`fingerprint`、`fp_legacy`、`cert_fp` | 按设备算今日已跑次数、是否达上限、是否处于冷却（封禁），返回 `allowed/remaining/limit/locked_until/run_ticket` |
| `SecureChannel.fetchRoutePack` | `route-pack` | 上面 4 个 + `token`、`run_ticket`、`points` | token 是否有效；`run_ticket` 是否是本设备刚领的、未使用、未超次数；然后把点加工/加密后返回 |
| `RunLimitHelper.finishRun` | `finish-run` | `serial`、`fingerprint`、`cert_fp`、`token`、`run_ticket`、`distance`、`duration_ms`、`steps`、`start_lat/lng`、`end_lat/lng` | 票据是否对应本次开跑、是否重复提交、里程/时长/步数/起终点是否合理（配速）→ 回 `passed/msg` |
| `RemoteConfig.refresh` | —— | 请求参数（版本/设备信息） | 返回 RSA 签名的远程配置（版本下限、功能开关、公告） |
| `UpdateHelper.checkUpdate` | —— | 含 `serial` 等 | 返回有没有新版本、是否强制、下载地址与 sha256 |

**第 2 步：抄响应字段表（客户端 `opt*` 读什么 = 服务端会回什么）**

在联网方法里找 `jSONObject.optBoolean/optString/optInt/optLong/optDouble`，按出现顺序抄下来：

- 授权类：`ok`、`msg`、`authorized`、`expire_at`、`days_left`、`token`、`ts`、`sign`
- 次数类：`ok`、`allowed`、`remaining`、`limit`、`locked_until`、`unlock_text`、`msg`、`run_ticket`
- 轨迹类：`ok`、`msg`、`iv`、`cipher`、`sign`、`distance`
- 结算类：`passed`、`msg`

**第 3 步：从“字段 → 客户端怎么用”反推服务端校验强度**

| 客户端怎么用这个字段 | 说明服务端是什么模式 | 你怎么绕 |
|---|---|---|
| 直接当结论用（`authorized` / `allowed` 为 true 就放行） | **服务端发结论，客户端轻信** | 改客户端“结论函数”的返回值（`verifyDetailed`、`request`） |
| 只是校验响应没被篡改（`sign`、`ts` 窗口 ±600s） | 服务端防中间人/重放，**不防你改客户端** | 不用伪造签名——上层已经返回“已授权”后，这段验签代码根本不会执行到 |
| 返回加密数据（`iv/cipher`）才能继续 | 服务端**控制数据** | 不碰解密，本地造数据（`RoutePack`） |
| 客户端上报计算结果、服务端回 `passed`（`finish-run`） | 服务端**最终裁判** | 先看客户端是否消费 `passed`：本例只 `Log.d` → 不管；若它决定界面/发奖，才要处理 |

**第 4 步（可选但最准）：真机抓一次包**

- 电脑开 mitmproxy / Charles，手机 Wi-Fi 代理指向电脑并安装证书；打开 App 看真实请求体与响应体，和你从代码抄的字段表逐一对上。
- 若 HTTPS 抓不到（证书固定等），就从 jadx 源码看端点与字段——本项目代码里明文就有，足够。
- 抓包只用于**验证你的字段表**，不要拿真实 token 去重放（没意义）。

##### 2.7.5 把“三查”合成一张每次都能照做的执行清单

拿到一个新版本，按顺序做完下面 5 步，把结果写成一张小表，就是你的方案：

1. **查协议**：字符串搜 `api.php`、`http`、`action`、`remote_config`、`update.php` → 列出网络调用类 → 抄请求字段表 + 响应 `opt*` 字段表（2.7.4）。
2. **查加密**：字符串/代码搜 `AES`、`Cipher`、`Hmac`、`Signature`、`MessageDigest`、`Base64` → 按 2.7.3 特征表认算法 → 追 key/iv 来路 → 给每个加密点标“碰/不碰”。
3. **查门禁**：按 2.7.2 第 1 步搜界面拦截文案 → 反推 `if` 条件 → 条件来源方法 → 每个候选点填“返回什么/谁消费/不通过会怎样/改不改”。
4. **定方案**：只改“返回结论”的汇聚点；加密结论不碰，数据加密就本地造；服务端只回 `passed` 且客户端只打日志的不改。
5. **查漏**：用 2.7.2 的拦截点自查表逐条确认“这条拦截不会再出现”；改完按第 4~6 节回读、签名、装机验收。

**自测题（检验你有没有真会）**：不用翻 2.7 前面的结论，试着只靠搜索回答：
- 「今日次数已用完」这句文案由哪个类显示？它依赖哪个方法返回的哪个字段？—— 找得到，说明 2.7.2 会了。
- `SecureChannel` 里加密用的 key 是什么？iv 从哪来？为什么不需要去解密它？—— 答得出，说明 2.7.3 会了。
- `check-run` 请求里带没带 `token`？没带的话服务端凭什么认这个设备？—— 答得出，说明 2.7.4 会了。

---

#### 2.8 旧版读码笔记与语法速查

**语法速查**　下表列出七类常见写法。第一次读到这里，可以先去[做逐行练习](#mt-compare)，遇到陌生指令再回来查。

| 类别 | 长什么样（例） | 白话 |
|---|---|---|
| ① 方法框架 | `.method public final checkSecurity(Landroid/content/Context;)Z` … `.end method` | 方法声明：括号里是参数，末尾 `Z` 是返回值类型（`Z`=boolean、`I`=int、`J`=long、`V`=void、`[B`=byte 数组、`Lxxx;`=对象） |
| ② 寄存器 | `.registers 8` / `.locals 8`；`p0`、`v0` | 先认清是静态方法还是实例方法，再按上面的规则数位置。 |
| ③ 常量 | `const/4 v1, 0x1`；`const/16 v2, 0x9`；`const-wide/16 v4, 0x0`；`const-string v2, "2099-12-31"` | 把写在指令里的值存起来。数字、文字和空引用要结合类型来读。 |
| ④ 读写字段 | `iget-boolean v1, v0, LX;->a:Z`；`iput-object …`；`sget-object v0, LX;->INSTANCE:LX;` | `iget/iput` 是读/写**对象**的字段；`sget/sput` 是读/写**静态**字段 |
| ⑤ 调用 | `invoke-virtual {p0, p1}, LX;->j(Landroid/content/Context;)L…q;`；`invoke-static`；`invoke-direct`；`invoke-interface`；`invoke-direct/range {v0 .. v5}, …-><init>(...)V` | 请另一个方法完成一件事。若需要它的结果，紧接着用匹配的指令接收。 |
| ⑥ 流程 | `if-eqz v0, :cond_x`；`if-nez v0, :cond_x`；`goto :goto_x`；`:cond_x` | `if-eqz` = “如果 v0 是 0/false/null 就跳到标签”；`if-nez` = “不是 0 就跳”；`:xxx` 是跳转标签 |
| ⑦ 返回 | `return v0`；`return-object v0`；`return-void` | 分别交回单格普通数值、对象引用，或直接结束。宽数值使用 `return-wide`。 |

**看到一长串类型名时，先认首尾。** `Lcom/example/runapp/LicenseHelper$LicenseInfo;` 以 `L` 开头、以分号结束，整体表示一个类类型。中间的斜杠分隔包路径。美元符号常出现在嵌套类或编译器生成的名字里，单凭它无法确定源码结构。

**调用和返回有方向。** 想象你请朋友做一道算术题。朋友交回答案叫返回，你把答案记下来叫接收。调用方可以放弃结果。如果要记下来，就在调用后紧接着写对应的接收指令。普通单格数值用 `move-result`，对象用 `move-result-object`，宽数值用 `move-result-wide`。返回类型是 `V` 就没有答案可接。

**Java 与 smali 对照表**　每行都是独立例子。表里的加号表示先后两步，省略号代表略去的参数。

| Java 代码 | 对应 smali |
|---|---|
| `return true;` | `const/4 v0, 0x1` 然后 `return v0` |
| `return false;` | `const/4 v0, 0x0` 然后 `return v0` |
| `String s = "abc";` | `const-string v0, "abc"` |
| `X x = new X();` | `new-instance v0, LX;` + `invoke-direct {v0}, LX;-><init>()V` |
| `x.foo(a, b);` | `invoke-virtual {v0, v1, v2}, LX;->foo(II)V` |
| `int n = x.foo();` | `invoke-virtual {v0}, LX;->foo()I` 后接 `move-result v1`。这里的 `I` 表示返回整数，上一行的 `V` 表示没有返回值。 |
| `return x.foo();` | `invoke-virtual {...}, LX;->foo()LX;` + `move-result-object v0` + `return-object v0` |
| `X.foo();`（静态） | `invoke-static {...}, LX;->foo()V` |
| `if (x == null)` 或 `if (!x)` | `if-eqz v0, :label` |
| `if (x != null)` 或 `if (x)` | `if-nez v0, :label` |
| `obj.a = 1;` / `int b = obj.a;` | `iput v1, v0, LX;->a:I` / `iget v1, v0, LX;->a:I` |
| `x = (Y) obj;` | `check-cast v0, LY;` |

##### 2.8.2 拿真代码试读：两段就够（6.14 的 `verifyDetailed` 补丁段）

**这一段是“改完之后”的样子，摩擦力最小，先把它读顺：**

```smali
.method public final verifyDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
    .registers 8

    new-instance v0, Lcom/example/runapp/LicenseHelper$LicenseInfo;

    const/4 v1, 0x1

    const-string v2, "2099-12-31"

    const/4 v3, -0x1

    const/4 v4, 0x0

    const/4 v5, 0x0

    invoke-direct/range {v0 .. v5}, Lcom/example/runapp/LicenseHelper$LicenseInfo;-><init>(ZLjava/lang/String;ILjava/lang/String;Z)V

    return-object v0
.end method
```

**逐句念法**（你自己试着先读一遍，再对答案）：

1. 方法签名：`verifyDetailed`，入参是 `Context`，返回 `LicenseHelper$LicenseInfo` 对象。
2. `.registers 8`：一共 8 个寄存器；实例方法有 1 个入参 → 参数占最后 2 个（`p0`=this、`p1`=Context），剩下 `v0..v5` 6 个临时变量可用来传构造参数。
3. `new-instance v0, …LicenseInfo;` → `v0 = new LicenseInfo()`（此时还没初始化）。
4. `v1=1`、`v2="2099-12-31"`、`v3=-1`、`v4=null`、`v5=0`。
5. `invoke-direct/range {v0 .. v5}, …-><init>(ZLjava/lang/String;ILjava/lang/String;Z)V` → 调构造函数，参数按顺序正好对上刚设的 6 个寄存器：`LicenseInfo(true, "2099-12-31", -1, null, false)`。
6. `return-object v0` → 返回这个对象。

**整段等价 Java 只有一行：**
```java
return new LicenseInfo(true, "2099-12-31", -1, null, false);
```

> 看到没有：**你不需要懂 8 个寄存器，只需要按“类型 + 参数顺序”把 5 个值对上号，就能念出这一行 Java。** 这就是读 smali 的最小能力。

**第二段：带分支的原版 Java（jadx 反编译 `SecurityHelper.checkSecurity` 的大意），练“顺流程”：**

```java
public final boolean checkSecurity(Context context) {
    if (!checkSignature(context)) {                 // 第 1 个判断
        Log.e("SecurityHelper", "APK 签名校验失败 —— 疑似重打包/篡改");
        return false;
    }
    boolean suspicious = false;                     // z = false
    if (isDebuggerAttached()) { suspicious = true; }   // 第 2 个判断
    if (detectFridaPresent()) { suspicious = true; }   // 第 3 个判断
    if (suspicious) { markSuspicious(context); }
    return true;                                    // 走到最后都返回 true
}
```

读法：**从上到下找 `if` 和 `return`**——只有 `checkSignature` 失败才会 `return false`，其余情况最终都 `return true`（这就是为什么补丁只要把方法改成 `return true` 一处就够了）。

##### 2.8.5 可直接复制的 AI 提示词模板（零基础读代码专用）

<details class="mt-fold"><summary>模板 I · smali → 三件套（最常用）</summary>

```
下面是一段 Android smali 代码（来自我自己的测试 App，已脱敏）。我在学 smali，零基础。
请按下面三件事输出：
1) 逐行中文注释；
2) 等价的 Java 伪代码；
3) 三句话总结：这个方法入参是什么、干了什么、什么条件下返回 true/false。
只做解释，不要给修改后的代码。
（粘贴 smali）
```

</details>

<details class="mt-fold"><summary>模板 J · 逐词扫盲（不懂哪个问哪个）</summary>

```
请用“字面意思 + 打个比方”逐词讲清楚下面这些 smali 写法，我零基础：
1) .registers 8 里的寄存器和 p0、p1、v0 分别是什么？怎么数？
2) const/4 v1, 0x1 和 const/4 v3, -0x1 各是什么意思？
3) invoke-direct/range {v0 .. v5}, Lcom/xxx/LicenseInfo;-><init>(ZLjava/lang/String;ILjava/lang/String;Z)V 怎么读？参数怎么和寄存器对应？
4) iget-boolean v1, v0, Lcom/xxx/LicenseInfo;->a:Z 是读什么？if-eqz v1, :cond_x 是什么情况下跳？
5) return-object v0 是返回给谁？
```

</details>

<details class="mt-fold"><summary>模板 K · 让 AI 判断“这是不是门禁 / 工具方法”</summary>

```
背景：我在看一个自己测试用 App 的反编译代码，入口页是 LicenseActivity，界面有「尚未授权」「立即验证」文案。下面是脱敏后的一个方法和它的调用处：
（粘贴方法 + 调用它的 5 行片段）
请回答：它输入什么、返回什么、调用方用返回值做了什么判断、它更像“门禁（决定能否继续）”还是“工具方法”？每句结论请指出你依据的是哪一行。
```

</details>

<details class="mt-fold"><summary>模板 L · Java 反编译代码 → 人话流程</summary>

```
请把下面这段反编译得到的 Java 代码翻成“给零基础看得懂的人话流程”，用『第 1 步…；如果…就…，否则…；最后返回…』的格式；并单独指出：哪一行决定“通过”、哪一行决定“不通过”。
（粘贴 Java 片段）
```

</details>

<details class="mt-fold"><summary>模板 M · 生词表（把一个类里的陌生符号一次清空）</summary>

```
下面这段 smali 里出现了很多我不认识的写法（Intrinsics.checkNotNullParameter、sget-object、iget-object、invoke-virtual、move-result-object、check-cast 等）。
请做一张表格：符号 | 它出现在哪一行 | 白话意思 | 等价 Java 写法 | 以后看到它要留心什么。
（粘贴 smali，最多 40 行）
```

</details>

<details class="mt-fold"><summary>模板 N · 回译自查（防 AI 看错）</summary>

```
我的理解是：“这段代码先检查签名，失败就返回 false；再检查调试器和 Frida，都没问题就返回 true。”
下面是我贴的原始 smali。请对照代码逐条告诉我：我哪句理解对了、哪句错了、错在哪一行；只纠正理解，不要给修改后的代码。
（粘贴 smali）
```

</details>


<details class="mt-fold"><summary>模板 O · 让 AI 出练习题</summary>

```
请根据下面这段 smali，出 3 道“这段代码干什么”的选择题（每题 3 个选项 + 答案 + 解析所在行），帮我检查我是否真的读懂了。不要给修改代码。
```

</details>

##### 2.8.6 读完一段代码，用这 7 条自检（每读一个方法花 30 秒）

- [ ] 方法签名读出来了吗？返回类型是什么？（`Z` 布尔 / `Lxxx;` 对象 / `V` 无返回）
- [ ] 方法有没有 `static`？如果有参数，第一个参数从哪个位置开始？
- [ ] 所有 `return` / `return-object` 分别返回什么值，各自在哪个分支下到达？
- [ ] `if-*` 每个跳转是“满足什么条件跳走、跳到哪”？
- [ ] 调用的方法是否返回值？调用方有没有接收它？
- [ ] 有没有 `const-string` 的提示文案（日志、错误信息）？它暗示这段代码在做什么？
- [ ] 我说的是代码明确写出的事实，还是根据字段名猜出的用途？

#### 2.9 怎么看“要不要动服务器”

关于本地保存和远端同步的区别，见[第 05 节](#05-界面和服务器各能证明什么)。

##### 2.9.1 先问三个问题（30 秒定性）

| 问题 | 如果是“是” | 如果是“否” |
|---|---|---|
| ① 门禁的结论，是客户端拿到后**自己 `if` 判断**就决定了放不放行吗？（如 `authorized`、`allowed`） | **不用动服务器**：改客户端里“返回结论”的函数，让它别再问服务器 | 继续看 ② |
| ② 客户端做下一步，**必须拿服务器返回的数据**吗？（如加密轨迹包、动态内容、服务端签发的凭证） | 看能否**本地生成等效数据**（如本例的轨迹点）；能 → 还是不用动服务器 | 继续看 ③ |
| ③ 你想要的**最终结果必须由服务器承认**吗？（比如成绩/学分由学校后台查、排行榜排名、服务端记账、提现/发奖） | **客户端改不了**——服务器不点头这事就不成立，纯改 APK 到不了你要的结果 | 客户端够用，收工 |

一句话记忆：**“只在本机生效的东西，客户端说了算；要别人（服务器/后台/第三方）承认的东西，服务器说了算。”**

##### 2.9.2 决策流程图（照着走）

```
发现一个门禁方法
   │
   ▼
它的返回值被客户端 if 直接消费，决定「继续 / 拦截」吗？
   ├─ 是 ───────────────► 改客户端（返回“通过”的结论）         —— 不用动服务器
   └─ 否（只是数据/票据/凭证）
          │
          ▼
   客户端拿到它之后，还要拿它去服务器换东西吗？
          ├─ 不要（拿到就直接用/解密后展示）─► 看数据能否本地生成 ─► 能 → 本地生成，不改服务器
          │                                                        └ 不能 → 放弃该功能 或 才轮到“动服务器/找别的路”
          └─ 要（拿票据去换轨迹、去结算）──► 看“被拒”的结果客户端怎么处理：
                    ├─ 只打日志/只展示，不影响继续 ─► 不用管（本例 finish-run）
                    └─ 被拒就卡住流程 ─► 找这个“换”的结果能否本地造（route-pack → 能）；
                                          不能 → 才考虑动服务器或改目标
```

##### 2.9.3 在 MT / 代码里怎么“检查”会不会依赖服务器（三看）

**看 1：数一遍所有联网点**
搜索类型「代码」搜 `openConnection`（或字符串 `http`、`api.php`），把业务包里每个联网类列出来（前面 2.7.2 那张 6 个类的表）。**没联网的类不可能依赖服务器**，这一下就排除大半。

**看 2：对每个联网点问“响应没拿到会怎样”**
看调用它的地方：响应失败时是 `Toast` 后继续、还是 `return` 不进下一步、还是弹窗拦住？——拦住你流程的才需要处理。逐项填：

| 联网点（6.14） | 响应被谁消费 | 拿不到会怎样 | 处理方式 | 动服务器？ |
|---|---|---|---|---|
| `LicenseHelper.verifyDetailed/runCheckin` | 授权页/主页基类的 `if (authorized)` | 停在授权页，进不了主页 | 改客户端结论 | 否 |
| `RunLimitHelper.request` | 主页/选点页的 `if (allowed)` | 弹「次数已用完」、无票据 | 改客户端伪造结论+本地票据 | 否 |
| `SecureChannel.fetchRoutePack` | 选点页 `doFetchRoutePack` 回调 | 弹「获取轨迹失败」不进跑步页 | 客户端本地生成 `RoutePack` | 否 |
| `RemoteConfig.refresh/loadCached` | 全局配置 `current` | 被强更/功能被关 | 客户端恒用内置默认配置 | 否 |
| `UpdateHelper.checkUpdate` | 授权页 `checkUpdateThenEnter` | 弹「必须更新」 | 客户端回调 null | 否 |
| `RunLimitHelper.finishRun` | `RunningActivity` 回调 | **只 `Log.d`**，不影响界面 | 不管 | 否 |
| `CrashReporter.*` | 仅上报 | 无 | 不管 | 否 |

**看 3：断网实测 + 抓包验证“到底谁说了算”**
- 手机开**飞行模式**（或拔网线开热点不开数据），把 App 从启动到你能用的整条路径点一遍。**断网还能走通 = 这条路径的“放行”根本不靠服务器**（或服务器只在后台收数据，你不看它就行）。
- 若断网卡在某一步：回代码看那一步的响应内容是不是“本地也能造”（比如 `route-pack` 解密后就是一串经纬度，坐标本来就来自你画的线 → 能本地造）。
- 有条件抓包（电脑 mitmproxy/Charles）时：看响应字段——是**结论**（`authorized/allowed/passed`）还是**数据**（`cipher`、内容正文、下载地址）。结论 → 客户端改；数据 → 本地能不能造？

##### 2.9.4 什么时候才“必须动服务器”（以及动服务器的现实）

满足下面**任意一条**，纯改客户端就到不了你的目标：

1. **服务器独占的内容**：你要的东西（课程、题库、视频、成绩单）只存在服务器、按授权动态下发，客户端本地没有等效数据。
2. **结果要第三方承认**：比如学校体育后台要收到“这个学生完成了 3 公里”的记录、排行榜要上榜、要发学分/证书——这些记录的裁判在服务器，客户端说“我跑完了”不算数。
3. **客户端必须证明自己没被改**：服务端把关键操作拆成“每步都要带服务端签发的、能验真的凭证”，而且最后一步必须服务端验通过才生效（本 App 还不到这一步：`route-pack` 是数据不是权威凭证，`finish-run` 的结果客户端不消费）。
4. **服务端做了“客户端无权的校验”**：如短信验证码、支付、真人验证、服务端风控——这些不是改一个方法能抹掉的。

现实里“动服务器”通常不是改一行代码，而是**未授权的接口调用/越权/漏洞利用**，属于另一个领域（Web 渗透）并且有过线风险；**本教程给的做法始终是改客户端绕开服务端，而不是去攻击服务器**。真遇到上面 4 种情况，更现实的选择是：换一个本地能闭环的目标功能，或接受那一部分用不了。

##### 2.9.5 用 6.14 把结论落一遍（自测）

- `verify` 的 `sign` 是 `HMAC(token, ...)`，`RemoteConfig` 是 RSA 验签——看起来是“加密/签名保护”，但客户端只是**验**它。改掉上层返回“已授权/不刷新配置”后，这些验签代码根本不会执行 → **不需要破解签名、更不需要动服务器**。
- `route-pack` 是 AES-CBC + HMAC 的加密数据，看似“只有服务器能给”。但数据的内容 = 你画的点；解密后只是 `LatLng` 列表 → **客户端本地造 RoutePack，不碰密文、不动服务器**。
- `finish-run` 服务端会判 `passed`，看起来“服务器权威”——但客户端回调只 `Log.d`，界面不看它 → **不用管**。
- 只有在一种假设下才必须动服务器：比如学校后台要求 App 的服务器回传成绩、而服务器的成绩只认它自己签发的 `run_ticket` 与 `passed`——那本地假票据和 `passed=false` 骗不过学校后台。这时客户端破解只能解决“App 能跑”，解决不了“学校承认”。

##### 2.9.6 一页检查清单（判断“用不用动服务器”）

- [ ] 列出所有联网类（搜 `openConnection`），非联网类先排除。
- [ ] 对每个联网点：响应是“结论”还是“数据”？失败时客户端干嘛（继续/拦住/弹窗/仅日志）？
- [ ] 结论型 → 改客户端结论函数（不动服务器）。
- [ ] 数据型 → 能否本地生成等效数据？能则本地造；不能则放弃该功能或换思路。
- [ ] 仅上报/仅日志 → 不管。
- [ ] 飞行模式全流程点一遍，确认没有“必须服务器点头”的卡点。
- [ ] 最后问自己：**我要的结果，需不需要服务器/后台/别人承认？** 需要 → 改客户端解决不了；不需要 → 客户端说了算。

---

#### 2.10 常见检验怎么处理 · 怎么结合 AI 把检验点找全

这里有三组容易混淆的数字。**14 类**是按用途做的分类，**54 条**是这个样本中整理出的记录，前文的 **14 处**按方法计数。同一类可以对应多条记录，数量相同也不意味着逐项对应。这份清单受样本和分析方法限制。

##### 2.10.1 所有补丁都只是 4 招：先记动作，再谈检验

| 招 | 做法 | 什么时候用 | 6.14 里的例子 |
|---|---|---|---|
| ① 恒真 | 把“返回是否通过”的方法整段改成 `return true`（smali：`const/4 v0, 0x1; return v0`） | 检验的结论是一个 boolean 方法 | `SecurityHelper.checkSecurity`、`LicenseHelper.verify`、`LicenseHelper.runCheckin` |
| ② 恒假 | 整段改成 `return false` | 检验是“有没有发现可疑”型 | `SecurityHelper.isEnvSuspicious`、`SecurityHelper.isSuspicious` |
| ③ 换对象 | 不调原逻辑，直接 `new` 一个“已通过 / 永久”的结果对象返回（或回调给调用方） | 检验返回一个带多个字段的对象，界面只看其中几个字段 | `verifyDetailed` → `new LicenseInfo(true,"2099-12-31",-1,null,false)`；`request` → 回调 `new State(true, 9, 9, 0L, "", null, "LOCAL-TICKET-0001")` |
| ④ 断源 | 方法置空 / 返回内置默认值 / 换成本地数据，让“被检验的输入”根本到不了检验 | 检验依赖外部：服务器、加密包、远程配置、更新 | `RemoteConfig.get` → 恒 `DEFAULTS`，`loadCached/refresh/RemoteGuard.apply` 置空；`UpdateHelper.checkUpdate` → 回调 `null`；`SecureChannel.fetchRoutePack` → 本地用画的点造 `RoutePack` |

口诀（按顺序想）：

> **能改结论就不改判断；能换对象就不逐字段改；能断源就不碰算法；服务器给的数据能本地造，就不去逆加密。**

##### 2.10.2 常见检验 14 类：看到什么特征 → 归哪类 → 怎么处理

| # | 类型 | 代码特征（看到就留意） | 它想拦什么 | 默认动作 | 6.14 对应 |
|---|---|---|---|---|---|
| 1 | 签名 / 证书校验 | `getPackageInfo(..., 64).signatures`、`MessageDigest("SHA-256")`、`EXPECTED_SIGNATURE_SHA256`、`.equals(..., true)` | 重签名、二次打包 | **① 恒真**（改 `checkSignature` 或包住它的 `checkSecurity`；不要动共享的 `EXPECTED_SIGNATURE_SHA256` 常量，更新校验也在用） | `SecurityHelper.checkSignature` / `checkSecurity` |
| 2 | 完整性 / 文件哈希 | `verifyApkSha256`、`verifyUriSha256`、读 `classes.dex`/assets 算哈希 | 改包、改资源 | **④ 断源**（不走到这个流程）或不改（功能已断） | `UpdateHelper.verifyApkSha256` / `verifyApkSigner` / `verifyUriSha256` |
| 3 | 反调试 | `Debug.isDebuggerConnected()`、`/proc/self/status` 里 `TracerPid` | 动态调试 | 被 `checkSecurity` 包着就改外层；单独被调就 **② 恒假** | `SecurityHelper.isDebuggerAttached` |
| 4 | 反注入 / 反 Frida / 反 Xposed | `frida`、`xposed`、`magisk`、`27042` 端口、`/data/local/tmp/`、`linjector` | hook、动态注入 | **② 恒假**（或外层 ①） | `SecurityHelper.detectFridaPresent` |
| 5 | root / 模拟器 / 多开 | `su`、`test-keys`、`ro.debuggable`、`Build.*`、`isEmulator` | 非常规环境 | **② 恒假**；6.14 未检出 | — |
| 6 | 授权 / 许可证 | `license`、`authorized`、`verify`、`verifyDetailed`、`token`、白名单、`LicenseInfo` | 未付费 / 不在白名单的设备 | **③ 换对象**：恒返回“永久已授权” | `LicenseHelper.verifyDetailed` / `runCheckinDetailed` / `verify` / `runCheckin` |
| 7 | 凭证与防重放 | `HmacSHA256`、`sign`、`ts`、`\|now − ts\| > 600`、`token_ts`、nonce | 伪造/重放服务器响应、抓包改包 | 被 ③/① 短路后自然不执行——**别去改 HMAC** | `LicenseHelper.callWithToken` / `hmacSha256` |
| 8 | 配额 / 次数 / 票据 | `allowed`、`remaining`、`limit`、`locked_until`、`unlock_text`、`run_ticket`、`pendingTicket` | 超次数、无票开跑 | **③ 换对象**，且要改在**所有入口汇聚的那个方法** | `RunLimitHelper.request`（`check`/`startRun`/`ensureRunTicket` 都走它） |
| 9 | 加密数据 / 授权内容 | `Cipher.getInstance("AES/CBC/...")`、`Mac.getInstance`、`Signature.getInstance`、`Base64`、`SecretKeySpec` | 不让你看/不让你造数据 | **④ 断源**：数据只是给客户端用 → 本地造等效数据（`fetchRoutePack` 用 `outline` 点造 `RoutePack`）；只有“本地造不出来”才去逆算法 | `SecureChannel` 的 AES+HMAC |
| 10 | 远程配置 / 功能开关 / 公告 | `remote_config`、`feature_run`、`feature_map`、`version_code_min`、`notice`、`blocking` | 服务器随时降级/停功能/弹公告/逼更新 | **④ 断源**：`get()` 恒返回内置 `DEFAULTS` + `loadCached/refresh/apply` 置空 | `RemoteConfig`、`RemoteGuard` |
| 11 | 强制更新 / OTA | `checkUpdate`、`update.php`、`force`、`必须更新`、`setCancelable(false)`、下载后 `sha256+签名` 校验 | 淘汰旧版、阻止旧版继续用 | **④ 断源**：`checkUpdate` 直接回调 `null`（= 没有新版本）；下载安装链自然不走 | `UpdateHelper.checkUpdate` + `LicenseActivity.checkUpdateThenEnter` |
| 12 | 系统权限 / 功能前提 | `checkSelfPermission`、`requestPermissions`、`Settings.Secure`、`setMockLocation`（开发者选项“模拟位置信息应用”） | 不给权限就没法模拟定位/画地图 | **不改**——这是功能必需，改了 App 反而不能用 | `MockLocationService.checkMockPermission`、`RunningActivity.checkMockPermissionHint`、`checkSelfPermission` |
| 13 | 输入 / 身份合法性 | `isValidCoord`、`isValidAndroidId`、`length() < 8`、范围判断 `-90..90` | 防呆、防脏数据 | **不改**——只影响“这一条数据收不收”，不决定放行 | `MapSelectionActivity.isValidCoord`、`LicenseHelper.isValidAndroidId` |
| 14 | 假检验（只记录/只上报） | 回调里只有 `Log.d`、`reportCustom(...)`；返回值没人 `if` | 留证据，不拦你 | **不改**——改了也不影响任何界面 | `RunLimitHelper.finishRun` 的 `passed` 只打日志；`CrashReporter.*` |

##### 2.10.3 一个命中到底是不是“门禁”：三问 + 反例

看到一处可疑调用，别急着改，先问三个问题：

1. **它的返回值/结果对象被 `if` / `optBoolean` / `getAuthorized()` 拿去做分支了吗？**（决定“继续 or 阻断、弹窗、跳转”）
2. **不通过时流程会停吗？**（进不了下一页、`finish()`、被踢 `TamperActivity`、弹出不可取消的对话框）
3. **这个结论是“本地最终信任的结论”吗？**（来自服务器、签名、加密包、远程配置、共享内存标记）

- 三条都是“是” → **门禁**，必须处理。
- 只中 1–3 条里的某一条 → **辅助检验**：通常不用单独改，跟着它服务的那道门禁一起生效或一起失效。
- 一条都不中 → **非门禁**：工具方法（`getSerial`）、展示（`showExpiry`）、上报（`CrashReporter`）、权限（`checkSelfPermission`）、输入校验（`isValidCoord`）。


两个反例，考试常错：

- `RunLimitHelper.finishRun` 回调里的 `passed`：只 `Log.d`，**不是门禁**，改成 `true` 白改。
- `LicenseHelper.verify(Context)`：只是 `verifyDetailed` 的布尔包装，真正页面走的是 `verifyDetailed`；但它是公共 API，**顺带改成 `true` 是保险**，不是主战场。

##### 2.10.4 为什么只搜一种一定漏：检验藏在 5 层

| 层 | 表现 | 6.14 例子 | 只搜的后果 |
|---|---|---|---|
| 直接层 | `if (!checkSecurity(this)) block()` | `DemoRunApp.onCreate` | 一眼可见，但只看到这一处不够 |
| 包装层 | A 调 B，B 调 C，真正干活的是 C | `ensureRunTicket → startRun → request`；`verify → verifyDetailed → issueToken/callWithToken` | 改了 `check` 不改 `request`，其它入口照旧拦 |
| 合成层 | lambda / 协程 / 内部类里才看得见调用 | `LicenseActivity$checkLicense$1$info$1` 里才调 `verifyDetailed`；`SecureChannel$$ExternalSyntheticLambda0`；`MapSelectionActivity$$ExternalSyntheticLambda8` | 搜 `LicenseActivity.java` 搜不到 `verifyDetailed`，以为没校验 |
| 基类层 | 父类 `onCreate` 统一再验一次 | `LicensedActivity.onCreate`：`isBlocked` + `verifyDetailed`，Main/Map/Running/Settings 四个页面全继承 | 只改 `LicenseActivity`，进主页仍被 `redirectToLicense` |
| 远端层 | 本地没有分支，配置/更新由服务器下发 | `RemoteConfig`（`feature_run=false` 停跑、`version_code_min` 逼更）、`UpdateHelper` | 今天能跑，明天被远程锁死 |

##### 2.10.5 八路普查法（漏一路就漏一类）

| 路 | 找什么 | MT 里怎么搜（搜索类型 + 关键词） | 6.14 结果 |
|---|---|---|---|
| ① 入口路 | 谁启动、谁是 Application、页面继承谁 | `AndroidManifest.xml` 搜 `LAUNCHER`、`android:name=".*Application"` | Application=`DemoRunApp`；入口 `LicenseActivity`；4 个页面继承 `LicensedActivity`（它 `onCreate` 统一复核） |
| ② 方法名路 | 名字带检验意味的方法 | 搜索类型「方法名」：`check`、`verify`、`detect`、`isValid`、`enforce`、`guard`、`block`、`ensure`、`validate`、`expire`、`limit`、`allow` | `checkSecurity`、`checkSignature`、`verifyDetailed`、`runCheckinDetailed`、`SecurityGuard.isBlocked/shouldBlock`、`enforceVersion`、`verifyUpdateSign`、`verifyApkSigner`、`verifyApkSha256`、`verifyUriSha256`、`verifySignature`、`isValidCoord`、`isValidAndroidId`、`checkMockPermission(Hint)` |
| ③ 字符串路 | 拦截文案 + 协议 action + 特征路径 | 搜索类型「字符串」：`重打包`、`尚未授权`、`已 永 久 授 权`、`次数已用完`、`缺少跑单票据`、`版本过低`、`必须更新`、`功能暂停`、`暂时关闭`、`获取轨迹失败`；`issue-token`、`run-checkin`、`check-run`、`start-run`、`route-pack`、`finish-run`、`remote_config`、`update.php`；`frida`、`TracerPid`、`27042`、`env_suspicious` | 所有页面级提示、全部协议 action、全部反调试特征串 |
| ④ 网络路 | 每个联网点逐条归因 | 搜索类型「代码」：`openConnection`（或 `HttpURLConnection`、`OkHttp`、`Retrofit`、`URL(`） | 业务联网类 6 个：`LicenseHelper`（`api.php`）、`RunLimitHelper`（`api.php`）、`SecureChannel`（`api.php`）、`RemoteConfig`（`remote_config.php`）、`UpdateHelper`（`update.php` / `changelog.json`）、`CrashReporter`（`crash.php`）；另 `LegalActivity` 打开网页，非门禁 |
| ⑤ 加密路 | 算法、key、iv、验签 | 搜索类型「代码」：`Cipher`、`Mac`、`MessageDigest`、`Signature`、`SecretKeySpec`、`IvParameterSpec`、`Base64` | `LicenseHelper`（SHA-256、HmacSHA256）、`SecureChannel`（SHA-256→key、HmacSHA256、AES/CBC/PKCS5Padding）、`RemoteConfig`（SHA256withRSA、Base64）、`UpdateHelper`（SHA256withRSA、SHA-256、X.509）、`SecurityHelper`（MD5 证书指纹、SHA-256 签名）、`DeviceIdentity`（SHA-256） |
| ⑥ 系统 API 路 | 读包信息、调试、执行命令、系统开关 | 搜索类型「代码」：`getPackageInfo`、`isDebuggerConnected`、`Runtime.exec`、`isFromMockProvider`、`Settings.Secure`、`checkSelfPermission`、`Build.` | 见 2.10.8 的 A 组（签名/环境）与 H 组（权限/功能） |
| ⑦ 标志 / 存储路 | 每个 prefs 的 key：谁写、谁读、是否上报 | 搜索类型「字符串」：`getSharedPreferences`（或直接搜 prefs 名） | `campus_run_prefs`：`consent_agreed`、`env_suspicious`、`env_suspicious_at`、`speed_ms`；`license`：`token`、`token_ts`、`expire_at`、`days_left`；`remote_config`：缓存配置；`remote_guard`：`seen_<公告id>` |
| ⑧ 后果反向路 | 先找“阻断/跳转/弹窗/退出”，再反推 if 和数据源 | 搜索类型「字符串/代码」：`TamperActivity`、`redirectToLicense`、`showForceUpdate`、`setCancelable`、`finish()`、`System.exit`、`拒绝`、`失败`、`已用完`、`Toast` | 反向得到每条提示背后的方法（2.10.8 的“后果”列），比正向搜更不容易漏 |
| ⑨ 原生 / 资产路（可选） | so、JNI、assets 里的自定义配置 | 解压 APK 看 `lib/`、`assets/`；搜 `System.loadLibrary`、`native `；MT 看 `lib/arm64-v8a/` | 6.14：应用层无 `System.loadLibrary` / `native` 方法（0 命中），so 全是高德/定位 SDK，assets 无自定义校验配置 → 无需处理 |

> 为什么 ⑧ 必须做：前 7 路是“从代码找检验”，⑧ 是“从你实际看到的现象找代码”。**凡是能弹出来/能跳走的后果，一定有一个 `if` 在决定它；那个 `if` 的数据源就是检验点。** 前 7 路漏掉的，⑧ 通常能补回来。

##### 2.10.6 一条命令先跑出候选池：`find_all_checks.py`

工具在项目根目录：`find_all_checks.py`（Python 3 标准库，只读，不改被扫文件；`.java`（jadx）和 `.smali`（baksmali / MT 导出）都能扫）。它把 2.10.2 的 14 类特征 + 2.10.5 的后果/文案，固化成 **9 大类 29 条规则**，输出「类别 → 规则 → 文件:行 → 代码片段」。

```powershell
$py = "python"
# Java 反编译源码（首选，命中少、好读）
& $py find_all_checks.py "re2\jadx_out\sources" --pkg com.example --out re2\out\checks_614_java.md --tsv re2\out\checks_614_java.tsv --methods-out re2\out\methods_614.txt
# smali（没有 jadx 时用；命中数约为 Java 的 2~3 倍，因为一条调用拆成多行）
& $py find_all_checks.py "re2\smali_src3" --pkg com.example --ext .smali --out re2\out\checks_614_smali.md --tsv re2\out\checks_614_smali.tsv
# 新包怎么用：jadx 先反编译，再把 sources 目录给脚本
& $py find_all_checks.py "re2\jadx_out\sources" --pkg com.example --out re2\out\checks_614_java.md
```

已实测输出（6.14）：

| 扫描对象 | 文件数 | 命中条数 | 涉及文件 | 各类分布（A/B/C/D/E/F/G/H/I） | 附带产出 |
|---|---:|---:|---:|---|---|
| `re2/jadx_out/sources`（Java） | 41 | 730 | 27 | 57 / 20 / 118 / 113 / 210 / 48 / 41 / 26 / 97 | 方法签名清单 849 条（`methods_614.txt`） |
| `re2/smali_src3`（smali） | 238 | 2138 | 87 | 74 / 34 / 287 / 414 / 950 / 119 / 102 / 27 / 131 | — |

怎么读这份报告：

- **先看汇总**：哪一类命中异常多（比如 E 类 210 条），说明那一块（远程配置/更新）是重点，要优先逐条归因。
- **再看位置**：同一文件命中几十条是正常的（一个类里反复用 `RemoteConfig.get()`）；要盯的是「**命中落在哪些以前没注意的文件**」——6.14 第一次跑就会看到 `UpdateHelper`、`RemoteConfig`、`RemoteGuard`、`CrashReporter` 全都浮出来。
- **命中 ≠ 门禁**：它只是候选池。脚本不做判断，判断按 2.10.3 三问来。
- **想加规则**：打开脚本，在 `RULES` 末尾按 `("X9", "X", "说明", "Java正则", "smali正则")` 加一行即可；正则写错启动时会直接报错提示规则号。
- **`--methods-out`**：得到「类名 + 方法(参数)」清单（849 条），和 `list_classes_for_ai.py` 的类名清单一起喂给 AI，让它先圈出“名字像检验”的方法，再回 MT 核对。

> 也可以不跑脚本：2.10.5 的八路搜索在 MT 里同样能人工做完。脚本的价值是「**同一个标准、每次都一样、不靠记性**」——换了新版，重跑一遍就有对照。

##### 2.10.7 结合 AI 把“所有”找全：5 步流水线

> 先明确 AI 在找检验点这件事里的边界：AI **看不到你的 APK**，你给它什么它只能分析什么；它可能编类名、方法名，也可能漏掉合成类。正确姿势不是“让 AI 找所有”，而是“**你负责原料与复核，AI 负责机械分诊与唱反调**”。

```
候选池（脚本TSV + MT 八路搜索）
   │
   ├─ 1 让 AI 出「检索计划」（模板 P） ──► 回 MT 执行，把漏搜的补进候选池
   ├─ 2 让 AI 做「分诊表」（模板 Q）   ──► 得到 54 条初表：类别 / 是否门禁 / 依据 / 动作
   ├─ 3 让 AI 做「查漏审计」（模板 R） ──► 找“没被解释的拦截文案/后果/prefs key”
   ├─ 4 让 AI 做「红队位点」（模板 S） ──► 找“作者下次会加在哪 / 我现在最脆弱处”
   └─ 5 真机验收 + 现象定位（模板 T）  ──► 每个提示、每个异常都能映射回 类.方法
```

| 步骤 | 你要做的 | AI 要做的 | 产出 |
|---|---|---|---|
| 0 备料 | 跑 `find_all_checks.py`，导出 TSV / 方法清单；**脱敏**（包名→`com.example.demo`、域名→`API_HOST`、serial/token/密钥/证书哈希删掉、整包不上传） | — | 候选池 + 素材 |
| 1 检索计划（P） | 把已知界面文案、协议串、类名贴给 AI，按它给的清单回 MT 逐条搜 | 按 8 类列 MT 可执行的搜索词（搜索类型 / 关键词 / 要确认什么 / 命中后看哪） | 补全后的候选池 |
| 2 分诊（Q） | 把 TSV 分批（每次 20~30 行）贴给 AI，要求逐行输出表格 | 每条给：类别 / 是否门禁 / 引用代码依据 / 建议动作（①~④或“不改”） | 检验点初表 |
| 3 查漏审计（R） | 把「改动清单 + 全部拦截文案 + 全部联网点 + 初表」贴给 AI | 找矛盾：哪些后果还没解释、哪些文案补丁后还能弹、哪些 prefs key / 上报事件来源不明 | 疑点核对清单 |
| 4 红队位点（S） | 把防护结构和你的改动贴给 AI（**要它只谈位置与思路，不要补丁**） | 作者下一个版本最可能加在哪、你哪条改动最脆弱、该提前搜什么词 | 下一版预案 |
| 5 验收（T） | 飞行模式全流程；每条拦截文案对照；`logcat` 关键字；把异常现象/堆栈贴给 AI | 把现象映射到 `类.方法` + 触发条件 + 回 MT 搜什么词验证 | 验收记录 + 补漏 |

**三条铁律（不遵守，AI 只会给你漂亮的废话）**

1. **一次只给一类材料**：要么给“候选表 + 分类规则”，要么给“一段代码 + 问题”；不要把几千行源码整坨丢过去。
2. **每条结论必须带依据**：要求 AI 写“依据片段里的哪个词/哪一行”，没依据的标 `UNKNOWN`；**禁止它编类名**。
3. **AI 给的是候选，MT 里点开确认过才算数**。三份清单交叉核对：**脚本 TSV ↔ AI 分诊表 ↔ 真机实际弹过的文案**，三者差集就是漏点。

###### 模板 P —— 让 AI 给出“八路检索计划”

```text
你是 Android 逆向定位助手。我在用 MT 管理器分析一个 APK，类名（未混淆/已混淆：____），
无法把整个 APK 发给你。请按下面 8 类检验点，给我一份在 MT 里可以照着执行的搜索清单：
①签名/完整性 ②运行环境/反调试/反Frida ③授权 ④次数/配额/票据
⑤远程配置/强制更新 ⑥轨迹包/加密验签 ⑦上报 ⑧阻断动作/拦截文案
已知界面文案：<贴你看到的提示>；已知协议字符串：<贴>；已知类名/方法名：<贴>。
输出格式（表格）：搜索类型(类名/方法名/字符串/代码) | 关键词 | 要确认什么 | 命中后往哪看。
要求：只给定位用的搜索词与阅读顺序，不要写修改方案、不要给补丁、不要猜没出现过的类名；不确定的标“待确认”。
```

###### 模板 Q —— 让 AI 把候选池分诊成“是否门禁 + 怎么处理”

```text
下面是我用脚本扫出来的候选检验点（TSV：类别/规则/说明/文件/行/代码片段）。
请逐条分诊，输出表格：编号 | 类别(A签名 B环境 C授权 D次数 E配置更新 F轨迹加密 G上报 H功能权限 I后果) |
是否门禁(是/否/UNKNOWN) | 判定依据(引用片段里的关键词) |
建议动作(①恒真 ②恒假 ③换对象 ④断源 / 不改-上游已短路 / 不改-非门禁 / 不改-功能必需) | 备注。
规则：不知道就写 UNKNOWN，禁止编造类名或方法名；只做分类与建议，不要写 smali 或代码。
<贴 TSV 前 25 行，分批贴>
```

###### 模板 R —— 让 AI 做“查漏审计”（专治“以为找全了”）

```text
我做了一个旧版 APK 的绕过，改动清单如下：<贴 7 条补丁一句话>。
我能看到的全部拦截文案/后果：<贴清单>。全部联网点：<贴清单>。全部 prefs key：<贴清单>。
请审计并输出表格：疑点 | 为什么怀疑 | 建议回哪个类/方法核对。
重点回答：
1) 哪些拦截文案/弹窗，在我改动之后仍有可能被触发？对应哪条改动没覆盖？
2) 哪些“后果”（弹窗/跳转/退出/不可取消/Toast）的触发条件还没被我解释？
3) 哪些 prefs key 或上报事件的“谁写、谁读、影响什么”还不清楚？
只给核对清单，不要写修改代码或补丁。
```

###### 模板 S —— 让 AI 当“红队”找下一版会加在哪

```text
（不写任何攻击代码，只做位置分析）站在这个 App 作者的角度：如果下个版本要堵住我现在的改法，
最可能新增或加固哪些检查点？
背景（已脱敏）：现有防护 = 启动时签名+反调试/反Frida；授权 verifyDetailed + HMAC 响应；
次数/票据 request + run_ticket；加密轨迹包 route-pack（AES-CBC+HMAC）；远程配置（RSA 验签）；强制更新（update.php+RSA+APK sha256/签名）。
我的改动：<贴 7 条>。
输出：1) 最可能新增的 5 个检查点（放在哪个流程、验什么、失败后果）；
2) 我这 7 条里最脆弱的 3 条及原因；3) 我该去 MT 搜什么关键词提前确认。
只讨论位置与思路，不要给补丁或修改后的代码。
```

###### 模板 T —— 现象 → 类/方法（验收时用）

```text
现象：<例如：点「开始」弹「XXX」/ 启动后停在授权页 / logcat 第一行是 …>
我改过的地方：<贴改动清单>。相关片段（已脱敏）：<贴出现该文案的类，或 logcat 堆栈>。
请把现象映射到最可能的 类.方法 与触发条件，按可能性从高到低排序，
并告诉我回 MT 搜哪个字符串能验证。不要写修复代码；不确定标 UNKNOWN。
```


<span id="2108-614-全量检验点清单54-条脚本扫--人工逐条核实" class="mt-old-link"></span>

##### 2.10.8 本次样本的 54 条观察记录

统计口径：`A 启动/完整性 10` + `B 授权 9` + `C 次数/票据 7` + `D 轨迹包 4` + `E 远程配置/强更 8` + `F 更新 6` + `G 上报 2` + `H 功能/权限 8` = **54 条**。其中真正需要动手的是 **7 个类 14 个方法**（2.10.1 的 ①②③④），其余检验点要么被这 14 处短路后不再执行，要么本来就不该改（H 组、只上报、只展示）。

###### A 组：启动与完整性（10 条）

| 编号 | 位置 | 检验 / 不改的后果 | 成品里的处理 |
|---|---|---|---|
| A01 | `DemoRunApp.onCreate` | 调 `checkSecurity`，false → `Log.e` + `SecurityGuard.block` + `return`（地图/配置/上报全不初始化） | 不改；由 A02 恒真通过 |
| A02 | `SecurityHelper.checkSecurity` | `checkSignature` 不过直接 false；调试器/Frida 命中则 `markSuspicious`（仍返回 true） | **① 恒真**（总闸） |
| A03 | `SecurityHelper.checkSignature` | `getPackageInfo(pkg,64).signatures` → SHA-256 → 与 `EXPECTED_SIGNATURE_SHA256`（`a1b2c3d4…9f0e`）忽略大小写比较 | 不再执行（被 A02 短路）；单改就整段 `return true` |
| A04 | `SecurityHelper.isDebuggerAttached` | `Debug.isDebuggerConnected()` 或 `/proc/self/status` 的 `TracerPid != 0` | 不再执行 |
| A05 | `SecurityHelper.detectFridaPresent` | 7 个 frida/注入器路径存在，或 `127.0.0.1:27042` 可连 | 不再执行 |
| A06 | `SecurityHelper.markSuspicious` | 写 `campus_run_prefs` 的 `env_suspicious`/`env_suspicious_at`，并 `CrashReporter.reportCustom("env_suspicious", …)` | 不再执行 |
| A07 | `SecurityHelper.isEnvSuspicious` | 24 小时内标记有效 → 随 `issue-token`/`verify`/`run-checkin` 请求上报 `env_suspicious` | **② 恒假** |
| A08 | `SecurityHelper.isSuspicious` | `!checkSignature \|\| 调试器 \|\| Frida` 三合一 | **② 恒假**（保险） |
| A09 | `SecurityGuard.block/isBlocked` + `LicensedActivity.onCreate` | `block()` 给 Application 挂生命周期回调：任何 Activity 创建都被跳到 `TamperActivity` 并 `finish`；`isBlocked()` 再拦一次 | 不改；A02 恒真后永不触发 |
| A10 | `SecurityHelper.certFingerprintMd5` / `currentSignatureSha256` | 读证书 MD5/SHA-256，供请求字段 `cert_fp` 与展示用 | 不改（工具方法，不是门禁） |

###### B 组：授权 / 许可（9 条）

| 编号 | 位置 | 检验 / 不改的后果 | 成品里的处理 |
|---|---|---|---|
| B01 | `LicenseActivity.checkLicense` → `LicenseActivity$checkLicense$1$info$1` → `LicenseHelper.verifyDetailed` | `authorized=false` → 显示「⚠ 尚未授权：请把上方序列号发给管理员，添加后再点「立即验证」」，**永远不 `enterMain()`** | **③ 换对象**（B04） |
| B02 | `LicenseHelper.issueToken`（action=`issue-token`） | 无 token 时发 `serial`/`fingerprint`/`fp_legacy`/`version`；回包 `token` 为空或过短 → `"令牌异常"`；`authorized=false` → `"未授权或已过期"`；网络错 → `"网络异常"` | 不再执行（B04 短路） |
| B03 | `LicenseHelper.callWithToken`（`verify` / `run-checkin`） | 发 `serial/fingerprint/fp_legacy/env_suspicious/token/ts/cert_fp`；缺 `sign`/`ts` → `"响应缺少 sign/ts 字段，拒绝"`（并上报 `resp_sign_missing`）；`\|now(秒) − ts\| > 600` → `"响应过期"`；`HMAC-SHA256(key=token, data=serial\|1\|ts)` 比对不过 → `"响应验签失败"`；token 新鲜期 240 秒，过期重发 `issue-token` | 不再执行 |
| B04 | `LicenseHelper.verifyDetailed` / `runCheckinDetailed` | 授权总入口（授权页 + 所有 `LicensedActivity` 页面都调） | **③ 换对象**：`new LicenseInfo(true,"2099-12-31",-1,null,false)`（`daysLeft<0` 显示「已 永 久 授 权 / 永久有效」） |
| B05 | `LicenseHelper.verify` / `runCheckin` | 布尔包装：调 `*Detailed` 后返回 `authorized`（`runCheckin` 还要求非网络错误） | **① 恒真**（保险） |
| B06 | `LicensedActivity.onCreate` | `SecurityGuard.isBlocked()` → `TamperActivity`；否则 `verifyDetailed`（`SessionState` 会话内只验一次），未授权 → `redirectToLicense()`；Main/Map/Running/Settings 四页都继承它 | 不改；A02 + B04 已解决 |
| B07 | `LicenseHelper.cachedInfo` | 授权失败时读 prefs `license` 的 `expire_at`/`days_left`，判断是否 expired 再决定跳授权页 | 不改（走不到） |
| B08 | `LicenseActivity.showVerifyError` / `showExpiry` | 只渲染提示文字与「已 永 久 授 权」 | 不改（纯展示） |
| B09 | `LicenseHelper.getSerial` / `effectiveDeviceId` / `getFingerprint` / `isValidAndroidId` | 生成 `SN-<android_id>` 序列号；`isValidAndroidId` 校验 8 位以上 hex 且非 `0`/`null`/`unknown` | 不改（身份工具） |

###### C 组：次数 / 配额 / 票据（7 条）

| 编号 | 位置 | 检验 / 不改的后果 | 成品里的处理 |
|---|---|---|---|
| C01 | `MainActivity.onResume` → `RunLimitHelper.check` | 刷新「今日剩余 x / y 次」；`lockedUntil` 在未来时显示「今日次数已用完，xx 后解锁」 | 由 C05 解决 |
| C02 | `MainActivity.startRunWithLimit` | `RemoteConfig.get().getFeatureRun()==false` → 弹「功能暂停 / 跑步功能暂时关闭，请稍后再试」并 `return` | 由 E04（`get→DEFAULTS`，`featureRun=true`）解决 |
| C03 | `MainActivity.startRunWithLimit$lambda$8` | `state==null` → Toast「网络异常，请联网后重试」；`!allowed && lockedUntil>0` → 弹「次数已用完」；`!allowed` → 弹「当前无法开始跑步」；否则进选点页 | 由 C05 解决 |
| C04 | `MapSelectionActivity.startSimulation` → `ensureRunTicket` | 无挂起票据就 `startRun→request("start-run")`；`allowed=false` 弹「次数已用完」，不拿 `runTicket` 就不进跑步页 | 由 C05 解决 |
| C05 | `RunLimitHelper.request`（action=`check-run` / `start-run`） | 统一出口；JSON 读 `ok/allowed/remaining/limit/locked_until/unlock_text/msg/run_ticket`；异常时回调 `null` → 页面提示「网络异常」 | **③ 换对象**：直接回调 `State(true, 9, 9, 0L, "", null, "LOCAL-TICKET-0001")`（`check/startRun/ensureRunTicket` 三入口全覆盖） |
| C06 | `RunLimitHelper.finishRun`（action=`finish-run`） | 结束跑步上报；token 或 ticket 空 → 日志 `"缺少令牌或票据"`；回包 `passed` **只 `Log.d`**，不改界面、不拦流程 | 不改（假检验） |
| C07 | `RunningActivity` 结束判定 | `elapsedDistance<50 \|\| 时长<5000ms \|\| runTicket 为空` → 不调 `finishRun`（只影响是否上报） | 不改 |

###### D 组：轨迹包（4 条）

| 编号 | 位置 | 检验 / 不改的后果 | 成品里的处理 |
|---|---|---|---|
| D01 | `SecureChannel.fetchRoutePack` 入口 | 点数 `<2` → `"轨迹太短"`；`runTicket` 空 → `"缺少跑单票据，请返回首页重新开始"`；`peekToken` 空 → `"无令牌，请重新授权"` | **④ 断源**：整段换成本地构造（保留 `<2` 点判断），不再看 ticket/token |
| D02 | route-pack 响应分支 | `ok=false` → 服务端 msg；`iv`/`cipher` 空 → `"轨迹包格式错误"`；`sign` 空 → `"轨迹包校验缺失"` + 上报 `route_sign_missing`；HMAC 不符（或备用 `SHA-256(iv‖cipher‖key)` 不符）→ `"轨迹包校验失败"` + 上报 `route_sign_bad` | 不再执行 |
| D03 | 解密与解包 | key=`SHA-256(token)`；`AES/CBC/PKCS5Padding`、`iv=hex(iv)`；解密后长度不是 8 的倍数 → `"轨迹数据损坏"`；有效点 `<2` → `"轨迹点不足"` | 不再执行 |
| D04 | 轨迹点范围校验 | 纬度不在 `[-90,90]` 或经度不在 `[-180,180]` 的点被丢弃 | 不再执行（本地直接转画出的 `Pair<纬度,经度>`） |

###### E 组：远程配置 / 强制更新（8 条）

| 编号 | 位置 | 检验 / 不改的后果 | 成品里的处理 |
|---|---|---|---|
| E01 | `RemoteConfig.refresh`（`remote_config.php`） | `verifySignature` 不过 → 日志 `"SIGNATURE INVALID — 拒绝应用配置"`（保留旧配置）；过了就 `parse` 并写缓存 `remote_config` | **④ 断源**：空方法 |
| E02 | `RemoteConfig.verifySignature` | `SHA256withRSA` + 内置公钥验签 | 不再执行 |
| E03 | `RemoteConfig.loadCached` | 读 prefs `remote_config` 缓存覆盖 `current`（上次存过“停功能/强更”就一直生效） | **④ 断源**：空方法 |
| E04 | `RemoteConfig.get` | 返回 `current ?: DEFAULTS`（服务器的“遥控器”） | **④ 断源**：恒 `DEFAULTS`（`versionCodeMin=0`、`featureRun/featureMap=true`、`notice=null`、`runDailyLimit=0`） |
| E05 | `RemoteGuard.apply` | `showNotice`（公告，`blocking=true` 时不可取消）+ `enforceVersion` | **④ 断源**：空方法 |
| E06 | `RemoteGuard.enforceVersion` | `versionCodeMin>0` 且 `versionUrl` 非空、当前 versionCode 低于它、域名属于 `ota.example.com`、`versionSha256` 非空 → 弹不可取消「版本过低 / 当前版本无法继续使用，请更新到最新版本。」 | 不再执行 |
| E07 | `RemoteGuard.startDownload` → `ensureAppReceiver` → `UpdateHelper.installFromUri` | 强更下载完成 → 校验 sha256+签名，失败日志 `"force install REFUSED"` + 上报 `force_install_rejected` | 不再执行 |
| E08 | 配置消费点：`MainActivity`（`featureRun`、`tipsText`）、`MapSelectionActivity`（`featureMap`→「地图功能暂时关闭」+`finish`、`speedPresets`）、`RunLimitHelper`（`runDailyLimit`） | 服务器开关生效点 | 不改；E04 恒 `DEFAULTS` 后全部是安全值 |

###### F 组：更新 / OTA（6 条）

| 编号 | 位置 | 检验 / 不改的后果 | 成品里的处理 |
|---|---|---|---|
| F01 | `LicenseActivity.checkUpdateThenEnter` | `url` 非空且 `versionCode>当前` 且 `force` → `showForceUpdate` 弹不可取消「必须更新 vX」（拦返回键、点外部不关），**挡住 `enterMain()`** | **④ 断源**：F02 恒回调 `null` → 直接 `enterMain()` |
| F02 | `UpdateHelper.checkUpdate`（`update.php?serial=…`） | 请求 → `verifyUpdateSign`（RSA）→ `isTrustedUpdateUrl` → 版本比较 → 回调 `UpdateInfo` | **④ 断源**：直接回调 `null` |
| F03 | `UpdateHelper.verifyUpdateSign` / `isTrustedUpdateUrl` | `SHA256withRSA` 验签；URL 必须是 `ota.example.com` | 不再执行 |
| F04 | `UpdateHelper.verifyApkSha256` / `verifyApkSigner` / `verifyUriSha256` | 装更新包前：sha256 匹配 + 新包签名证书 SHA-256 == 原证书（`a1b2c3d4…9f0e`），不符拒装、Toast「安装包校验失败，请重试」 | 不再执行 |
| F05 | `UpdateHelper.fetchChangelog` + `ChangelogActivity` | `changelog.json` + `verifyUriSha256`，只展示更新日志 | 不改（非门禁） |
| F06 | `SettingsActivity.checkForUpdate` | 手动点「检查更新」→ `checkUpdate`；`null` 时只提示，不拦任何流程 | 不改 |

###### G 组：上报 / 遥测（2 条）

| 编号 | 位置 | 检验 / 不改的后果 | 成品里的处理 |
|---|---|---|---|
| G01 | `CrashReporter`（`crash.php`） | 崩溃、启动、自定义事件上报；回调都不参与分支 | 不改（假检验；断网即可） |
| G02 | 安全事件上报点 | `env_suspicious`（A06）、`resp_sign_missing`（B03）、`route_sign_missing`/`route_sign_bad`（D02）、`force_sha_missing`/`force_install_rejected`（E07） | 均在上游短路后不再触发 |

###### H 组：功能 / 系统权限（8 条，全部不改）

| 编号 | 位置 | 是什么 | 为什么不是门禁 / 不改 |
|---|---|---|---|
| H01 | `ConsentDialog` / `isPrivacyAgreed` | 首次启动隐私同意弹窗 | 用户点一次同意即可，不影响后续 |
| H02 | `checkSelfPermission` / `requestPermissions`（定位） | 定位运行时权限 | 系统权限，功能必需；不给就提示去设置 |
| H03 | `MockLocationService.checkMockPermission` | 检查开发者选项「选择模拟位置信息应用」是否为本 App | 模拟定位功能必需；提示文案是引导设置，不是拦截破解 |
| H04 | `RunningActivity.checkMockPermissionHint` / `toastFatal` | 「缺少定位权限…」「模拟定位注入失败」「地图加载失败」 | 功能/环境失败提示 |
| H05 | `MapBoot.ensure` / `AmapEngine` | 高德 SDK 隐私合规与 key 初始化 | 地图初始化，失败地图不可用；与破解无关 |
| H06 | `MapSelectionActivity.isValidCoord` / 「请先画轨迹，再开始运动」 | 画点合法性、至少要有轨迹 | 输入校验，防呆 |
| H07 | `LicenseHelper.isValidAndroidId` | 校验 `android_id` 是否 8 位以上 hex 且非占位值 | 只影响序列号生成方式 |
| H08 | `StepDetector` / `SyntheticStepFeed` / `LocationSimulator` / `GpsNoiseEngine` | 计步与位置模拟 | 无任何校验分支 |

###### 怎么用这张清单（每次拿到新版照做）

1. 跑 `find_all_checks.py` 得到新版候选池 → 按 2.10.5 八路在 MT 里补搜。
2. 按 A→H 分组归并成表：**每条必须写“位置 / 验什么 / 失败后果 / 处理动作”**，写不出后果的标 UNKNOWN。
3. 用模板 Q 让 AI 分诊，再用模板 R 查漏；把差集回 MT 点开确认。
4. 只改“门禁”行：优先 ①/②/③，其次 ④；H 组一律不改。
5. 改完按 2.10.8 的“后果”逐条对照：每个曾经能拦你的文案/弹窗/跳转，现在都不该再出现；再跑飞行模式全流程验收。

#### 2.11 服务器端怎么处理 + 常见对抗手法（服务端视角）

**先看证据来自哪里。** 客户端代码能告诉我们它准备发送哪些内容、收到响应后如何读取。服务器是否保存了这些内容、采用了哪些判断规则，需要服务器端的记录才能确认。以下涉及远端内部行为的段落均为推测。
> 本节没有服务端源码。文中的算法示例也未在真实服务器上验证。

<span id="2111-五个网络出口3-个域名614-服务端全貌" class="mt-old-link"></span>

##### 2.11.1 在 6.14 客户端中看到的网络请求

| 端点 | 协议与请求头 | 用途 | 客户端调用方 |
|---|---|---|---|
| `https://api.example.com/api.php` | POST JSON；`Content-Type: application/json`、`X-App-Version: <versionName>` | 授权、签到、次数、票据、轨迹包、结算（7 个 action） | `LicenseHelper`、`RunLimitHelper`、`SecureChannel` |
| `https://api.example.com/remote_config.php` | POST `application/x-www-form-urlencoded`；body：`serial=…&fingerprint=…&version_code=…&device_key=…&install_key=…`；`X-App-Version` | 下发远程配置（RSA 签名 `sign`） | `RemoteConfig.refresh` |
| `https://ota.example.com/dl/update.php?serial=<urlencoded>` | GET；`X-Serial`、`Accept: application/json`、`Cache-Control: no-cache`、允许重定向 | 更新检查（RSA 签名 `sign_rsa`） | `UpdateHelper.checkUpdate` |
| `https://ota.example.com/dl/crash.php` | POST | 崩溃 / 启动 / 自定义事件上报 | `CrashReporter` |
| `https://ota.example.com/dl/changelog.json` | GET | 更新日志（纯展示） | `UpdateHelper.fetchChangelog` |

##### 2.11.2 `api.php` 的 7 个 action：发什么、回什么、客户端拿它干嘛

| action | 调用方 | 请求字段（JSON） | 响应字段（客户端读取） | 客户端据此做什么 |
|---|---|---|---|---|
| `issue-token` | `LicenseHelper.issueToken` | `action, serial, fingerprint, fp_legacy, cert_fp, env_suspicious` | `ok, msg, authorized, expire_at, days_left, token, ts` | `ok=false` → 失败；`authorized=false` → 「未授权或已过期」；`token` 空或 `ts=0` → 「令牌异常」；否则存 `license` prefs |
| `verify` | `verifyDetailed` → `callWithToken("verify")` | `action, serial, fingerprint, fp_legacy, env_suspicious, token, ts, cert_fp` | `ok, msg, authorized, expire_at, days_left, ts, sign` | `authorized=false` → 「授权已失效」；缺 `sign/ts` → 拒绝并上报；`\|now − ts\| > 600` → 「响应过期」；`HMAC_SHA256(token, serial\|1\|ts) != sign` → 「响应验签失败」；通过才 `authorized=true` |
| `run-checkin` | `runCheckinDetailed` → `callWithToken("run-checkin")` | 同上 | 同上 | 同 `verify`（开跑前再验一次授权） |
| `check-run` | `RunLimitHelper.check` | `action, serial, fingerprint, fp_legacy, cert_fp`（**不带 token**） | `ok, msg, allowed, remaining, limit, locked_until, unlock_text, run_ticket(可空)` | 主页显示「今日剩余 x / y 次」；`state` 为 null → 「网络异常」 |
| `start-run` | `RunLimitHelper.startRun` / `ensureRunTicket` | 同上 | 同上（`run_ticket` 此处必须给） | `allowed=false` → 弹「次数已用完」/「当前无法开始跑步」；`run_ticket` 存进 `pendingTicket`，再传进选点页与跑步页 |
| `route-pack` | `SecureChannel.fetchRoutePack` | `action, serial, fingerprint, fp_legacy, cert_fp, token, run_ticket, points`（`points` 为 `[[lat,lng],…]`） | `ok, msg, iv, cipher, sign, distance` | 验 HMAC（或 SHA-256 兜底）→ `AES/CBC/PKCS5Padding` 解密 → 每 8 字节取两个 float 当经纬度；`distance` 作为里程 |
| `finish-run` | `RunLimitHelper.finishRun` | `action, serial, fingerprint, cert_fp, token, run_ticket, distance, duration_ms, steps, start_lat, start_lng, end_lat, end_lng` | `ok, passed, msg` | **客户端只 `Log.d`**（`passed=false` 只留日志），不改界面、不拦流程 |

> 注意两处「不对称」：① `check-run`/`start-run` 的请求**没有 `token`**，只靠 `serial`+设备指纹+`cert_fp`，说明这两步在服务端侧至少不是靠 token 鉴权的（或另用 Header/会话，但代码里只发了这些）；② `route-pack` 与 `finish-run` 既带 `token` 又带 `run_ticket`——「授权」+「本次跑单」双重绑定。

##### 2.11.3 从客户端校验反推：服务端每一步在验什么

| # | 服务端校验（推断） | 6.14 客户端里的证据 | 强度 |
|---|---|---|---|
| 1 | `serial` 是否在白名单 / 是否在有效期内 | `authorized=false` → 「未授权或已过期」；`expire_at` / `days_left` 由服务端下发 | 强（唯一的“真闸”） |
| 2 | 设备绑定（换机/共享检测） | 请求带 `fingerprint`、`fp_legacy`、`device_key`、`install_key`；`showVerifyError` 专门识别 `device mismatch`（「设备变更，请联系管理员重新授权」）与 `device fingerprint` 两种错误串 | 中强（推断：服务端按设备指纹比对） |
| 3 | 证书指纹 `cert_fp` 一致性 | 每个请求都带 `cert_fp = MD5(签名证书)`；你重签名后该值必变 | 弱~中（服务端是否拿它比对**未核实**） |
| 4 | 环境可疑标记 `env_suspicious` | 客户端带布尔字段 | 弱（只上报；服务端怎么用未知） |
| 5 | token 有效期 / 状态 | `verify` 在 token 写入 240 秒内直接 `verify`，否则重新 `issue-token`；`run-checkin` 是 180 秒；`verify` 失败提示「授权已失效」 | 中 |
| 6 | 响应来源真实性 + 防重放 | `sign = HMAC_SHA256(key=token, data=serial+"\|1\|"+ts)`，`ts` 为秒，客户端允许 ±600 秒 | 强（但客户端被改后不再执行） |
| 7 | 次数与锁定 | `allowed / remaining / limit / locked_until / unlock_text`；默认上限 3（`RemoteConfig.runDailyLimit` 可覆盖） | 强 |
| 8 | 跑单票据 | `start-run` 发 `run_ticket`；`route-pack`、`finish-run` 都必须带；`finishRun` 缺一个只打日志 | 强 |
| 9 | 轨迹包与里程 | 服务端按 token/ticket 生成 `iv/cipher/sign`，`distance` 由服务端给（页面只有 `>0` 才覆盖本地里程） | 强 |
| 10 | 结算判定 | `finish-run` 返回 `passed`（服务端按距离、时长、步数、起终点判断） | 强（服务端意见），**但客户端不采用** |
| 11 | 远程配置/更新真实性 | `remote_config` 的 `sign`、`update` 的 `sign_rsa` 都是 RSA 签名，公钥内置在客户端 → 私钥只在服务端 | 强 |
| 12 | 更新包指纹 | 更新响应带 `sha256`、`size`；客户端下载后再算 sha256 + 验 APK 签名证书 SHA-256 必须等于原证书 | 强 |

##### 2.11.4 签名与加密怎么算（按客户端验签代码还原的算法）

| 体系 | 位置 | 算法（还原） |
|---|---|---|
| 授权响应 | `api.php` → `verify` / `run-checkin` | `sign = hex( HMAC-SHA256( key=token , msg=serial + "\|1\|" + ts ) )`，`ts` 秒；客户端校验 ±600 秒 |
| 轨迹包 | `api.php` → `route-pack` | `key = SHA-256(token)`（32 字节）；`iv` = 16 字节随机；`cipher = Base64( AES-256-CBC/PKCS5Padding(key, iv, plaintext) )`；`plaintext` = 若干**大端 float32 对** `(lat, lng)`；`sign = hex( HMAC-SHA256(key, iv_bytes ‖ cipher_bytes) )`；客户端还兼容旧算法 `sign = hex( SHA-256(iv_bytes ‖ cipher_bytes ‖ key) )` |
| 更新响应 | `ota…/update.php` | `sign_payload = versionCode + "\|" + versionName + "\|" + url + "\|" + sha256 + "\|" + size + "\|" + ts`；`sign_rsa = Base64( RSA-SHA256(私钥, sign_payload) )`；`ts` 毫秒，客户端允许 ±1,800,000 ms（30 分钟） |
| 远程配置 | `remote_config.php` | `payload = Base64(JSON)`，`sign` 是对 **Base64 解码后的 JSON 字符串** 做 RSA-SHA256（客户端变量名 `signB64Url`，按 URL-safe Base64 处理） |
| 证书指纹 | 每个 api 请求 | `cert_fp = hex(MD5(签名证书 DER))`；预期签名证书 SHA-256 = `a1b2c3d4…9f0e` |

按上面还原的一份**服务端参考实现**（Python + `cryptography`；只用于理解算法，未在真实服务器上跑过）：

```python
import base64, hashlib, hmac, json, os, struct
from cryptography.hazmat.primitives import hashes, padding, serialization
from cryptography.hazmat.primitives.asymmetric import padding as asym_pad
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes


def sign_auth(serial: str, token: str, ts: int) -> str:
    """verify / run-checkin 响应里的 sign（ts 为秒）"""
    msg = f"{serial}|1|{ts}".encode()
    return hmac.new(token.encode(), msg, hashlib.sha256).hexdigest()


def build_route_pack(token: str, points, distance: float = 0.0) -> dict:
    """route-pack 响应：key=SHA-256(token)，AES-256-CBC/PKCS5，点=大端 float32 对"""
    key = hashlib.sha256(token.encode()).digest()
    iv = os.urandom(16)
    plain = b"".join(struct.pack(">ff", float(lat), float(lng)) for lat, lng in points)
    padder = padding.PKCS7(128).padder()
    padded = padder.update(plain) + padder.finalize()
    enc = Cipher(algorithms.AES(key), modes.CBC(iv)).encryptor()
    ct = enc.update(padded) + enc.finalize()
    sig = hmac.new(key, iv + ct, hashlib.sha256).hexdigest()
    return {"ok": True, "iv": iv.hex(), "cipher": base64.b64encode(ct).decode(), "sign": sig, "distance": distance}


def sign_update(priv_pem: bytes, version_code: int, version_name: str, url: str,
                sha256: str, size: int, ts_ms: int) -> dict:
    """update.php 响应：sign_rsa = Base64(RSA-PKCS1v15-SHA256(versionCode|versionName|url|sha256|size|ts))"""
    msg = f"{version_code}|{version_name}|{url}|{sha256}|{size}|{ts_ms}".encode()
    priv = serialization.load_pem_private_key(priv_pem, password=None)
    sig = priv.sign(msg, asym_pad.PKCS1v15(), hashes.SHA256())
    return {"ok": True, "versionCode": version_code, "versionName": version_name, "url": url,
            "sha256": sha256, "size": size, "ts": ts_ms,
            "sign_rsa": base64.b64encode(sig).decode()}


def sign_config(priv_pem: bytes, cfg: dict) -> dict:
    """remote_config.php 响应：payload=Base64(JSON)，sign=RSA-SHA256(解码后的 JSON 字符串)"""
    raw = json.dumps(cfg, separators=(",", ":"), ensure_ascii=False)
    priv = serialization.load_pem_private_key(priv_pem, password=None)
    sig = priv.sign(raw.encode(), asym_pad.PKCS1v15(), hashes.SHA256())
    return {"ok": True, "payload": base64.b64encode(raw.encode()).decode(),
            "sign": base64.b64encode(sig).decode()}
```

##### 2.11.5 如果让你写/改服务端：一条标准处理流水线

```
请求 → ①解析+字段白名单 → ②设备/序列号(白名单、绑定、cert_fp)
     → ③凭证(token 有效性；响应要带 sign/ts)
     → ④业务校验(次数、run_ticket 一次性/绑定/未过期)
     → ⑤业务计算(distance、passed 由服务端算，不抄客户端)
     → ⑥签名响应(HMAC/RSA) → ⑦落库/上报/风控计数
```

| 步骤 | 服务端要做的 | 6.14 对应动作 |
|---|---|---|
| ① 入参校验 | 只认预期字段；类型、长度、范围；`action` 白名单；拒绝多余/缺失字段 | 7 个 action；`points` 为 `[lat,lng]` 数组 |
| ② 设备与序列号 | `serial` 查白名单与到期时间；记录绑定指纹（`fingerprint`/`device_key`/`install_key`）；可选比对 `cert_fp` 与首次登记值；`env_suspicious` 只作风险分不直接拒 | `issue-token` / `verify` / `run-checkin` / `check-run` / `start-run` / `route-pack` 都带这些字段 |
| ③ 凭证 | `issue-token` 发高熵随机 token 并记过期；`verify/run-checkin/route-pack/finish-run` 验 token 属于该 `serial` 且未过期；响应统一带 `ts` + `sign` | `verifyDetailed` 的 HMAC 校验、±600s 时间窗 |
| ④ 票据与次数 | `start-run` 才发 `run_ticket`（一次性、绑定 serial+token、短 TTL）；`route-pack`/`finish-run` 消费时校验「存在、未用、属于本人」；次数以服务端计数为准（原子扣减） | `pendingTicket`、`run_ticket` 字段、`locked_until` |
| ⑤ 计算 | `distance`、`passed` 由服务端算；客户端上报的 `distance/points` 只当参考 | `finish-run` 的 `passed`、`route-pack` 的 `distance` |
| ⑥ 签名 | 所有结论响应都签：授权用 token 派生 HMAC；配置/更新用离线 RSA 私钥 | 本文 2.11.4 |
| ⑦ 风控 | 记录 `env_suspicious`、异常 `cert_fp` 变化、单设备多 serial、单 serial 多设备、请求频率、`route-pack` 频率、`finish-run` 的 `passed=false` 比例 | `CrashReporter` 上报的 `env_suspicious`、`resp_sign_missing`、`route_sign_missing`、`route_sign_bad` |

六条原则：**不信任客户端给的结论（authorized/allowed/passed 都得自己算）；票据一次性+绑定；响应必签；私钥离线；校验顺序「先身份后业务」；拒绝要模糊、日志要详细。**

##### 2.11.6 常见对抗手法：服务端加什么 → 怎么认出来 → 客户端侧怎么接

| # | 对抗手法 | 干什么 | 客户端 / 抓包的可见特征 | 客户端侧处理（在本教程范围内） | 6.14 有没有 |
|---|---|---|---|---|---|
| 1 | 响应 HMAC 签名 | 防伪造响应、防中间人改包 | 响应带 `sign`/`ts`，本地有 `HmacSHA256` 校验与 `±600s` 判断 | 不碰验签，改「返回结论」方法（`verifyDetailed` → 永久对象） | 有 |
| 2 | 配置/更新 RSA 签名 | 私钥只在服务端，改不了内容 | 响应带 `sign`/`sign_rsa`，本地 `SHA256withRSA` + 内置公钥 | 断源：`get→DEFAULTS`、`checkUpdate→null`、`refresh/apply` 置空 | 有 |
| 3 | 时间戳窗口 / 防重放 | 旧响应不能拿来重放 | `ts` 比较：`±600s`（授权）、`±1800000ms`（更新） | 上层已短路，自动不执行；不用改 | 有 |
| 4 | 一次性 / 绑定票据 | 一次开跑一张票，绑定设备与 token | `start-run` 发 `run_ticket`，`route-pack` / `finish-run` 必带 | ③ 在 `request` 里回调固定 `runTicket`，`fetchRoutePack` 本地造 | 有 |
| 5 | 设备绑定 | 限制换机、限制分享账号 | 请求带 `serial/fingerprint/fp_legacy/device_key/install_key`；有 `device mismatch` 错误分支 | 改客户端后不需要真 token/真绑定；只改放行即可 | 有（字段齐全） |
| 6 | 环境风控上报 | 调试器/Frida/root 设备被标记 | 请求 JSON 的 `env_suspicious` | 恒 `false`（`isEnvSuspicious`）+ 总闸恒 `true` | 有 |
| 7 | 远程配置开关 | 随时停功能、弹公告、调上限/配速 | `remote_config.php` + `RemoteConfig.get()` 被 UI/次数处消费 | `get` 恒返回 `DEFAULTS`，`loadCached/refresh/apply` 置空 | 有 |
| 8 | 强制更新 / 版本门槛 | 旧版直接被判死 | `update.php` 的 `force/forceBelow/versionCodeMin`，不可取消弹窗 | `checkUpdate` 直接回调 `null` | 有 |
| 9 | 更新包完整性 | 防投毒更新、防降级 | 下载后 `verifyApkSha256` + `verifyApkSigner`（证书 SHA-256 = 原证书） | 断源后不执行 | 有 |
| 10 | 请求签名（对请求体加签） | 防改请求 | 请求里带 `sign`/`nonce` 或 `X-Sign` 头 | 需要伪造请求才要逆；只改放行不用管 | 无（请求只有 token/ts） |
| 11 | 证书固定（SSL Pinning） | 防抓包、防中间人代理 | 抓包报证书错误；`network_security_config.xml` 的 `<pin-set>`、`CertificatePinner`、自定义 `TrustManager` | 只在要抓包/改响应时处理：改信任锚/删 pin 配置，或 Frida hook `TrustManager`/`checkServerTrusted`；本教程方案不需要抓包 | 未见自定义 pin（系统默认 TLS）；**未深入核实** |
| 12 | 设备完整性证明（Play Integrity / Key Attestation） | 证明系统/包未被改 | 调 Google Play Integrity API 或校验证书链 attestation | 结果若只决定「放行/不放」→ 改结论方法；若不参与分支可不改 | 无 |
| 13 | 服务端权威判定（成绩、排行、学分） | 客户端改不了服务端记录 | 客户端只展示服务端结果；本地算的不作数 | 客户端只能骗自己；要“别人承认”只能走服务端 | `finish-run` 的 `passed` 只打日志 → 本地功能不依赖它 |
| 14 | 代码混淆 / 加固 / 字符串加密 / 动态加载 | 提高静态分析成本 | 类名混淆、字符串密文、`System.loadLibrary`、分包 dex、`loadDex` | 找字符串解密函数或 Frida 动态打印明文；脱壳工具；本教程的 6.14 不需要 | 无（无壳、不混淆、应用层无 native） |
| 15 | 反调试 / 反 Frida / root / 模拟器 | 防动态分析 | `Debug.isDebuggerConnected`、`TracerPid`、frida 路径、端口 27042 | 恒假 / 总闸恒真（2.10 的 A 组） | 有 |
| 16 | 重打包 / 签名校验 | 防改包 | `getPackageInfo(...,64).signatures` + 常量指纹 | 改结论方法恒真（不要改共享常量） | 有 |
| 17 | 蜜罐字段 / 诱饵 action | 谁改到“没用到的字段/接口”就标记谁 | 代码里有从不参与分支的字段，或请求了从不影响界面的 action | 只改「结论」字段，不要乱动其它字段 | 未发现 |
| 18 | 按版本 / 灰度下发不同逻辑 | 让旧补丁一夜失效 | 新版类名、流程、字段变化（如 6.05→6.14 完全重写） | 每次新版按 2.10 重做八路普查 + 54 条清单 | 6.05→6.14 已发生 |
| 19 | 频率限制 / 风控计数 | 防批量刷、防接口被刷 | 429 / “操作频繁”/ 接口突然返回失败 | 客户端改不了；少请求（本作断网）或控制节奏 | 客户端代码未见明确限流（服务端是否有**未核实**） |
| 20 | 自身完整性自校验 | 防改 dex/so | 读自身 APK/so 算哈希或 CRC | 找结论方法恒真或断源 | 未见（只有更新包校验） |

##### 2.11.7 哪些对抗客户端改不掉；真要动服务器时的 4 条路

**客户端改不掉（只能接受）：**

1. 你要的数据/结果只存在服务端，且必须由它算（不是本地能造出来的）；
2. 结果必须被第三方承认（学校后台成绩、排行榜、发奖、学分）；
3. 每一步都绑服务端签发且服务端要验真的凭证，最后一步必须服务端点头才生效；
4. 支付、短信、第三方风控这类服务端独有的校验。

**真要动服务器，现实里只有 4 条路（只列方向与代价）：**

| 路 | 做法 | 前提/代价 |
|---|---|---|
| 抓包改响应 | 手机装用户证书 + 中间人代理（mitmproxy / Charles / Fiddler），把响应里的 `authorized/allowed/sign` 改成通行值 | 只对当前设备/会话有效；遇到 pinning 需先绕 TLS；有 `ts`/一次性票据时改包容易被服务端发现 |
| 重放 | 抓一次有效响应原样重发 | 服务端有 `ts` 窗口、一次性票据、计数就失效；6.14 两样都有 |
| 伪造客户端协议直连 | 用 `curl`/脚本直接打 `api.php`、`update.php`，自己拼请求 | 你得先有服务端认的 `serial`+`token`（白名单/授权）；本质还是需要服务端认你，属于“冒充已授权客户端” |
| 找接口漏洞 | 未授权访问、越权、参数篡改、签名校验缺失 | 这是另一条线（Web 渗透），不在本教程修改 APK 的范围内；而且 6.14 每个响应都有签名 |

> 结论：对这个 App，**只改客户端就够**（2.9 已论证），因为「放行的结论在本地被 if 判断」「要的数据（轨迹点）本地画得出来」。服务器那套 HMAC/RSA/AES 只是为了让「客户端信服务器」，把信任的源头换掉/把流程断掉，就不需要动它。

##### 2.11.8 一页小结（服务端视角）

- **6.14 服务端结构**：`api.php`（7 action）管授权+次数+票据+轨迹包；`remote_config.php`（RSA）管配置；`update.php`（RSA+sha256+签名）管更新；`crash.php` 管上报。
- **服务端真正握着的闸**：`serial` 白名单/有效期（第 1 道）、次数与票据（第 2 道）、结算判定（第 3 道，客户端不采用）。其余是“真实性/防重放/风控”。
- **签名算法**：授权=`HMAC-SHA256(token, serial|1|ts)`；轨迹包=`AES-256-CBC(key=SHA-256(token))+HMAC`；更新/配置=`RSA-SHA256`。客户端只做“验”，改客户端后它们都不执行。
- **写/改服务端口诀**：先身份后业务；结论自己算；票据一次性；响应全签名；私钥离线；风控记账。
- **对抗手法**：加签、时间窗、一次性票据、设备绑定、环境上报、远程开关、强更、更新包指纹、混淆/加固、反调试、完整性自校验……**能改结论就改结论，能断源就断源**；碰到请求级签名或服务端权威判定，才算真的碰到边界。
- **面试/自测三问**：① 6.14 哪个 action 的请求**不带 token**？（答：`issue-token`、`check-run`、`start-run` 都不带 token）② 轨迹包的 key 怎么来的？（答：`SHA-256(token)` 的 32 字节）③ `finish-run` 的 `passed=false` 对界面有什么影响？（答：没有，只 `Log.d`）

#### 2.12 常见语言阅读与修改速成：一个 APK 里的语言地图 + 逐语言读写改

语言、格式和组件的区别见[第 06 节](#06-语言与文件格式)。

##### 2.12.1 语言地图：APK 里到底有哪几种东西

| 类型 | 在包里的位置 | 本质 | 用什么读 | 能不能改 | 改完怎么生效 |
|---|---|---|---|---|---|
| smali / dex | `classes.dex`、`classes2.dex`… | Java/Kotlin 编译后的 Dalvik 字节码（未压缩的 dex 手工可编辑文本=smali） | MT「Dex 编辑器++」、jadx、baksmali | **能改（主战场）** | `smali` 回汇编成 dex → 重打包 → 重签名 |
| Java（反编译参考） | 不在包里 | jadx 由 dex 还原的“近似源码” | jadx、MT 反编译视图 | 只读（当说明书看） | — |
| Kotlin | 编译进 dex，源码层 | 产物仍是 Java 字节码 → smali；带 `@Metadata`、`Intrinsics` 等痕迹 | 按 Java 读，跳过噪声（2.12.3） | 通过 smali 改 | 同 smali |
| AndroidManifest.xml | 包根 | 二进制 AXML | MT 直接点开（自动解码） | 能改 | 重打包 + 重签 |
| res/\*.xml | `res/layout`、`res/xml`、`res/values`、`res/drawable`… | 编译后的二进制 XML（`res/raw` 除外） | MT 直接点开编辑 | 能改 | 重打包 + 重签 |
| resources.arsc | 包根 | 编译后的资源表（字符串池、数组、ID 映射） | MT 的 Arsc 编辑器 / `aapt2 dump` | 能改（改字符串/数组） | 重打包 + 重签 |
| assets/ | `assets/` | 原样打入的任意文件：JSON、JS、HTML、字体、db、模型 | MT 当文件看（文本/十六进制） | 能改（替换文件） | 重打包 + 重签（zip 换了东西） |
| lib/\<abi\>/\*.so | `lib/arm64-v8a` 等 | C/C++ 编译产物（JNI） | IDA、Ghidra、radare2、`strings` | 能改但难（改 Java 侧优先） | 重打包 + 重签 + 对齐,ABI 对得上 |
| 签名文件 | `META-INF/`、块 | 证书 + 摘要 | `apksigner` | 改完必须重新签 | `apksigner` / MT 签名 |
| 运行时数据 | `/data/data/<pkg>/shared_prefs/*.xml`、`files/`、`databases/` | App 运行后写的本地状态 | root / `run-as` / MT（需权限） | 能改（需 root） | 立即生效，**不用重签**，重启 App 生效 |
| 构建/版本元数据 | `build.properties`、`META-INF/version-control-info.textproto`、`kotlin/` | 构建信息 | 文本查看 | 不改（无意义） | — |

> 本包（6.14）实际情况：`classes.dex` + `classes2.dex` + **`classes3.dex`（业务代码全在这里）**；`res/`、`resources.arsc`、`AndroidManifest.xml`、`assets/`、`lib/arm64-v8a/`（高德/定位 SDK）；`assets/dexopt/` 是预编译产物不用动；无壳、无混淆、应用层无 native。

##### 2.12.2 smali：阅读 → 修改（核心）

###### A. 读：30 秒抓 4 类行

第一次读可以先找下面四类行，把方法的大致结构画出来。第二次再看数据的来源、类型转换和异常处理，它们也会影响结果。

| 类别 | 指令 | 为什么重要 |
|---|---|---|
| ① 文案 | `const-string` | 直接暴露“这一步在报什么”、“请求发什么 action” |
| ② 分支 | `if-*`、`switch`、`goto` | 决定走“通过”还是“拦截” |
| ③ 调用 | `invoke-*`、`iget/sget` | 看它问了谁（校验函数/服务器/配置） |
| ④ 出口 | `return*` | 返回什么结论（true/false/对象/null） |

例（`verifyDetailed` 原版节选；左栏代码、右栏注释，两栏由 `│` 对齐）：

```smali
2785|     if-lez v0, :cond_3d                                   │ v0≤0 → L2809 换新 token（issueToken） ｜ 否则 → L2787
                                                                │ 看 240 秒新鲜期；注：token 非空（length>0）才考虑复用
2794|     invoke-direct {p0, p1, v1}, Lcom/example/runapp/LicenseHelper;->callWithToken(Landroid/content/Context;Ljava/lang/String;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 调 callWithToken(p0,p1,v1)→LicenseInfo；注：
                                                                │ callWithToken(ctx, "verify")
2799|     invoke-virtual {v0}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getAuthorized()Z
                                                                │ 调 LicenseInfo.getAuthorized(v0)→boolean；注：
                                                                │ authorized?
2803|     if-eqz v2, :cond_3d                                   │ v2==0 → L2809 换 token 再试 ｜ 否则 → L2805 返回这个
                                                                │ LicenseInfo
2805|     return-object v0                                      │ 返回 v0；注：已授权 → 直接返回（复用 token 成功）
```

> **读法约定**（附录 C 全文同款）：
> - **左代码右注释**：左栏 `行号| 原始代码` 原样保留（整段能直接复制），右栏注释由 `│` 隔开；每块内 `│` 对齐到同一列（40~64 列），代码比该列还长时注释落到下一行、`│` 还停在同一列。
> - **跳转**：`if-*` 写成 `条件 → L落点 结果 ｜ 否则 → L落点 结果`——箭头后是**条件成立跳过去**发生的事，`否则` 后是**不跳、顺序往下**发生的事；`goto` 只有 `→ L落点 结果`。`L落点` 行号 = 标签后第一条真正执行的指令（例：`:cond_3d` 在 L2808，它下面第一条是 L2809，所以写 L2809）。结果优先用手写语义（SJS 表），没手写时就是落点那条指令的短翻译。
> - **`注：`** 开头是关键点点题（人工补充）；`；` 分隔同一行注释里的多段内容。
> - 长方法 `fetchRoutePack$lambda$1` 原版 724 行用「按行号分段骨架表」逐段列出。

###### B. 改：先记 5 条寄存器规则（90% 报错都在这）

1. **参数寄存器个数 = 1（`this`，静态方法没有）+ 显式参数个数**；`long`/`double` 参数各占 **2** 个寄存器。
2. 如果方法有参数位置，`p0` 是第一个。实例方法的 `p0` 指当前对象。静态方法没有隐含的当前对象，若也没有显式参数，就没有 `p0`。
3. `.registers N` 写“总数（局部+参数）”；`.locals L` 写“局部数”（总数自动 = L + 参数数）。两者写一个即可，**MT 里通常保持原方法用的那种**。
4. 用 `.registers N` 时：`p0 = v(N − 参数个数)`，例如 `.registers 8`、2 个参数（this + context）→ `p0 = v6`、`p1 = v7`，局部是 `v0–v5`。
5. 普通 `invoke-* {v0, v1, v2, v3, v4}` 最多 **5** 个寄存器；超过必须 `/range`（如 `invoke-direct/range {v0 .. v7}`）。`move-result*` 必须紧跟 `invoke-*` 且**只能接一次**。

> 对照：`checkSecurity(context)` 参数 2 个（this、context）→ `.registers 2` 时 `v0=p0(this)`、`v1=p1(context)`；改版把 `v0` 当返回值寄存器，`this` 不再用，合法。`verifyDetailed` 参数同样 2 个，但要用 6 个局部（v0–v5 放构造参数）→ `.registers 8`。

###### C. 8 个最常用修改模板（可直接抄）

**模板 1｜布尔恒真**

```smali
.method public final verify(Landroid/content/Context;)Z
    .registers 2

    const/4 v0, 0x1

    return v0
.end method
```

恒假：把 `0x1` 换成 `0x0`。

**模板 2｜返回一个新建对象（多字段结论对象）**

```smali
.method public final x(Landroid/content/Context;)Lcom/pkg/Foo;
    .registers 6

    new-instance v0, Lcom/pkg/Foo;

    const/4 v1, 0x1

    const-string v2, "hello"

    const/4 v3, -0x1

    const/4 v4, 0x0

    invoke-direct/range {v0 .. v3}, Lcom/pkg/Foo;-><init>(ZLjava/lang/String;I)V

    return-object v0
.end method
```

要点：`new-instance` 只分配；`invoke-direct/range {v0 .. v3}` 里 **v0 是对象**，v1… 按构造函数签名顺序排；签名 `(ZLjava/lang/String;I)V` 就对应 `boolean, String, int` 三个参数（所以 `v0` 加上 `v1..v3` 共 4 个寄存器，正好到 `v3` 为止；多给一个 `v4` 会因“实参与签名不符”回汇编报错）。`long/double` 参数记得**多留一个寄存器**（如 `LatLng(double lat, double lng)` 是 `{v7, v3, v4, v5, v6}` = 对象 + lat 两位 + lng 两位）。

**模板 3｜空方法（断源）**

```smali
.method public final apply(Landroid/app/Activity;)V
    .registers 2

    return-void
.end method
```

**模板 4｜改常量（字符串 / 数字）**

```smali
# 字符串：只改引号里的内容；含引号写 \"，换行写 \n，中文可直接写也可 \uXXXX
const-string v1, "新的提示语"

const/4 v0, 0x0          # 0/1（-8..7 的整数用它）
const/16 v0, 0x3e8       # 1000（-32768..32767）
const-wide/16 v0, 0xb4   # 180L（long，占 v0/v1）
```

**模板 5｜改条件方向（最小改动）**

```smali
if-eqz v0, :cond_14      # 原来是“v0 为 0 就跳”
if-nez v0, :cond_14      # 改成“v0 不为 0 就跳”= 条件取反
```

或“让某个错误分支永远不走”：把 `if-ge v0, v1, :cond_ok` 换成 `goto :cond_ok`（或直接删掉这行让流程落到下一行）。改之前先想清楚**落下去的是“通过路径”还是“拦截路径”**（C-01 里 `if-nez` 改 `if-eqz` 会让签名失败落入拦截块，方向正好相反）。

**模板 6｜换静态默认值**

```smali
sget-object v0, Lcom/pkg/RemoteConfig;->DEFAULTS:Lcom/pkg/RemoteConfig$Config;

return-object v0
```

**模板 7｜同步回调一个结果对象**

```smali
    new-instance v0, Lcom/pkg/State;

    const/4 v1, 0x1
    const/16 v2, 0x9
    const/16 v3, 0x9
    const-wide/16 v4, 0x0
    const-string v6, ""
    const/4 v7, 0x0
    const-string v8, "TICKET"

    invoke-direct/range {v0 .. v8}, Lcom/pkg/State;-><init>(ZIIJLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    invoke-interface {p3, v0}, Lkotlin/jvm/functions/Function1;->invoke(Ljava/lang/Object;)Ljava/lang/Object;

    return-void
```

（参数位置以 `request(Context, String, Function1)` 为例：`p3` 就是 `onResult`；换别的方法要按签名重新数 `p` 下标。完整样例见附录 C-08。）

**模板 8｜加一行日志（调试定位卡在哪一步）**

```smali
# 放在 .registers 之后、方法任何逻辑之前；需要 2 个空闲寄存器（否则把 .registers 加 2）
const-string v0, "MYLOG"
const-string v1, "checkSecurity called"
invoke-static {v0, v1}, Landroid/util/Log;->d(Ljava/lang/String;Ljava/lang/String;)I
```

手机上：`adb logcat -s MYLOG`（或 MT 的日志查看器过滤 `MYLOG`）。加完要回汇编 + 重打包 + 重签。

###### D. 修改 smali 的 6 条纪律

1. **先备份**：原 smali 目录/原 APK 留一份；每次只改一个点。
2. **方法整段替换**比“抠一行”稳：MT 里点进方法 → 全选 → 粘贴整段。
3. **不要碰** `.line`、`.annotation`（留着不影响；删了也不会坏，但没必要）、方法签名和 `.end method`。
4. 改完用 baksmali 回读 / jadx 复核（第 4 节）；报 `Expected ...` 多数是寄存器数不够、少 `return`、字符串引号没闭合。
5. **每个分支都要有出口**：不能删掉 `return` 让流程掉进下一个无关的标签。
6. 改完 `smali assemble` 0 错、`zipalign`/`apksigner` 过、装机后连 `logcat` 查 `VerifyError`（有就说明寄存器算错了）。

##### 2.12.3 Java / Kotlin：只读（看懂了再翻成 smali 改）

下面的表把常见写法分成八类。读完一个例子，试着指出是哪几个字符支持你的判断。

| 抓手 | 长什么样 | 怎么读 |
|---|---|---|
| 方法头 | `public final boolean verify(Context context)` | 谁都能调（public）、返回什么 |
| 分支 | `if (x) { … } return y;` | 条件成立才执行花括号内的语句。花括号外的返回语句要单独读。 |
| 常量 | `"尚未授权"`、`2099-12-31`、`-1` | 数字的含义由使用它的代码决定。同一个数在别处可能代表不同的事。 |
| 字段读写 | `prefs.putBoolean("env_suspicious", true)` | 谁在写标记、谁在读 |
| 调用 | `verifyDetailed(context)`、`issueToken(context)` | 顺着方法名往下点就是调用链 |
| 异常 | `try { … } catch (Exception unused) {}` | 失败被吞掉了，不是“不会失败” |
| Kotlin 编译产物 | `Intrinsics.checkNotNullParameter`、`INSTANCE`、`$$ExternalSyntheticLambda8` | 先辨认编译器生成的辅助代码，再看它会不会影响正常或异常路径。 |
| 匿名类 | `new Function1() { public Object invoke(Object obj) { … } }` | 回调真正干的活在里面 |

Kotlin 编译痕迹速查：

| 看到的写法 | 实际是什么 | 你要做什么 |
|---|---|---|
| `object Foo` 的 `Foo.INSTANCE` | 单例 | 当静态对象看 |
| `Intrinsics.checkNotNullParameter(x, "x")` | 参数非空检查 | 忽略 |
| `@Metadata(...)` / `@DebugMetadata(...)` | Kotlin 元数据 | 忽略（别被那一行里的方法名带跑） |
| `Foo$$ExternalSyntheticLambda3` | lambda 合成类 | 打开看 `run()`/`invoke()` 里调谁 |
| `LicenseActivity$checkLicense$1$info$1` | 协程/匿名类 | 真正的调用在这里（2.10.4 合成层） |
| `pair.component1()/component2()`、`Pair` | Kotlin `Pair` 拆包 | `component1`=first、`component2`=second |
| `copy$default(...)`、`$default` 桥接 | 默认参数生成的桥 | 真正逻辑在同名主方法；一般只改主方法 |
| `tableswitch` / `packed-switch`（smali） | `when` | 逐个 case 看跳哪 |
| `COROUTINE_SUSPENDED`、`label`、`invokeSuspend` | 协程状态机 | 只看每个 `label` 分支里调了什么 |

**Java 一行 ↔ smali 一段（修改视角）**

| 想达到的效果（Java） | smali 写法 |
|---|---|
| `return true;` / `return false;` | 模板 1（`0x1`/`0x0`） |
| `return new Foo(true, "s", -1, null, false);` | 模板 2 |
| `return x.foo();` | `invoke-virtual {x}, ...->foo()...` + `move-result-object v0` + `return-object v0` |
| `if (x == null) { … }` | `if-eqz vx, :label`（为 0 跳） |
| `if (x != null) { … }` | `if-nez vx, :label` |
| 删掉一次调用 | 删 `invoke-*` 及其后的 `move-result*`（若有） |
| `flag = false;`（实例字段） | `const/4 v0, 0x0` + `iput-boolean v0, p0, LX;->flag:Z` |
| 加日志 | 模板 8 |

##### 2.12.4 XML / Manifest / 资源：能改，改完必须重签

**AndroidManifest.xml 常用可改项**

| 属性 | 作用 | 什么时候用 | 注意 |
|---|---|---|---|
| `android:debuggable="true"` | 允许调试/`run-as` 读私有目录 | 自己分析时看 prefs/抓状态 | 只作分析；改了要重签 |
| `android:usesCleartextTraffic="true"` | 允许明文 HTTP | 配合抓包看明文接口 | 本包接口都是 HTTPS，改它没用 |
| `android:networkSecurityConfig="@xml/xxx"` | 指定信任哪些 CA / 是否允许用户证书 | 抓 HTTPS 包 | 与 pinning 一起出现时才关键 |
| `android:exported="true"` | 组件允许外部调起 | 用 `adb shell am start -n 包/组件` 直达某个页面看提示 | **绕过页面不等于绕过校验**（`LicensedActivity` 会再验 `verifyDetailed`） |
| `android:allowBackup` / `extractNativeLibs` / `requestLegacyExternalStorage` | 备份/加载 so/存储兼容 | 排错用 | 一般不碰 |
| `<uses-permission>` | 权限声明 | 一般不改 | 改了系统照样弹窗授权 |

MT 操作路径：`AndroidManifest.xml` → 点开 → 右上角“编辑/反编译” → 改属性 → 保存 → 返回时选“更新压缩包” → 重签。也可以直接在 MT 里查入口：搜 `LAUNCHER`（启动页）、`android:name=".xxxApplication"`（Application 类）。

**字符串 / 资源**

- 代码里两种写法：`const-string v1, "今日次数已用完"`（硬编码）或 `const v1, 0x7f110xxx` + `getString(R.string.xxx)`（资源引用，值在 `resources.arsc` / `res/values/strings.xml`）。
- 改文案两种方式：① 改 dex 里的 `const-string`；② 改 `resources.arsc`（MT 的 Arsc 编辑器 → string → 搜索文案 → 编辑）。多语言时注意 `values/`（默认）与 `values-zh/`、`values-en/` 各有条目。
- 改 `res/` 下任何文件或 `resources.arsc` 后都要重打包 + 重签；只改文件不进 dex 也一样。

**权限/组件类 `res/xml/*.xml`**：`network_security_config.xml`（信任哪些证书）、`file_paths.xml`（FileProvider 路径）、`backup_rules.xml`。抓包时最常见的是给 `network_security_config` 加 `<certificates src="user"/>`。本包未配置自定义 pinning（以系统默认信任为准，未深入核实）。

##### 2.12.5 JSON / 配置 / 本地存储

| 类型 | 位置 | 读/改 |
|---|---|---|
| assets 里的 JSON/配置 | `assets/*.json` | 直接读；改的话替换文件后重打包+重签 |
| `res/raw/*` | 原始资源 | 同上 |
| 代码里拼的 JSON | `const-string "{\"a\":1}"` 或在 `JSONObject.put(...)` 里逐字段 | 在 smali 里改 `const-string`，或改 `put` 的调用参数（多一个寄存器） |
| 运行时 prefs | `/data/data/<pkg>/shared_prefs/*.xml`（本包：`campus_run_prefs`、`license`、`remote_config`、`remote_guard`） | 需 root（或用可调试包 `run-as`）；改了立即生效、不用重签 |

**为什么破解一般不改 prefs**：`env_suspicious` 有 24h 时间戳（改完只是骗过 `isEnvSuspicious`；直接改 smali 恒 false 更省事）；`license/token` 改不了服务器那边的 `sign`；`remote_config` 会被 `loadCached` 重读；而且清数据/换设备全没了。**改 prefs 只适合临时验证**（比如你先手动把 `env_suspicious` 删掉，看服务端还会不会判你）。

##### 2.12.6 HTML / JS（WebView / H5）

- 位置：`assets/*.html`、`assets/*.js`、`assets/www/`；或 `WebView.loadUrl("https://…")` 远程加载（不在包里）。
- 本地 assets 页面：直接改文件 → 重打包 + 重签。
- 远程页面：改不了（除非动服务端/中间人）；与门禁通常无关。
- 看桥接：smali 里搜 `addJavascriptInterface`，找到 `@JavascriptInterface` 注解的方法 → 那就是 JS 能调的本地函数。
- 本包：`LegalActivity` 打开的是远程隐私政策/用户协议网页，不是门禁；assets 里没有业务 JS。

##### 2.12.7 C / C++ / `.so` / JNI：什么时候才需要碰

**先判断有没有**：搜 smali 里的 `System.loadLibrary`、`.method public static native`、`RegisterNatives`；解压看 `lib/<abi>/*.so` 是谁家的（`libapssdk.so`、`libAMap*` 这类是高德/定位 SDK，不是校验）。

**有 native 时按优先级处理**：

1. **改 Java 侧**：native 方法返回值被谁用？改调用方/外层判断（如 `if (!nativeCheck()) return false;` → 改 Java 方法恒真）。
2. **Frida hook 导出函数**（不用改包）：

```javascript
// frida -U -f <包名> -l hook_so.js
var p = Module.findExportByName("libxxx.so", "Java_com_example_Native_check");
if (p) {
  Interceptor.attach(p, {
    onEnter: function (args) { console.log("[native] check called"); },
    onLeave: function (retval) { console.log("[native] retval =", retval); retval.replace(ptr(1)); }
  });
} else {
  console.log("export not found");
}
```

3. **patch so（最后手段）**：IDA/Ghidra 看 `Java_<包>_<类>_<方法>` 或 `JNI_OnLoad` 的 `RegisterNatives` 表 → 找 `strcmp`/返回常量的函数 → 改指令或改 `.data` 常量 → 重新打包 lib（ABI 要对）。需要一点 ARM 汇编，入门成本高。

**C 代码 5 分钟读法**：`int check(char* s) { if (strcmp(s,"abc")==0) return 1; return 0; }` —— 找 `strcmp`/`memcmp`、`if` 分支、`return 1/0`；JNI 函数形态 `jboolean Java_pkg_Cls_method(JNIEnv* env, jobject thiz, jstring s)`，前两个参数固定不用管，返回值就是 Java 侧看到的结果。

> 6.14：应用层没有 native 方法，所以 2.10 的 54 条检验全在 Java 层，**不需要碰 so**。

##### 2.12.8 其它框架/语言遇到怎么办（快查）

| 框架/栈 | 包里特征 | 读/改工具 | 难度 | 建议 |
|---|---|---|---|---|
| 原生 Android（本包） | `classes*.dex` | MT Dex 编辑器 / jadx | 易 | 本教程路线 |
| React Native | `assets/index.android.bundle`（JS 文本或 Hermes 字节码 HBC） | 文本：js-beautify 直接改后替换；HBC：hermes-dec 等反编译 | 中 | 业务逻辑多在 JS；原生层只看壳 |
| Flutter | `lib/*/libflutter.so` + `libapp.so` | Dart AOT 反编译工具 / blutter | 难 | 先看 Android 壳层（MainActivity、MethodChannel） |
| Unity（Mono） | `assets/bin/Data/Managed/*.dll` | dnSpy / ILSpy 直接改 DLL 重打包 | 中 | 比原生 so 好改 |
| Unity（IL2CPP） | `libil2cpp.so` + `assets/bin/Data/Managed/Metadata/global-metadata.dat` | Il2CppDumper + IDA | 难 | 定位函数后用 Frida/patch |
| Xamarin | `assemblies/*.dll` + `libmonodroid.so` | dnSpy | 中 | 同 Mono |
| Cordova / uni-app / H5 套壳 | `assets/www`、`assets/apps/...` | 按网页改 + 重打包 | 易 | 直接改 HTML/JS |
| Lua（Cocos 等） | `assets/**/*.lua` / `.luac` / `liblua.so` | luac 反编译 / unluac | 中 | 有符号可看 |
| 加壳（360/梆梆/乐固/爱加密等） | `libjiagu.so`、`libsecexe.so` 等；`classes.dex` 极小 | 脱壳工具 / Frida dump | 难 | 先脱壳再按本教程；本包无壳 |

##### 2.12.9 改任何语言的通用 6 条规矩 + 生效路径

**6 条规矩**

1. 原文件留备份（改前 `复制一份` 或 git）。
2. 最小改动：一次只改一个方法/一个属性；改完就装机验证。
3. 改完回读：dex 改完用 jadx 复核；XML 改完重新打开确认格式没坏。
4. 只要动了包内文件（dex/xml/arsc/assets/so），**就必须重新签名**（v1+v2+v3 全勾），否则装不上。
5. 同包名应用的签名身份不兼容时，系统通常会拒绝覆盖安装。卸载可能导致本地数据丢失。
6. 崩了先看 `adb logcat | grep -E "AndroidRuntime|VerifyError|FATAL"`；`VerifyError` 基本都是寄存器/签名写错。

**改完怎么生效（按类型）**

| 改了什么 | 需要回汇编 dex？ | 需要重打包？ | 需要重签？ | 需要卸旧版？ |
|---|---|---|---|---|
| smali / dex | 是（baksmali→smali 或 MT 保存） | 是 | 是 | 是 |
| AndroidManifest / res / resources.arsc / assets | 否 | 是 | 是 | 是 |
| lib/*.so | 否 | 是 | 是 | 是 |
| 运行时 prefs / 数据（root） | 否 | 否 | 否 | 否（重启 App 即可） |

##### 2.12.10 一页速查卡（贴墙）

| 看到什么 | 是什么 | 怎么读 | 怎么改 |
|---|---|---|---|
| `.method public final x(...)Z` | smali 方法 | 找 `if-*`/`return*`/`invoke-*`/`const-string` | 模板 1~8；注意 `.registers`/wide/`move-result` |
| jadx 的 `.java` | 反编译参考 | 读逻辑、调用链 | 不能直接改，翻成 smali |
| `@Metadata` / `Intrinsics` / `$$ExternalSyntheticLambda` | Kotlin 痕迹 | 忽略 / 点开看 `run`/`invoke` | 改它指向的真实方法 |
| `AndroidManifest.xml` | 组件、权限、开关 | MT 打开即读 | 改属性 → 重打包+重签 |
| `res/values/*.xml`、`resources.arsc` | 文案/字符串表 | Arsc 编辑器搜索 | 改值 → 重打包+重签 |
| `const-string "..."` vs `0x7f…` + `getString` | 硬编码 vs 资源引用 | — | 改字符串 / 改资源 |
| `assets/*.json`、`*.js`、`*.html` | 静态资源/网页 | 文本查看 | 替换文件 → 重打包+重签 |
| `lib/…/*.so`、`native` 方法 | C/C++ JNI | strings / IDA / Frida | 优先改 Java 侧或 hook |
| `shared_prefs` 的 xml | 运行状态 | root / run-as | 直接改（临时验证），重启生效 |

> 一句话：**能看懂的是 Java，能改的是 smali，能配的是 XML/资源/assets，尽量别碰的是 so。** 本包 6.14 的全部 14 处补丁都在 `classes3.dex` 的 smali 里，其余语言/格式一个都不用动。

#### 2.13 AI 时代：没加壳的包，哪些逆向环节可以交给 AI、哪些不用学

如何区分代码事实和 AI 的猜测，见[第 07 节](#07-怎样核对-ai-的解释)。

##### 2.13.1 先看分层：哪些能交、哪些交完必须验收、哪些不能交

| 层 | 环节 | 能否交给 AI | 你还要不要学 | 说明 |
|---|---|---|---|---|
| 🟢 绿灯 | 解释一段 smali / Java / Kotlin 在干嘛 | **可以，直接交** | 不用学指令表 | 贴 40 行以内 + 一句背景（这是入口页/这是校验函数），要「逐行注释 + 等价 Java + 一句话」 |
| 🟢 | Java ↔ smali 对照、写注释、写“为什么改” | 可以 | 不用 | 2.8 / 附录 C 的注释就是这么来的 |
| 🟢 | 生成搜索关键词（类名/方法名/字符串/代码） | 可以 | 不用背协议串 | 2.6 模板 A、2.10 模板 P |
| 🟢 | 写只读批处理脚本（普查、导出清单、比对哈希、重打包） | 可以 | 不用精 Python | 它写、你跑；跑前看清“只读”与“输出路径” |
| 🟢 | 解释报错：`smali assemble` 报错、`apksigner` 报错、`logcat` 堆栈、MT 保存报错 | 可以 | 不用背报错 | 贴原文 + 你刚改的那几行；模板 U |
| 🟢 | 抄模板改参数（恒真/恒假/换对象/断源） | 可以给初稿 | 会核对寄存器即可 | 2.12.2 的 8 个模板 + 模板 V 复核 |
| 🟢 | 写 Frida hook 骨架、写文档、整理表格、给 PowerShell/adb 命令 | 可以 | 会复制粘贴+核对包名/路径 | 需要实际跑一下 |
| 🟡 黄灯 | 定位“哪几处是门禁”（八路普查后的分诊） | AI 给候选与分类，**你回 MT 点开确认** | 要学“三问判定” | AI 看不到你的 APK，只能按你给的片段推；会编类名/行号 |
| 🟡 | 决定“改哪个汇聚点、用 4 招里的哪一招” | AI 给建议 | 要会判断 | 2.10.3 三问 + 2.10.1 四招 |
| 🟡 | 生成整段替换 smali、算寄存器数 / `invoke-*` 签名 | AI 出稿 | 要会用汇编器打脸 | 寄存器、wide 占位、`/range` 是 AI 常错点；以 `smali assemble` 0 错为准 |
| 🟡 | 猜“服务端在验什么”、推协议字段 | AI 可按客户端证据列表 | 要会区分“证据/推断” | 2.11 全篇都标了「推断」；未核实就是未核实 |
| 🟡 | 新版本（6.05→6.14）差异定位 | 脚本普查 + AI 对照 | 要重走一遍流程 | 没有“AI 一键适配新版”，流程得会 |
| 🔴 红灯 | 拿到样本、拆包、看真实目录/Manifest/签名 | **不能** | 必须会 | AI 碰不到你的文件 |
| 🔴 | 回汇编、`zipalign`、`apksigner`、装机、卸载旧版 | **不能** | 必须会 | 真机闭环只能你做 |
| 🔴 | 真机验证：飞行模式全流程、弹窗对照、`logcat` | **不能** | 必须会 | 验收标准永远是真机现象 |
| 🔴 | 抓包环境（装证书、代理、绕 pinning）、Frida 实跑 | 可以给步骤 | 必须会动手 | 环境问题 AI 替你不了 |
| 🔴 | 加壳脱壳、native so 逆向、强混淆控制流、服务端漏洞 | 只能当助手 | 要专门学 | 本包（没加壳）**不涉及**；遇到了是另一门课 |
| 🔴 | 最后一公里判断：“这处到底是不是门禁、改完会不会连带崩” | 不能替你拍板 | 必须会 | 责任和判断在操作者 |

##### 2.13.2 对“没加壳、不混淆”的包，AI 为什么特别好使

四个特征决定它“可验证”，而可验证正是 AI 能干活的前提：

1. **白盒可见**：dex 没壳，反编译后一条条指令都在 → AI 说的是不是真的，`jadx` / `baksmali` 回读一眼就能核对。
2. **类名自带语义**：`SecurityHelper`、`LicenseHelper`、`RunLimitHelper`、`SecureChannel`、`RemoteConfig`、`RemoteGuard`、`UpdateHelper`——不用猜 `a.b.c`，AI 按名字就能给出靠谱的“这是干嘛的”假设。
3. **协议/文案明文**：`issue-token`、`check-run`、`route-pack`、`尚未授权`、`次数已用完`，字符串直接暴露入口。
4. **结论可闭环**：改 smali → 回汇编 0 错 → jadx 回读 → 签名安装 → 飞行模式验收；每一步都有客观输出，AI 的错会立刻暴露。

所以这类包的工作可以切成：

```
你（或脚本）拆包 → 机器普查（find_all_checks.py）→ AI 分诊/写注释 → 你定补丁点
→ AI 出模板/复核 → 工具汇编+回读 → 你装机验收 → AI 写变更说明
```

##### 2.13.3 哪些“不用学”了（放心交给 AI 的 12 件事）

| 原来要学/要背的 | 现在怎么做 | 本教程对应产物 |
|---|---|---|
| smali 全部指令语义 | 贴片段让 AI 逐行翻译成中文 | 附录 C 的注释即 AI 式产出；`gen_compare2.py` 把翻译器固化成脚本 |
| Java/Kotlin 与 smali 的对照 | 让 AI 给“一行 Java ↔ 一段 smali” | 2.8.1 / 2.12.3 的表 |
| Kotlin 编译噪声是什么 | 贴给 AI：“这段是编译器生成的什么？” | 2.12.3 噪声表 |
| 一堆报错的含义 | 原文贴给 AI + 贴你改的几行 | 模板 U |
| 正则/搜索词怎么写 | 让 AI 按 14 类检验列关键词 | 2.10 模板 P |
| Frida / adb / apksigner / zipalign 命令参数 | 让 AI 按你的路径生成命令 | 5/6 节的命令 |
| 重打包/对齐/签名脚本 | 让 AI 写 Python/PowerShell，你看一眼路径与“只读/覆盖” | `repack2.py`、模板 W |
| 批量导出类名/方法/字符串 | 同上 | `list_classes_for_ai.py`、`find_all_checks.py` 的 `--methods-out` |
| 注释、文档、变更说明、验收清单 | 让 AI 写 | 本教程每一节 |
| 8 个补丁模板的写法 | 让 AI 按模板填空，你核对寄存器 | 2.12.2 模板 1~8 |
| CRC/哈希/编码换算（`0xf0`=240、`0x5265c00`=24h…） | 直接问 | 2.11 / 附录 C 的常量注释 |
| “这个类名/方法名像干嘛的” | 让 AI 按名字给 3 个假设 + 怎么验证 | 2.6 模板 B、2.10 模板 Q |

> 注意：**“不用学”= 不用背，不是不用懂**。你仍要能看懂 AI 的结论对不对（见 2.13.5 的四条自检）。

##### 2.13.4 哪些“还得自己会”（AI 替不了的 6 件事）

1. **工具链闭环**：MT 的「Dex 编辑器++ → 保存 → 更新压缩包 → 签名（V1+V2+V3）→ 卸旧版 → 安装」；PC 侧 `baksmali/smali`、`zipalign`、`apksigner`、`jadx`、`adb logcat`。AI 只能给命令，按不按、装没装上、报什么错，是你。
2. **现象 → 代码的定位直觉**：看到「尚未授权」「次数已用完」「版本过低」「缺少跑单票据」，能立刻想到“去搜文案 → 找显示它的方法 → 反推 if 的数据源”。这是 2.5 / 2.10 反复练的东西。
3. **三问判定“是不是门禁” + 四招选一个**：AI 会倾向“把看到的方法都改掉”；你要能用 2.10.3 的三问筛掉“只上报/只展示/只输入校验”的假门禁（改了白改，甚至改崩）。
4. **寄存器与签名的“打脸”能力**：AI 给的 smali 是否 `.registers` 够、`p` 下标对、wide 占两位、`invoke-*` 实参个数与 `(…)` 签名一致——靠 `smali assemble` 0 错 + `jadx` 回读，而不是靠“看起来像”。2.12.2 的 5 条寄存器规则必须会。
5. **验收思维**：每个改动都要有“改前现象 / 改后预期 / 怎么验证”三行；飞行模式全流程、每条拦截文案逐条对照、`logcat` 看崩溃。AI 说“应该可以了”不算验收。
6. **边界与风险判断**：这次是“本地功能放行”还是“要服务器/第三方承认”？后者改客户端只能骗自己（2.9 / 2.11.7）；以及加壳/native/强混淆出现时该停手换方法。

##### 2.13.5 怎么用 AI 才不翻车：四条铁律 + 四个新模板

**四条铁律**（2.6 的延伸）：

1. **贴片段不贴整包；先脱敏**（真实包名→`com.example.demo`、域名→`API_HOST`、token/证书指纹删掉）。一次 ≤ 40 行 smali / ≤ 60 行 Java。
2. **每条结论要“依据行”**：让 AI 写“依据：第 3 行 `if-nez v0, :cond_14`”，没有依据就标 `UNKNOWN`；**禁止它编类名/方法名/行号**。
3. **AI 的产出必须过工具**：smali → `smali assemble`（0 错）+ `jadx` 回读；脚本 → 先 `--help`/小样本跑；命令 → 看清路径与是否覆盖。
4. **三份清单交叉**：脚本结果 ↔ AI 分诊表 ↔ 真机实际现象；对不上的就是漏点或 AI 的幻觉。

**模板 U —— 报错解读（smali 汇编 / 签名 / logcat / MT 保存）**

```text
我在改一个 Android APK 的 smali（类名已脱敏/未脱敏：____），遇到下面报错。
报错原文（完整贴）：
<...>
我刚改的方法（完整贴）：
<...>
上下文：这个方法是 <原版做什么>；我只改了 <哪几行/整段替换成什么>。
请：1) 用一句话说报错含义；2) 指出最可能是哪一行、哪个寄存器或哪个签名不一致；
3) 给出最小修正（只改必要的行，不要重写整个类）；4) 如果信息不足，告诉我还要看哪个文件的哪几行，标 UNKNOWN 不要猜。
```

**模板 V —— 让 AI 复核你/它写的补丁（防寄存器与分支方向错）**

```text
下面是同一个方法的【原版 smali】和【我打算替换成的改版 smali】（已脱敏）。
原版：
<...>
改版：
<...>
我的目的：<例如“让这个方法恒返回 true” / “返回 new Info(true,\"2099-12-31\",-1,null,false)”>。
请按检查表逐项核对并输出表格：检查项 | 结论(通过/不通过/UNKNOWN) | 依据。
检查项：1) .registers/.locals 数量是否够（含 this、long/double 各占 2）；2) 每个 pN 的指向是否对；
3) invoke-* 的实参个数与目标签名是否一致、/range 是否用对；4) 是否每条分支都有正确 return；
5) 常量类型与值是否对（0x1=1、-0x1=-1、0x0=null/false）；6) 是否删掉了原版必要的副作用或漏了 move-result。
只做核对，不要给“更优写法”以外的重写；有问题按行号指出。
```

**模板 W —— 让 AI 写只读/可回滚脚本（普查、重打包、比对）**

```text
请写一个 Python 3 脚本（只用标准库，Windows 可跑），需求：
- 输入：<目录/文件>；输出：<报告路径>；
- 只读：不得修改或删除输入目录里的任何文件（先用只读方式打开）；如需写文件只写 <输出路径>；
- 功能：<例如 扫描 *.smali 中的 check/verify/… 并输出 文件:行:片段>；
- 输出格式：<Markdown 表格 / TSV 列名>；
- 失败处理：单个文件读不了就打印 [warn] 并继续；最后打印汇总。
要求：代码给全、不留 TODO；不要用第三方库；不要联网。
```

**模板 X —— 让 AI 当“查文档的老师”（陌生 API / 工具 / 新版本特性）**

```text
我在做 Android 逆向（自用学习，已脱敏）。遇到 <工具名/API/报错/新特性>，版本 <x.y>。
请用“先结论后原因”的方式：1) 它是什么、什么时候用；2) 给一个最小可运行示例（含完整参数）；
3) 常见坑 3 条；4) 如果版本不同行为有差异，说明怎么确认我本机的版本。
不确定的地方标 UNKNOWN，不要把旧版本答案当现行。
```

##### 2.13.6 新手只练 4 件事（其余让 AI 补）

| # | 只练这个 | 达标标准（可自测） | 为什么不能省 |
|---|---|---|---|
| 1 | **走通一次闭环** | 用 MT 改一个方法（如把一个布尔改成 `return true`）→ 保存 → 更新压缩包 → 签名 → 卸载旧版 → 安装 → 打开看变化 | 没有闭环，AI 给的一切都是纸上谈兵 |
| 2 | **看懂 4 类 smali 行 + 5 条寄存器规则** | 任给 20 行 smali，能圈出 `const-string`（文案）、`if-*`（分支）、`invoke-*`（调用）、`return*`（出口），并说出 `.registers 8` 里 p0/p1 是哪两个 | 这是验收 AI 输出的最低门槛 |
| 3 | **现象 → 门禁** | 给一句提示文案（如「今日次数已用完」），能在 MT 里搜到显示它的方法，并说清它的 `if` 条件来自哪个方法/字段 | 定位能力=AI 替代不了的部分 |
| 4 | **验收三件套** | 飞行模式全流程 + 每条拦截文案逐条确认 + `adb logcat` 看 `AndroidRuntime`/`VerifyError` | 只有你能按手机 |

达到这 4 条后，剩下的（指令表、算法、命令、报错、文档、脚本）全部可以“用时问 AI”。

##### 2.13.7 一页对照：交给 AI 前 / 后你要做什么

| 阶段 | 你自己做 | 交给 AI | 回来的东西怎么验 |
|---|---|---|---|
| 拆包/判壳 | 解压看 `lib/`、`classes*.dex` 数量、有无 `libjiagu.so` 等；MT 看包信息 | 让 AI 教你“怎么判壳/这些 so 是什么” | 看目录实况，不以 AI 说的为准 |
| 定位 | 跑普查脚本；八路搜索；点开类确认 | 分诊表（类别/是否门禁/动作）；检索关键词 | 每条回 MT 点开，看是否真被 `if` 用 |
| 写补丁 | 选汇聚点；决定 4 招 | 按模板出 smali；复核（模板 V） | `smali assemble` 0 错 + `jadx` 回读一致 + 原版/改版 diff 只有预期变化 |
| 打包签名 | 跑重打包/对齐/签名；核对 sha256 与签名者 | 写脚本/命令 | `zipalign -c` 通过、`apksigner verify` v1/v2/v3 通过、条目逐条哈希一致 |
| 验收 | 飞行模式点完整流程；看 logcat | 写验收清单、把异常现象映射回类/方法 | 真机现象 + logcat 为准 |
| 收尾 | 归档 APK、补丁、说明 | 写说明文档、变更记录 | 自己再读一遍事实性（路径/哈希/数量） |

> 最后一句：**AI 时代逆向的分水岭不是“会不会背 smali”，而是“能不能把问题切成可验证的小块、并验证 AI 的每一块”。** 没加壳的包，切块和验证的成本都很低——这正是 AI 能帮你把 14 处补丁、54 条检验点、20 条对抗手法整成一本手册的原因；但每一条结论，仍然要能落回“哪个文件哪一行、哪条命令的输出、手机上哪个现象”。

#### 3. 正式打补丁（14 个方法，逐个复制粘贴）

> **历史记录**　以下内容对应当时的 6.14 样本。文中出现的行号和运行结果仅适用于文中所述环境。
> 每个方法定位方式都一样：**搜索类名 → 进类 → 在方法列表里点带指定签名的那一行 → 编辑 → 全选替换 → 保存**。
> 下面每个代码块就是“全选替换”用的完整新方法。代码块以 `.method` 开头、`.end method` 结尾。
> [附录 C](#10-附录-c-代码对照)保留了两个版本的对照资料。其中 C-09 包含分段摘要，C-15 只列出 smali。

---

##### 3.1 `util.SecurityHelper` —— 共 3 个方法（签名校验、环境检测）

定位：搜索类名 `SecurityHelper`（或翻 `com/example/runapp/util/` → `SecurityHelper`）。

###### 方法 1：`checkSecurity(Landroid/content/Context;)Z`
原内容很长（查签名 + 查调试器 + 查 frida）。

**为什么要改：** `DemoRunApp.onCreate()` 第一行就是 `if (!checkSecurity(this)) { SecurityGuard.block(this); return; }`。`checkSecurity` 会算当前签名证书的 SHA-256 和内置的 `a1b2c3d4…9f0e` 比，你用 MT 重新签名后证书一定变，不通过就把 App 标记为“被篡改”，之后**每个页面一创建就被踢到「检测到重打包」页**，其他补丁全部白搭。原方法还会查调试器（`Debug.isDebuggerConnected`、`/proc/self/status` 的 TracerPid）和 Frida（常见路径 + 27042 端口），命中就写 `env_suspicious` 标记并上报。整段换成 `return true`，这三件事全部不执行。

**全选替换成：**

```smali
.method public final checkSecurity(Landroid/content/Context;)Z
    .registers 2

    const/4 v0, 0x1

    return v0
.end method
```

###### 方法 2：`isEnvSuspicious(Landroid/content/Context;)Z`
**为什么要改：** 它读 `campus_run_prefs` 里的 `env_suspicious` 标记（24 小时内有效），而 `LicenseHelper` 发 `issue-token`/`verify` 时会把这个值放进请求 JSON 发给服务器。你自己测试时开过调试/Frida 一次，标记就会留在手机里并在之后每次请求被上报。改成恒 `false`，历史标记还在也不影响。

**全选替换成：**

```smali
.method public final isEnvSuspicious(Landroid/content/Context;)Z
    .registers 2

    const/4 v0, 0x0

    return v0
.end method
```

###### 方法 3：`isSuspicious(Landroid/content/Context;)Z`
**为什么要改：** 它是“签名不对 或 有调试器 或 有 Frida”的组合判断，原意是给需要时调用；重签名后它一定是 `true`。改成恒 `false` 堵死其他潜在调用点，属于保险补丁。

**全选替换成：**

```smali
.method public final isSuspicious(Landroid/content/Context;)Z
    .registers 2

    const/4 v0, 0x0

    return v0
.end method
```

保存 → 返回 → 保存 dex。

---

##### 3.2 `LicenseHelper` —— 共 4 个方法（授权）

定位：搜索类名 `LicenseHelper`（包路径 `com/example/runapp`）。

###### 方法 4：`verifyDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;`
**为什么要改：** 这是授权页和所有主页面共用的授权总入口：先看本地 token 是否新鲜（<240 秒），否则向 `api.php` 发 `issue-token`（带 `serial=SN-<android_id>`、`fingerprint`、`cert_fp`），服务器按白名单回 `authorized` + `token`，再发 `verify` 并校验响应 `sign = HMAC-SHA256(key=token, data=serial|1|ts)`。未授权设备拿到 `authorized=false` → 授权页停在「尚未授权，把序列号发给管理员」，永远进不了 `MainActivity`。我们改不了服务器白名单，但**页面只看这个返回对象的 `authorized` 字段**，所以直接让它恒返回“已授权”对象即可。`-1` 是代码里“永久”的约定（`daysLeft < 0` 显示「已 永 久 授 权」）。

**全选替换成：**

```smali
.method public final verifyDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
    .registers 8

    new-instance v0, Lcom/example/runapp/LicenseHelper$LicenseInfo;

    const/4 v1, 0x1

    const-string v2, "2099-12-31"

    const/4 v3, -0x1

    const/4 v4, 0x0

    const/4 v5, 0x0

    invoke-direct/range {v0 .. v5}, Lcom/example/runapp/LicenseHelper$LicenseInfo;-><init>(ZLjava/lang/String;ILjava/lang/String;Z)V

    return-object v0
.end method
```

###### 方法 5：`runCheckinDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;`
**为什么要改：** 和 `verifyDetailed` 同款逻辑，只是 `action=run-checkin`（开跑前再验一次授权并扣次数）。同样返回伪造的永久授权对象。

**全选替换成：**

```smali
.method public final runCheckinDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
    .registers 8

    new-instance v0, Lcom/example/runapp/LicenseHelper$LicenseInfo;

    const/4 v1, 0x1

    const-string v2, "2099-12-31"

    const/4 v3, -0x1

    const/4 v4, 0x0

    const/4 v5, 0x0

    invoke-direct/range {v0 .. v5}, Lcom/example/runapp/LicenseHelper$LicenseInfo;-><init>(ZLjava/lang/String;ILjava/lang/String;Z)V

    return-object v0
.end method
```

###### 方法 6：`verify(Landroid/content/Context;)Z`
**为什么要改：** 布尔包装：调 `verifyDetailed` 后把 `expire_at`/`days_left` 写进 prefs 并返回 `authorized`。虽然主要页面走的是 `verifyDetailed`，但留着它调原逻辑就还会联网、还会受服务器影响；直接 `return true` 一劳永逸。

**全选替换成：**

```smali
.method public final verify(Landroid/content/Context;)Z
    .registers 2

    const/4 v0, 0x1

    return v0
.end method
```

###### 方法 7：`runCheckin(Landroid/content/Context;)Z`
**为什么要改：** 布尔包装：`runCheckinDetailed` 且要求“非网络错误”。同理直接 `return true`。

**全选替换成：**

```smali
.method public final runCheckin(Landroid/content/Context;)Z
    .registers 2

    const/4 v0, 0x1

    return v0
.end method
```

保存 → 返回 → 保存 dex。

---

##### 3.3 `RunLimitHelper` —— 1 个方法（次数 + 跑单票据）

定位：搜索类名 `RunLimitHelper`。

###### 方法 8：`request(Landroid/content/Context;Ljava/lang/String;Lkotlin/jvm/functions/Function1;)V`
注意它是 **`private final`**（首行照抄下面，别写成 public）。**为什么要改：** 这是**次数/票据门禁的总出口**：`check()`（主页 `onResume` 刷新「今日剩余 x/y 次」和点「开始」时的判断）、`startRun()`（`start-run`）、`ensureRunTicket()`（选点页点「开始运动」时取 `runTicket`）三个入口最后都调它。它 POST `api.php` 的 `check-run`/`start-run`，把服务器回的 `allowed/remaining/limit/locked_until/unlock_text/msg/run_ticket` 塞进 `State` 回调：
- `allowed=false` 且 `lockedUntil>0` → 主页/选点页弹「今日次数已用完」，不进选点页；`allowed=false` 且无锁定 → 弹 msg「当前无法开始跑步」；
- `runTicket` 会被存进 `pendingTicket`/页面字段，后面取轨迹、进跑步页、结算全都要用它。

所以不改它，授权过了也照样“一次都跑不了”；改成直接回调 `State(放行=true, 9, 9, 0, 空, null, "LOCAL-TICKET-0001")`，三个入口同时放行，并且给每次跑步一个非空的本地票据。

**全选替换成：**

```smali
.method private final request(Landroid/content/Context;Ljava/lang/String;Lkotlin/jvm/functions/Function1;)V
    .registers 13

    new-instance v0, Lcom/example/runapp/RunLimitHelper$State;

    const/4 v1, 0x1

    const/16 v2, 0x9

    const/16 v3, 0x9

    const-wide/16 v4, 0x0

    const-string v6, ""

    const/4 v7, 0x0

    const-string v8, "LOCAL-TICKET-0001"

    invoke-direct/range {v0 .. v8}, Lcom/example/runapp/RunLimitHelper$State;-><init>(ZIIJLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    invoke-interface {p3, v0}, Lkotlin/jvm/functions/Function1;->invoke(Ljava/lang/Object;)Ljava/lang/Object;

    return-void
.end method
```

> 含义：`check/startRun/ensureRunTicket` 都调它，直接回调 `State(放行=true, 剩余=9, 上限=9, 锁定=0, 解锁文案="", 消息=null, 票据="LOCAL-TICKET-0001")`，不再联网。

保存 → 返回 → 保存 dex。

---

##### 3.4 `SecureChannel` —— 1 个方法（轨迹包，改公共方法，好找）

定位：搜索类名 `SecureChannel`。

###### 方法 9：`fetchRoutePack(Landroid/content/Context;Ljava/util/List;Ljava/lang/String;Lkotlin/jvm/functions/Function2;)V`
它是 `public final`，方法列表里很靠前/显眼。原方法体里会 `new Thread(...)` 去联网。**为什么要改：** 选点页点「开始运动」拿到 `runTicket` 后，就调它取轨迹。原逻辑是开线程 POST `api.php` 的 `route-pack`（带 `token`、`run_ticket`、画出的 `points`），服务器校验 token/票据/次数后返回 `iv`、`cipher`（AES-CBC，key=SHA-256(token)）、`sign`（HMAC）；客户端验 HMAC、解密，把二进制拆成经纬度列表交给回调；任何一步失败都会 Toast「获取轨迹失败 / 缺少跑单票据 / 授权已失效」并不进跑步页。我们没有真 token、票据是本地伪造的，服务器必然拒绝；而客户端拿到轨迹后**只是把它当“一串经纬度”用**。所以我们绕过网络：把页面已经画好的 `outline`（`List<Pair<纬度, 经度>>`）直接转成 `List<LatLng>`，包成 `RoutePack(list, 0.0)` 调回调——不碰 AES/HMAC，结果和服务器返回的正常轨迹等价。`distance` 传 `0.0` 是因为页面已经算过里程，只有 `>0` 才会覆盖它。

**全选替换成：**

```smali
.method public final fetchRoutePack(Landroid/content/Context;Ljava/util/List;Ljava/lang/String;Lkotlin/jvm/functions/Function2;)V
    .locals 8

    invoke-interface {p2}, Ljava/util/List;->size()I

    move-result v0

    const/4 v1, 0x2

    if-ge v0, v1, :cond_ok

    const/4 v0, 0x0

    const-string v1, "\u8f68\u8ff9\u592a\u77ed"

    invoke-interface {p4, v0, v1}, Lkotlin/jvm/functions/Function2;->invoke(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    return-void

    :cond_ok
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    invoke-interface {p2}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_loop
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_done

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lkotlin/Pair;

    invoke-virtual {v2}, Lkotlin/Pair;->getFirst()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Ljava/lang/Number;

    invoke-virtual {v3}, Ljava/lang/Number;->doubleValue()D

    move-result-wide v3

    invoke-virtual {v2}, Lkotlin/Pair;->getSecond()Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Ljava/lang/Number;

    invoke-virtual {v5}, Ljava/lang/Number;->doubleValue()D

    move-result-wide v5

    new-instance v7, Lcom/amap/api/maps/model/LatLng;

    invoke-direct {v7, v3, v4, v5, v6}, Lcom/amap/api/maps/model/LatLng;-><init>(DD)V

    invoke-virtual {v0, v7}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_loop

    :cond_done
    new-instance v1, Lcom/example/runapp/SecureChannel$RoutePack;

    const-wide/16 v2, 0x0

    invoke-direct {v1, v0, v2, v3}, Lcom/example/runapp/SecureChannel$RoutePack;-><init>(Ljava/util/List;D)V

    const-string v0, ""

    invoke-interface {p4, v1, v0}, Lkotlin/jvm/functions/Function2;->invoke(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    return-void
.end method
```

> 说明：`\u8f68\u8ff9\u592a\u77ed` 就是“轨迹太短”四个字的转义，**照抄别改**。
> 这方法把画出来的点（`p2`，`Pair(纬度, 经度)`）直接转成 `LatLng` 列表交给回调 `p4`，不联网。`p2/p4` 是参数寄存器名，MT 编辑 smali 时原样保留即可。
> 另一种改法是改 `fetchRoutePack$lambda$1`（名字带 `$` 的合成方法），效果一样；MT 里找不到 `$` 方法就用上面这个公共方法，二选一即可。
> 说明 2：改这个方法后，跟电脑脚本改 `fetchRoutePack$lambda$1` 的成品行为一致，只是改的入口不同。

保存 → 返回 → 保存 dex。

---

##### 3.5 `RemoteConfig` —— 3 个方法（远程强更/公告）

定位：搜索类名 `RemoteConfig`。

###### 方法 10：`get()Lcom/example/runapp/RemoteConfig$Config;`
**为什么要改：** `RemoteConfig` 在启动时会从 `api.example.com/remote_config.php` 拉一份用 RSA 签名的配置，`get()` 返回的就是这份“服务器遥控器”：`featureRun=false` 会让主页点「开始」弹「功能暂停」；`featureMap=false` 会让选点页进不去地图；`versionCodeMin>157` 会让 `RemoteGuard` 弹「版本过低」不可取消弹窗；`notice` 是公告弹窗；`runDailyLimit`/`tipsText`/`speedMs`/`speedPresets` 也会改变次数的默认上限和界面。不改它，哪怕今天全绕过，服务器明天一改配置又能把你锁死。改成恒返回内置 `DEFAULTS`（`featureRun=true, featureMap=true, versionCodeMin=0, notice=null, ...` 的安全出厂值），遥控器就永远“没有信号”。

**全选替换成：**

```smali
.method public final get()Lcom/example/runapp/RemoteConfig$Config;
    .registers 2

    sget-object v0, Lcom/example/runapp/RemoteConfig;->DEFAULTS:Lcom/example/runapp/RemoteConfig$Config;

    return-object v0
.end method
```

> `DEFAULTS` 全大写，别写成 `defaults`。

###### 方法 11：`loadCached(Landroid/content/Context;)V`
**为什么要改：** 它从 `SharedPreferences(remote_config)` 读上次缓存的服务器配置并生效——上次运行若存过“功能暂停/强制更新”的配置，重装或清数据前会一直生效。置空后不读缓存，配合 `get()` 恒返回 `DEFAULTS`，状态永远是本地的安全默认值。

**全选替换成：**

```smali
.method public final loadCached(Landroid/content/Context;)V
    .registers 2

    return-void
.end method
```

###### 方法 12：`refresh(Landroid/content/Context;Lkotlin/jvm/functions/Function1;)V`
**为什么要改：** 它是真正联网拉 `remote_config.php` 并验签更新 `current` 的地方（`DemoRunApp.onCreate` 和授权页同意隐私后都会调用），拉下来后还会写缓存。置空后不联网、不验签、不写缓存，服务器再也没有入口改本地这份配置。

**全选替换成：**

```smali
.method public final refresh(Landroid/content/Context;Lkotlin/jvm/functions/Function1;)V
    .registers 3

    return-void
.end method
```

> 效果：`featureRun/featureMap` 恒 true、`versionCodeMin` 恒 0（不强制更新）、无公告、`runDailyLimit` 走默认 0。不联网拉配置，服务器再怎么改远程配置都没用。

保存 → 返回 → 保存 dex。

---

##### 3.6 `RemoteGuard` —— 1 个方法（强制更新弹窗/公告）

定位：搜索类名 `RemoteGuard`。

###### 方法 13：`apply(Landroid/app/Activity;)V`
**为什么要改：** `MainActivity.onAuthorized()` 里调它，干两件事：`showNotice(cfg.notice)` 弹公告、`enforceVersion(cfg)` 在 `currentVc < versionCodeMin` 时弹“版本过低”强制更新弹窗。严格说 `get()` 已恒返回 `DEFAULTS`（`notice=null`、`versionCodeMin=0`）后它已经什么都不弹；这里置空是第二道保险（万一别处改了 `current` 或被后续版本复用），成本一行代码。

**全选替换成：**

```smali
.method public final apply(Landroid/app/Activity;)V
    .registers 2

    return-void
.end method
```

保存 → 返回 → 保存 dex。

---

##### 3.7 `UpdateHelper` —— 1 个方法（OTA 强制更新）

定位：搜索类名 `UpdateHelper`（类比较大，方法多，别点错）。

###### 方法 14：`checkUpdate(Landroid/content/Context;Lkotlin/jvm/functions/Function1;)V`
**为什么要改：** 授权页进入主页前会调它：协程请求 `ota.example.com/dl/update.php`（带 `serial`），用内置 RSA 公钥验响应签名，得到 `UpdateInfo(versionCode, versionName, url, sha256, note, force...)`；若 `url` 非空、`versionCode > 157` 且 `force=true` → `showForceUpdate` 弹**不可取消**的「必须更新 vX」对话框，进不了主页。改成直接回调 `null`：授权页收到 `null` 就 `enterMain()`；设置页手动点检查更新会收到 null → 提示「检查更新失败」，没有副作用。

**全选替换成：**

```smali
.method public final checkUpdate(Landroid/content/Context;Lkotlin/jvm/functions/Function1;)V
    .registers 4

    const/4 v0, 0x0

    invoke-interface {p2, v0}, Lkotlin/jvm/functions/Function1;->invoke(Ljava/lang/Object;)Ljava/lang/Object;

    return-void
.end method
```

> 效果：许可页/设置页的“检查更新”都收到 null（= 没有新版本），许可页直接进主页。设置里手动点检查更新会提示「检查更新失败」，属正常现象。

保存 → 返回 → 保存 dex → **一路返回**到 APK 压缩包界面 → 提示更新压缩包时点「**确定**」→ 退到文件列表。

---

#### 4. 检查修改是否真的写进了 APK

查看文件内容和运行程序回答的是两个问题。前者能说明文件里有什么，后者才能说明某次运行时发生了什么。记录结果时，请把两项分开。

**记录示例**　“把 3 交给计数器，返回 4”描述的是本次计算。“关闭后再次打开，屏幕仍显示 4”描述的是另一次观察。即使两个数字相同，两句话也不能互相替代。
回到 `/sdcard/MT工作/`，点 `6.14_work.apk` → 查看 → 点 `classes3.dex` → Dex 编辑器++（不用改，只看）：
- 搜索 `SecurityHelper` → 进类 → 看 `checkSecurity` 方法是不是只剩 4 行（`.registers 2 / const/4 v0, 0x1 / return v0 / .end method`）。不是的话说明当时没保存/没更新压缩包，回去补。
- 再抽查 `LicenseHelper.verifyDetailed`、`RunLimitHelper.request` 两个。
- 抽查完直接返回，**不要点保存**（避免又触发一次写入）。

---

#### 5. 签名（MT 一键完成）

签名能帮助系统检查安装包的完整性和签名者身份。看到签名信息，并不能据此判断程序的行为是否符合预期。
1. 在 `/sdcard/MT工作/` 文件列表，**长按（或点击）`6.14_work.apk`** → 菜单里找「**签名**」。
2. 弹出签名设置：
   - 签名方案：**V1、V2、V3 全勾**（minSdk 是 23，必须 V1；安卓高版本要 V2/V3）。
   - 密钥：选「**默认**」（MT 内置测试密钥即可。因为签名校验已经被我们改成恒 true 了，用什么密钥都能过；想用自己的 keystore 也行：选「自定义」→ 选 `.keystore/.jks/.p12` 文件 → 输密码）。
3. 点确定 → 等几秒（30MB 的包要一会儿）→ 提示签名成功。
4. 同目录会生成一个签名后的文件（MT 一般输出成 `6.14_work_sign.apk` 或 `6.14_work.signed.apk` 之类，**以 MT 提示的文件名为准**）。
5. （可选）验证：点签名后的文件 →「APK 信息」→ 看签名信息里有 v1/v2/v3；或点「查看」→ 根目录 `META-INF` 下出现新的签名文件即成功。

> “无法解析”是一条现象描述。仅凭这几个字，不能断定是哪一步出了问题。

---

#### 6. 安装 + 实测（照着点）

**数据提醒**　卸载应用可能清除本地记录。仅阅读案例无需卸载应用。下面是当时测试环境中的观察记录。

1. 原记录将卸载旧版列为第一步。实际能否覆盖安装取决于系统的更新条件。
2. 在 MT 点击签名后的 APK（如 `6.14_work_sign.apk`）→「**安装**」→ 如提示「未知来源」按系统引导开一次权限 → 安装。
3. 以下现象只描述当时设备上的表现，无法单独证明远端数据发生变化。

| 步骤 | 应该看到 | 说明 |
|---|---|---|
| 首次启动 | 隐私弹窗（同意/不同意） | 点同意 |
| 1~2 秒后 | 页面显示「已 永 久 授 权 / ✓ 永久有效 · 无需重复验证」 | 授权层补丁生效 |
| 再约 0.6 秒 | 自动进入主界面，底部/卡片显示「今日剩余 9 / 9 次」 | `request` 放行补丁生效 |
| 点「开始」 | 直接进入选点地图页（无“次数已用完/功能暂停”弹窗） | 次数 + RemoteConfig 补丁生效 |
| 画轨迹 → 点「开始运动」 | 不提示「获取轨迹失败」，直接进入跑步页开始计时 | `SecureChannel` 补丁生效 |
| 跑完点停止 | 弹出领卡弹窗，无异常闪退 | `finish-run` 客户端本来只写日志，不影响 |
| 下拉通知栏 → 开**飞行模式** → 杀掉 App 重开 | 上面流程照样全通 | 证明不再依赖服务器 |

> 首次打开如果弹“检查更新失败”之类的 toast，不用管（我们把更新检查改成了回调 null）。
> APK 备份保存的是安装包。即使重新安装应用，原来的个人数据也未必能够恢复。

---

#### 7. MT 里最容易踩的坑（对着查）

先记下提示原文、出现的界面、版本号和当时的操作。同一句提示可能有不同原因。表里的解释是旧版案例的排查记录，不能只看一条消息就下结论。

| 观察到的现象 | 可能原因 | 旧版记录 |
|---|---|---|
| 打开类/方法跟本文写的不一样、搜不到 `SecurityHelper` | 打开错了 dex（MT 进了 `classes.dex` 或没勾 `classes3.dex`） | 退出，重新点 `classes3.dex` → Dex 编辑器++ → 勾 `classes3.dex` |
| 保存时报错 `... expected / got ...`、`Invalid ...` 或红色报错行 | 粘贴时少了 `.end method`、用了中文弯引号 `“ ”`、大小写抄错、方法首行修饰符不对 | 重新全选粘贴本文对应代码块（**建议直接复制粘贴，别手打**）；`const-string` 的引号必须是英文 `"`；`DEFAULTS` 全大写；`request` 首行是 `private final` |
| 打开 App 直接进「检测到重打包」页 | `checkSecurity` 没替换成功，或改完没“更新压缩包”，或装的还是旧包 | 回第 4 步核对方法内容；确认改完点过“更新压缩包”；重新签名并卸载重装 |
| 授权页显示「尚未授权/网络异常」 | `verifyDetailed`/`verify` 没改对 | 重新核对 4 个 LicenseHelper 方法 |
| 进到主页但显示「今日次数已用完」或点开始弹“次数已用完” | `RunLimitHelper.request` 没生效 | 重新核对方法 8，注意首行 `private final`、寄存器 `.registers 13` |
| 点开始→提示「轨迹太短」以外的“获取轨迹失败/缺少跑单票据”或一直转圈 | `SecureChannel` 两个方法都还没生效 | 核对方法 9 是否已改且保存；如改了公共 `fetchRoutePack` 仍失败，顺手把 `fetchRoutePack$lambda$1` 也替换成同逻辑（一般不需要） |
| 启动/进入主页弹「版本过低/必须更新」或「功能暂停」 | `RemoteConfig` 三个方法或 `RemoteGuard.apply` 漏改 | 重新核对方法 10~13 |
| 安装时显示 `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | 已安装的版本与更新包可能不兼容 | 先保留数据，核对包来源和系统报错，避免直接卸载 |
| 解析包错误/安装失败 | 签名时没勾 V1（minSdk 23），或 APK 没对齐/损坏 | 重新签名，V1/V2/V3 全勾；仍不行用备份重新走流程 |
| 改完打开闪退 | 更可能是某个方法粘贴串行/漏了 `.registers`/少了 `return-void` 那行 | 用备份重来，每改一个类就保存并回读一次 |
| 设置里点「检查更新」提示失败 | 正常 | 无视 |
| 改完重启手机后又变回去了？ | 不可能，改动在 APK 里；多半你装的是没改的包 | 看已安装版本/包文件时间，确认装的是 `*_sign.apk` |

---

#### 8. 以后想自己分析新版，MT 里怎么找门禁

版本更新后，类名、文件布局和方法行为都可能变化。旧版本的观察结果仅作历史参考。
> 方法论（14 类检验 + 八路普查 + AI 分诊/查漏 + 54 条全量清单）见 2.10 节。

> 定位授权函数的基础方法见 2.5 节；本节偏“拿到新版后的关键词清单”。

1. 在新 APK 的 `classes*.dex` → Dex 编辑器++ → 放大镜 → 搜索类型选「**字符串**」或「**类名**」，搜这些词：
   `license`、`verify`、`token`、`sign`、`hmac`、`Security`、`Guard`、`Remote`、`Update`、`ticket`、`action`、`checkSignature`、`frida`、`allowed`、`check-run`、`start-run`。
2. 找到可疑类后，类详情页右上角菜单可切「**翻译**」模式（把 smali 翻成 Java 伪代码，只读），先看懂“谁调用谁、返回什么”。
3. 真正的搜索捷径是**字符串搜索**：比如搜 `"run_ticket"` 能看到哪些类在处理票据；搜 `已 永 久 授 权` 能看到 `LicenseActivity`。
4. 改的优先级永远是：签名校验（否则装完就进 Tamper 页）→ 授权（否则进不了主页）→ 次数/ticket → 轨迹包 → 远程配置/更新（否则过两天被服务器强更）。
5. 不要用会员功能里的“一键去除签名校验/去壳”：本 App 的签名校验是钉死证书 SHA-256 的，一键功能未必覆盖，还可能往 Manifest 塞东西把包改坏；手工改 `checkSecurity` 最干净。

### 09 旧版差异与备忘

#### 9. 附录：如果你要改的是 6.05（旧版）

本节只记录 6.05。对照笔记时，建议把版本号写在文件名和行号前面，避免把两个版本的同名文件混在一起。
6.05 的类名是混淆的、只有 1 个 `classes.dex`（没有 `classes3.dex`），补丁只有 3 处（都在 `classes.dex` 里）：

| 旧版位置（MT 搜索） | 怎么改 |
|---|---|
| 类 `com.example.runapp.r`（搜索类名 `r`，包 `com/example/runapp` 下）方法 `o(Landroid/content/Context;)Lcom/example/runapp/q;` 和 `m(Landroid/content/Context;)Lcom/example/runapp/q;` | 整个方法替换为 `new q(true,"2099-12-31",-1,null,false)` 并返回，构造描述符 `(ZLjava/lang/String;ILjava/lang/String;Z)V`（写法和本教程 3.2 的 `LicenseInfo` 那段一模一样，只是类名换成 `q`） |
| 类 `U.e`（包 `U`，类 `e`）方法 `k(Lcom/example/runapp/DemoRunApp;)Z` | 替换为 `.registers 2 / const/4 v0, 0x1 / return v0` |
| 类 `V.l`（包 `V`，类 `l`）方法 `run()V` 里 | 找到标签 `:goto_1ff`，在它下一行（`new-instance v0, Landroid/os/Handler;` 之前）插入一段 `new State(...)` 覆盖（比 6.14 麻烦，不推荐新手先动 6.05） |

---

#### 10. 操作口诀（贴在手机备忘录里）

如果只想检验自己是否读懂，可以先回答三个问题。这个方法接收了什么？中间哪一步改变了数值？最终由谁收到结果？
```
1 备份：原包改名 原版备份_别动.apk，复制一份 6.14_work.apk
2 进包：点 APK → 查看 → 点 classes3.dex → Dex 编辑器++ → 勾 classes3.dex
3 搜索：放大镜 → 类名 → SecurityHelper
4 替换：点方法 → 编辑 → 全选 → 粘贴整段 → 保存
5 写回：退出 → 保存dex → 返回压缩包 → 确定更新
6 签名：文件列表点 APK → 签名 → V1+V2+V3 全勾 → 默认密钥 → 出 *_sign.apk
7 安装：先卸载旧版 → 点签名包安装 → 同意隐私 → 已永久授权 → 9/9 → 断网也能跑
```

---

---

---

---

---

---

---

### 10 附录 C 代码对照

<span id="11-附录-c614-原版-vs-改版逐行对比四份代码全逐行注释" class="mt-old-link"></span>

<span class="mt-old-link" id="11-附录-c614-原版与改版对照逐行注释与分段摘要"></span>

[回到计数器对照练习](#mt-compare) · [回到全文目录](#mt-start)

**6.14 历史资料。** 主案例从 C-01 到 C-14，C-15 是补充记录。大部分条目依次展示两份反编译 Java 和两份 smali。**C-09** 将原版 smali 的 724 行按 14 段概述。**C-15** 只提供两份 smali。

**行号怎么看？** 每组只标一次原文件行号。宽屏左栏是代码，右栏是这行的注释。手机上，注释紧跟在同一行代码下面。换行后仍属于同一组，直到下一个行号出现。原版依据 `re2/smali_src3` 与 `re2/jadx_out`，改版依据 `re2/smali_patched3` 与 `re2/jadx_patched`。同一个行号在不同文件里未必指向同一个动作。原版摘录省略了部分空行、调试信息和注解，说明文字也可能单独占行。因此，屏幕上的行数、文件的行数和执行的指令数往往不同。

**注释里的箭头**表示接下来读到的位置。“否则”是条件不成立时的另一种情况。注释和行号只属于本文，复制保留原文里的行号和分隔符，便于核对资料。

<details class="mt-quiz"><summary>为什么有些原文中的行号不连续？</summary><p>假设文件第 8 行写声明，第 9 行是空行，第 10 行才写下一句。摘录略去空行后，你会连续看到 8 和 10。相反，一条长注释在小屏幕上可能折成好几行，也不会因此多出几条指令。</p></details>

| 编号 | 方法 | 原版 smali | 改版 smali | 动作 | 改版做了什么 |
|---|---|---:|---:|---|---|
| C-01 | `SecurityHelper.checkSecurity` | 67 | 7 | ① 恒真 | 整个方法只剩 `return true`，三类校验一次都不执行 |
| C-02 | `SecurityHelper.isEnvSuspicious` | 72 | 7 | ② 恒假 | 恒 `return false` |
| C-03 | `SecurityHelper.isSuspicious` | 39 | 7 | ② 恒假 | 恒 `return false`（保险补丁，堵死其它调用方） |
| C-04 | `LicenseHelper.verifyDetailed` | 95 | 19 | ③ 换对象 | 直接 `new LicenseInfo(true, "2099-12-31", -1, null, false)` 返回 |
| C-05 | `LicenseHelper.runCheckinDetailed` | 93 | 19 | ③ 换对象 | 与 `verifyDetailed` 完全相同的伪造永久授权对象 |
| C-06 | `LicenseHelper.verify` | 63 | 7 | ① 恒真 | 恒 `return true` |
| C-07 | `LicenseHelper.runCheckin` | 31 | 7 | ① 恒真 | 恒 `return true` |
| C-08 | `RunLimitHelper.request` | 26 | 25 | ③ 换对象 | 不再起线程、不发请求，直接 `new State(...)` 同步回调 `onResult` |
| C-09 | `SecureChannel.fetchRoutePack\$lambda\$1` | 724 | 82 | ④ 断源 | 不联网，直接把 outline 的 `List<Pair<纬度,经度>>` 转成 `List<LatLng>`，以 `RoutePack(list, 0.0)` 回调；只保留「点数 < 2 → 轨迹太短」 |
| C-10 | `RemoteConfig.get` | 8 | 7 | ④ 断源 | 恒返回类加载时创建的 `DEFAULTS` 对象（`versionCodeMin=0`、`featureRun=true`、`featureMap=true`、`notice=null` 等安全值） |
| C-11 | `RemoteConfig.loadCached` | 103 | 5 | ④ 断源 | 空方法 |
| C-12 | `RemoteConfig.refresh` | 50 | 5 | ④ 断源 | 空方法（不置 inFlight、不起线程、不联网、不 RSA 验签、不写缓存、不回调） |
| C-13 | `RemoteGuard.apply` | 26 | 5 | ④ 断源 | 空方法 |
| C-14 | `UpdateHelper.checkUpdate` | 45 | 9 | ④ 断源 | 直接 `onResult.invoke(null)`（= 没有新版本） |

> 行数按原文件计（含空行与 `.line`）。`SecureChannel` 原版 724 → 改版 82，体量最大。

#### C.0 先看结论：14 处改动只有 5 种改法

| 改法 | 用在哪 | 原版行数 → 改版行数 |
|---|---|---|
| 布尔整段 `return true` | `checkSecurity`、`verify`、`runCheckin` | 67→7、63→7、31→7 |
| 布尔整段 `return false` | `isEnvSuspicious`、`isSuspicious` | 72→7、39→7 |
| `new 结果对象` 直接返回 | `verifyDetailed`、`runCheckinDetailed` | 95→19、93→19 |
| `new State(...)` 同步回调 | `request` | 26→25 |
| 空方法 / 换静态字段 / 回调 null / 本地造数据 | `get`、`loadCached`、`refresh`、`apply`、`checkUpdate`、`fetchRoutePack$lambda$1` | 8→7、103→5、50→5、26→5、45→9、724→82 |

---


#### C-01 `checkSecurity` —— 启动总闸（签名校验 + 反调试 + 反 Frida）

**位置**：smali 原版 `util/SecurityHelper.smali` L737–803（67 行） → 改版 L737–743（7 行）；Java 原版 `util/SecurityHelper.java` L71–90（20 行） → 改版 L39–41（3 行）。  
**动作**：① 恒真　　**方法**：`SecurityHelper.checkSecurity`

**为什么改**：原版：先 `checkSignature(context)`，不过就 `Log.e` 并 `return false`（上层 `DemoRunApp.onCreate` 拿到 false 就 `SecurityGuard.block`）；过了再查调试器、Frida，命中只写可疑标记，最终仍 `return true`。改版：整个方法只剩 `return true`，三类校验一次都不执行。

**① 原版 Java（逐行注释）**

```java
  71|     public final boolean checkSecurity(Context context) { │ 方法 checkSecurity(Context context)→boolean（public
                                                                │ final）
  72|         Intrinsics.checkNotNullParameter(context, "context");
                                                                │ Kotlin 样板（非空检查）
  73|         boolean z = false;
  74|         if (!checkSignature(context)) {                   │ 若 !checkSignature(context)；注：第 1 道：签名不过直接
                                                                │ false
  75|             Log.e(TAG, "APK 签名校验失败 —— 疑似重打包/篡改");
                                                                │ 日志（错误）
  76|             return false;                                 │ 返回 false
  77|         }
  78|         if (isDebuggerAttached()) {                       │ 若 isDebuggerAttached()；注：第 2 道：调试器
  79|             Log.w(TAG, "检测到调试器附加");               │ 日志（警告）
  80|             z = true;                                     │ z = true
  81|         }
  82|         if (detectFridaPresent()) {                       │ 若 detectFridaPresent()；注：第 3 道：Frida
  83|             Log.w(TAG, "检测到 Frida 环境");              │ 日志（警告）
  84|             z = true;                                     │ z = true
  85|         }
  86|         if (z) {                                          │ 若 z；注：命中只标记，仍返回 true
  87|             markSuspicious(context);                      │ 调 markSuspicious(context)
  88|         }
  89|         return true;                                      │ 返回 true
  90|     }
```

**② 改版 Java（逐行注释）**

```java
  39|     public final boolean checkSecurity(Context context) { │ 方法 checkSecurity(Context context)→boolean（public
                                                                │ final）
  40|         return true;                                      │ 返回 true
  41|     }
```

**③ 原版 smali（逐行注释；L737–803，共 33 行指令）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（57 个展示行，含说明）</summary>

```smali
 737| .method public final checkSecurity(Landroid/content/Context;)Z
                                                                │ 方法 checkSecurity(Context)→boolean（public final）
 738|     .registers 6                                          │ 寄存器 6 个
 740|     const-string v0, "context"                            │ v0="context"
 742|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
 745|     invoke-direct {p0, p1}, Lcom/example/runapp/util/SecurityHelper;->checkSignature(Landroid/content/Context;)Z
                                                                │ 调 checkSignature(p0,p1)→boolean；注：第 1 道：签名校
                                                                │ 验（内部把证书 SHA-256 与 EXPECTED_SIGNATURE_SHA256 比
                                                                │ 对）
 747|     move-result v0                                        │ v0=上步返回值
 749|     const/4 v1, 0x0                                       │ v1=0
 752|     const-string v2, "SecurityHelper"                     │ v2="SecurityHelper"
 754|     if-nez v0, :cond_14                                   │ v0≠0 → L765 跳过失败块→查调试器 ｜ 否则 → L757 进失败
                                                                │ 块→return false；注：checkSignature=false（v0=0）时不
                                                                │ 跳，往下走失败块
 757|     const-string p1, "APK \u7b7e\u540d\u6821\u9a8c\u5931\u8d25 \u2014\u2014 \u7591\u4f3c\u91cd\u6253\u5305/\u7be1\u6539"
                                                                │ p1="APK 签名校验失败 —— 疑似…"
 759|     invoke-static {v2, p1}, Landroid/util/Log;->e(Ljava/lang/String;Ljava/lang/String;)I
                                                                │ 调 Log.e(v2,p1)→int（丢弃）
 761|     return v1                                             │ 返回 v1；注：返回 false → 上层 DemoRunApp.onCreate
                                                                │ 会 SecurityGuard.block
 764|     :cond_14
 765|     invoke-direct {p0}, Lcom/example/runapp/util/SecurityHelper;->isDebuggerAttached()Z
                                                                │ 调 isDebuggerAttached(p0)→boolean；注：第 2 道：调试器
                                                                │ 检测
 767|     move-result v0                                        │ v0=上步返回值
 769|     const/4 v3, 0x1                                       │ v3=1
 771|     if-eqz v0, :cond_21                                   │ v0==0 → L782 跳过标记→查 Frida ｜ 否则 → L774 命中调试
                                                                │ 器→标记 v1=1
 774|     const-string v0, "\u68c0\u6d4b\u5230\u8c03\u8bd5\u5668\u9644\u52a0"
                                                                │ v0="检测到调试器附加"
 776|     invoke-static {v2, v0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I
                                                                │ 调 Log.w(v2,v0)→int（丢弃）
 778|     move v1, v3                                           │ v1=v3
 781|     :cond_21
 782|     invoke-direct {p0}, Lcom/example/runapp/util/SecurityHelper;->detectFridaPresent()Z
                                                                │ 调 detectFridaPresent(p0)→boolean；注：第 3 道：Frida
                                                                │ 检测
 784|     move-result v0                                        │ v0=上步返回值
 786|     if-eqz v0, :cond_2d                                   │ v0==0 → L796 跳过标记→看 v1 ｜ 否则 → L789 命中 Frida→
                                                                │ 标记 v1=1
 789|     const-string v0, "\u68c0\u6d4b\u5230 Frida \u73af\u5883"
                                                                │ v0="检测到 Frida 环境"
 791|     invoke-static {v2, v0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I
                                                                │ 调 Log.w(v2,v0)→int（丢弃）
 793|     move v1, v3                                           │ v1=v3
 795|     :cond_2d
 796|     if-eqz v1, :cond_32                                   │ v1==0 → L802 直接 return true ｜ 否则 → L799
                                                                │ markSuspicious→仍 return true；注：调试器或 Frida 命中
                                                                │ （v1=1）才调 markSuspicious
 799|     invoke-direct {p0, p1}, Lcom/example/runapp/util/SecurityHelper;->markSuspicious(Landroid/content/Context;)V
                                                                │ 调 markSuspicious(p0,p1)
 801|     :cond_32
 802|     return v3                                             │ 返回 v3；注：方法最终恒返回 v3=1（可疑只做标记，不拦启
                                                                │ 动）
 803| .end method
```

</details>

**④ 改版 smali（逐行注释；L737–743）**

```smali
 737| .method public final checkSecurity(Landroid/content/Context;)Z
                                                                │ 方法头：checkSecurity(Context)Z
 738|     .registers 2                                          │ 寄存器从 6 缩到 2：方法有 2 个参数位（p0=this、p1=
                                                                │ Context）占满 v0/v1；v0 直接当返回值寄存器（this 不再
                                                                │ 使用）
 740|     const/4 v0, 0x1                                       │ const/4 v0, 0x1：v0 = 1（true）
 742|     return v0                                             │ 直接返回 true —— 原版的 checkSignature /
                                                                │ isDebuggerAttached / detectFridaPresent 三个调用全被删
 743| .end method                                               │ 结束
```

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L737–743 | L737–743 | 方法头与 `.registers`：`.registers 6` → `.registers 2` |
| L745–761 | L740 | 原版调 `checkSignature`、失败 `Log.e` 并 `return false` → 整段删除，直接 `const/4 v0, 0x1` |
| L764–800 | L740 | 原版 `isDebuggerAttached()` / `detectFridaPresent()` / `markSuspicious()` 三段 → 全部删除 |
| L802 | L742 | 原版 `return v3`（v3=1 恒真）→ `return v0`（v0=1） |


#### C-02 `isEnvSuspicious` —— 读历史可疑标记（24 小时内）

**位置**：smali 原版 `util/SecurityHelper.smali` L890–961（72 行） → 改版 L830–836（7 行）；Java 原版 `util/SecurityHelper.java` L100–115（16 行） → 改版 L43–45（3 行）。  
**动作**：② 恒假　　**方法**：`SecurityHelper.isEnvSuspicious`

**为什么改**：原版：读 `campus_run_prefs` 的 `env_suspicious` / `env_suspicious_at`，24 小时内为 true，否则清掉标记并返回 false。它会被 `LicenseHelper` 当请求字段 `env_suspicious` 发给服务器。改版：恒 `return false`。

**① 原版 Java（逐行注释）**

```java
 100|     public final boolean isEnvSuspicious(Context context) {
                                                                │ 方法 isEnvSuspicious(Context context)→boolean（public
                                                                │ final）
 101|         Intrinsics.checkNotNullParameter(context, "context");
                                                                │ Kotlin 样板（非空检查）
 102|         try {                                             │ try 开始
 103|             SharedPreferences sharedPreferences = context.getSharedPreferences("campus_run_prefs", 0);
                                                                │ 调 SharedPreferences sharedPreferences = context…；注
                                                                │ ：prefs 文件 campus_run_prefs
 104|             if (!sharedPreferences.getBoolean("env_suspicious", false)) {
                                                                │ 若 !sharedPreferences.getBoolean("env_suspicious",
                                                                │ false)
 105|                 return false;                             │ 返回 false
 106|             }
 107|             long j = sharedPreferences.getLong("env_suspicious_at", 0L);
                                                                │ 调 long j = sharedPreferences.getLong("env_suspi…
 108|             if (j != 0 && System.currentTimeMillis() - j <= 86400000) {
                                                                │ 若 j != 0 && System.currentTimeMillis() - j <=
                                                                │ 86400000；注：24 小时内为 true
 109|                 return true;                              │ 返回 true
 110|             }
 111|             resetSuspicious(context);                     │ 调 resetSuspicious(context)
 112|         } catch (Exception unused) {                      │ 捕获 Exception unused
 113|         }
 114|         return false;                                     │ 返回 false
 115|     }
```

**② 改版 Java（逐行注释）**

```java
  43|     public final boolean isEnvSuspicious(Context context) {
                                                                │ 方法 isEnvSuspicious(Context context)→boolean（public
                                                                │ final）
  44|         return false;                                     │ 返回 false
  45|     }
```

**③ 原版 smali（逐行注释；L890–961，共 39 行指令）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（54 个展示行，含说明）</summary>

```smali
 890| .method public final isEnvSuspicious(Landroid/content/Context;)Z
                                                                │ 方法 isEnvSuspicious(Context)→boolean（public final）
 891|     .registers 7                                          │ 寄存器 7 个
 893|     const-string v0, "context"                            │ v0="context"
 895|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
 897|     const/4 v0, 0x0                                       │ v0=0
 900|     :try_start_6
 901|     const-string v1, "campus_run_prefs"                   │ v1="campus_run_prefs"；注：prefs 文件名
                                                                │ campus_run_prefs
 903|     invoke-virtual {p1, v1, v0}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;
                                                                │ 调 Context.getSharedPreferences(p1,v1,v0)→
                                                                │ SharedPreferences
 905|     move-result-object v1                                 │ v1=上步返回对象
 908|     const-string v2, "env_suspicious"                     │ v2="env_suspicious"
 910|     invoke-interface {v1, v2, v0}, Landroid/content/SharedPreferences;->getBoolean(Ljava/lang/String;Z)Z
                                                                │ 调 SharedPreferences.getBoolean(v1,v2,v0)→boolean；注
                                                                │ ：读布尔 env_suspicious（缺省 false）
 912|     move-result v2                                        │ v2=上步返回值
 914|     if-nez v2, :cond_15                                   │ v2≠0 → L920 继续判 24h 内 ｜ 否则 → L916 return false
 916|     return v0                                             │ 返回 v0；注：没有标记 → 直接返回 0
 919|     :cond_15
 920|     const-string v2, "env_suspicious_at"                  │ v2="env_suspicious_at"
 922|     const-wide/16 v3, 0x0                                 │ v3/v4=0
 924|     invoke-interface {v1, v2, v3, v4}, Landroid/content/SharedPreferences;->getLong(Ljava/lang/String;J)J
                                                                │ 调 SharedPreferences.getLong(v1,v2,v3,v4)→long
 926|     move-result-wide v1                                   │ v1/v2=上步返回值
 928|     cmp-long v3, v1, v3                                   │ v3=比较(v1,v3)
 930|     if-eqz v3, :cond_30                                   │ v3==0 → L955 resetSuspicious→return false ｜ 否则 →
                                                                │ L933 算 now−标记时间
 933|     invoke-static {}, Ljava/lang/System;->currentTimeMillis()J
                                                                │ 调 System.currentTimeMillis()→long
 935|     move-result-wide v3                                   │ v3/v4=上步返回值
 937|     sub-long/2addr v3, v1                                 │ v3=v3-v1；注：now − env_suspicious_at（毫秒）
 939|     const-wide/32 v1, 0x5265c00                           │ v1/v2=86400000；注：0x5265c00 = 86,400,000 毫秒 = 24
                                                                │ 小时
 941|     cmp-long v1, v3, v1                                   │ v1=比较(v3,v1)
 943|     if-lez v1, :cond_2e                                   │ v1≤0 → L948 return 1（可疑） ｜ 否则 → L945
                                                                │ resetSuspicious→return false；注：超过 24h → 跳 :
                                                                │ goto_30 清标记并返回 0
 945|     goto :goto_30                                         │ → L955 调 SecurityHelper.re…
 947|     :cond_2e
 948|     const/4 p1, 0x1                                       │ p1=1；注：24h 内 → 返回 1（可疑）
 950|     return p1                                             │ 返回 p1
 953|     :cond_30
 954|     :goto_30
 955|     invoke-virtual {p0, p1}, Lcom/example/runapp/util/SecurityHelper;->resetSuspicious(Landroid/content/Context;)V
                                                                │ 调 resetSuspicious(p0,p1)
 956|     :try_end_33
 957|     .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_33} :catch_33
                                                                │ 异常表：try 出错→:catch_33
 959|     :catch_33
 960|     return v0                                             │ 返回 v0
 961| .end method
```

</details>

**④ 改版 smali（逐行注释；L830–836）**

```smali
 830| .method public final isEnvSuspicious(Landroid/content/Context;)Z
                                                                │ 方法头：isEnvSuspicious(Context)Z
 831|     .registers 2                                          │ 寄存器从 7 缩到 2：p0(this) 在 v0、p1(Context) 在 v1；
                                                                │ v0 复用作返回值寄存器
 833|     const/4 v0, 0x0                                       │ v0 = 0（false）
 835|     return v0                                             │ 返回 false —— 不再读 prefs、不再 resetSuspicious
 836| .end method                                               │ 结束
```

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L891 | L830 | `.registers 7` → `.registers 2` |
| L900–960 | L833 | 原版 `try` 块（getSharedPreferences → getBoolean → 比较 0x5265c00=86400000ms → true/false / resetSuspicious）整段删除 |
| L959–960 | L833 | 原版 `catch` 也返回 v0=0 → 改版直接 `return v0` |

#### C-03 `isSuspicious` —— 签名/调试器/Frida 三合一判断

**位置**：smali 原版 `util/SecurityHelper.smali` L963–1001（39 行） → 改版 L838–844（7 行）；Java 原版 `util/SecurityHelper.java` L190–193（4 行） → 改版 L47–49（3 行）。  
**动作**：② 恒假　　**方法**：`SecurityHelper.isSuspicious`

**为什么改**：原版：`!checkSignature || isDebuggerAttached || detectFridaPresent` 时返回 true。改版：恒 `return false`（保险补丁，堵死其它调用方）。

**① 原版 Java（逐行注释）**

```java
 190|     public final boolean isSuspicious(Context context) {  │ 方法 isSuspicious(Context context)→boolean（public
                                                                │ final）
 191|         Intrinsics.checkNotNullParameter(context, "context");
                                                                │ Kotlin 样板（非空检查）
 192|         return !checkSignature(context) || isDebuggerAttached() || detectFridaPresent();
                                                                │ 返回 !checkSignature(context) || isDebuggerAttached()
                                                                │ || detectFridaPresent()
 193|     }
```

**② 改版 Java（逐行注释）**

```java
  47|     public final boolean isSuspicious(Context context) {  │ 方法 isSuspicious(Context context)→boolean（public
                                                                │ final）
  48|         return false;                                     │ 返回 false
  49|     }
```

**③ 原版 smali（逐行注释；L963–1001，共 22 行指令）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（31 个展示行，含说明）</summary>

```smali
 963| .method public final isSuspicious(Landroid/content/Context;)Z
                                                                │ 方法 isSuspicious(Context)→boolean（public final）
 964|     .registers 3                                          │ 寄存器 3 个
 966|     const-string v0, "context"                            │ v0="context"
 968|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
 971|     invoke-direct {p0, p1}, Lcom/example/runapp/util/SecurityHelper;->checkSignature(Landroid/content/Context;)Z
                                                                │ 调 checkSignature(p0,p1)→boolean；注：先算
                                                                │ checkSignature → p1
 973|     move-result p1                                        │ p1=上步返回值
 975|     if-eqz p1, :cond_1a                                   │ p1==0 → L998 return 1（可疑） ｜ 否则 → L977 继续查调
                                                                │ 试器；注：签名为 true 才继续查调试器
 977|     invoke-direct {p0}, Lcom/example/runapp/util/SecurityHelper;->isDebuggerAttached()Z
                                                                │ 调 isDebuggerAttached(p0)→boolean
 979|     move-result p1                                        │ p1=上步返回值
 981|     if-nez p1, :cond_1a                                   │ p1≠0 → L998 return 1（可疑） ｜ 否则 → L983 继续查
                                                                │ Frida；注：没调试器才继续查 Frida
 983|     invoke-direct {p0}, Lcom/example/runapp/util/SecurityHelper;->detectFridaPresent()Z
                                                                │ 调 detectFridaPresent(p0)→boolean
 985|     move-result p1                                        │ p1=上步返回值
 987|     if-eqz p1, :cond_18                                   │ p1==0 → L992 return 0（不可疑） ｜ 否则 → L989 goto→
                                                                │ return 1；注：Frida 也为 false → 跳 :cond_18
 989|     goto :goto_1a                                         │ → L998 return 1（可疑）
 991|     :cond_18
 992|     const/4 p1, 0x0                                       │ p1=0
 994|     return p1                                             │ 返回 p1
 996|     :cond_1a
 997|     :goto_1a
 998|     const/4 p1, 0x1                                       │ p1=1；注：任一命中 → p1=1（可疑）
1000|     return p1                                             │ 返回 p1
1001| .end method
```

</details>

**④ 改版 smali（逐行注释；L838–844）**

```smali
 838| .method public final isSuspicious(Landroid/content/Context;)Z
                                                                │ 方法头：isSuspicious(Context)Z
 839|     .registers 2                                          │ 2 个寄存器：p0(this)=v0、p1(Context)=v1；v0 当返回值寄
                                                                │ 存器
 841|     const/4 v0, 0x0                                       │ v0 = 0（false）
 843|     return v0                                             │ 返回 false —— 原版的
                                                                │ checkSignature/isDebuggerAttached/detectFridaPresent
                                                                │ 调用全删
 844| .end method                                               │ 结束
```

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L963–968 | L838–839 | 方法头 / `.registers 3` → `.registers 2` |
| L970–994 | L841 | 原版依次调用 checkSignature、isDebuggerAttached、detectFridaPresent 再分支返回 false → 删除，改为 `const/4 v0, 0x0` |
| L996–1000 | L843 | 原版 `:goto_1a` 返回 true 的分支 → 删除，改为 `return v0`（0） |


#### C-04 `verifyDetailed` —— 授权总入口（所有页面都调它）

**位置**：smali 原版 `LicenseHelper.smali` L2735–2829（95 行） → 改版 L2581–2599（19 行）；Java 原版 `LicenseHelper.java` L571–584（14 行） → 改版 L70–72（3 行）。  
**动作**：③ 换对象　　**方法**：`LicenseHelper.verifyDetailed`

**为什么改**：原版：读本地 token 和写入时间；若 token 非空且「现在 − 写入时间 < 240 秒」，调 `callWithToken(ctx,"verify")`，authorized 就直接返回；否则 `issueToken` 换 token，未授权就返回失败，授权了再 `callWithToken(...,"verify")`。改版：直接 `new LicenseInfo(true, "2099-12-31", -1, null, false)` 返回。

**① 原版 Java（逐行注释）**

```java
 571|     public final LicenseInfo verifyDetailed(Context context) {
                                                                │ 方法 verifyDetailed(Context context)→LicenseInfo（
                                                                │ public final）
 572|         Intrinsics.checkNotNullParameter(context, "context");
                                                                │ Kotlin 样板（非空检查）
 573|         Pair<String, Long> pairLoadToken = loadToken(context);
                                                                │ 调 Pair<String, Long> pairLoadToken = loadToken(…
 574|         String strComponent1 = pairLoadToken.component1();
                                                                │ 调 String strComponent1 = pairLoadToken.componen…
 575|         long jCurrentTimeMillis = (System.currentTimeMillis() / ((long) 1000)) - pairLoadToken.component2().longValue();
                                                                │ 调 long jCurrentTimeMillis = (System.currentTime…
 576|         if (strComponent1.length() > 0 && jCurrentTimeMillis < 240) {
                                                                │ 若 strComponent1.length() > 0 && jCurrentTimeMillis <
                                                                │ 240；注：240 秒新鲜期
 577|             LicenseInfo licenseInfoCallWithToken = callWithToken(context, "verify");
                                                                │ 调 LicenseInfo licenseInfoCallWithToken = callWi…
 578|             if (licenseInfoCallWithToken.getAuthorized()) {
                                                                │ 若 licenseInfoCallWithToken.getAuthorized()
 579|                 return licenseInfoCallWithToken;          │ 返回 licenseInfoCallWithToken
 580|             }
 581|         }
 582|         LicenseInfo licenseInfoIssueToken = issueToken(context);
                                                                │ 调 LicenseInfo licenseInfoIssueToken = issueToke…
 583|         return !licenseInfoIssueToken.getAuthorized() ? licenseInfoIssueToken : callWithToken(context, "verify");
                                                                │ 返回 !licenseInfoIssueToken.getAuthorized() ?
                                                                │ licenseInfoIssueToken : callWithToken(context, "verify
                                                                │ ")；注：未授权就先 issue-token，再 verify
 584|     }
```

**② 改版 Java（逐行注释）**

```java
  70|     public final LicenseInfo verifyDetailed(Context context) {
                                                                │ 方法 verifyDetailed(Context context)→LicenseInfo（
                                                                │ public final）
  71|         return new LicenseInfo(true, "2099-12-31", -1, null, false);
                                                                │ 返回 new LicenseInfo(true, "2099-12-31", -1, null,
                                                                │ false)
  72|     }
```

**③ 原版 smali（逐行注释；L2735–2829，共 46 行指令）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（72 个展示行，含说明）</summary>

```smali
2735| .method public final verifyDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 方法 verifyDetailed(Context)→LicenseHelper.LicenseInfo
                                                                │ （public final）
2736|     .registers 10                                         │ 寄存器 10 个
2738|     const-string v0, "context"                            │ v0="context"
2740|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
2743|     invoke-direct {p0, p1}, Lcom/example/runapp/LicenseHelper;->loadToken(Landroid/content/Context;)Lkotlin/Pair;
                                                                │ 调 loadToken(p0,p1)→Pair；注：loadToken() 返回
                                                                │ Pair(token, 写入秒)
2745|     move-result-object v0                                 │ v0=上步返回对象
2747|     invoke-virtual {v0}, Lkotlin/Pair;->component1()Ljava/lang/Object;
                                                                │ 调 Pair.component1(v0)→Object
2749|     move-result-object v1                                 │ v1=上步返回对象
2751|     check-cast v1, Ljava/lang/String;                     │ v1 强转 String
2753|     invoke-virtual {v0}, Lkotlin/Pair;->component2()Ljava/lang/Object;
                                                                │ 调 Pair.component2(v0)→Object
2755|     move-result-object v0                                 │ v0=上步返回对象
2757|     check-cast v0, Ljava/lang/Number;                     │ v0 强转 Number
2759|     invoke-virtual {v0}, Ljava/lang/Number;->longValue()J │ 调 Number.longValue(v0)→long
2761|     move-result-wide v2                                   │ v2/v3=上步返回值
2764|     invoke-static {}, Ljava/lang/System;->currentTimeMillis()J
                                                                │ 调 System.currentTimeMillis()→long；注：
                                                                │ System.currentTimeMillis()
2766|     move-result-wide v4                                   │ v4/v5=上步返回值
2768|     const/16 v0, 0x3e8                                    │ v0=1000
2770|     int-to-long v6, v0                                    │ v6=(long)v0
2772|     div-long/2addr v4, v6                                 │ v4=v4/v6；注：除以 1000 → now 秒
2774|     sub-long/2addr v4, v2                                 │ v4=v4-v2；注：v4 = now − tokenTs（token 已写入多少秒）
2777|     check-cast v1, Ljava/lang/CharSequence;               │ v1 强转 CharSequence；注：token 转 CharSequence 以便取
                                                                │ length
2779|     invoke-interface {v1}, Ljava/lang/CharSequence;->length()I
                                                                │ 调 CharSequence.length(v1)→int
2781|     move-result v0                                        │ v0=上步返回值
2783|     const-string v1, "verify"                             │ v1="verify"
2785|     if-lez v0, :cond_3d                                   │ v0≤0 → L2809 换新 token（issueToken） ｜ 否则 → L2787
                                                                │ 看 240 秒新鲜期；注：token 非空（length>0）才考虑复用
2787|     const-wide/16 v2, 0xf0                                │ v2/v3=240；注：0xf0 = 240（秒）→ token 新鲜期
2789|     cmp-long v0, v4, v2                                   │ v0=比较(v4,v2)
2791|     if-gez v0, :cond_3d                                   │ v0≥0 → L2809 重新 issueToken ｜ 否则 → L2794
                                                                │ callWithToken("verify")；注：age < 240 → 跳到
                                                                │ callWithToken 那段
2794|     invoke-direct {p0, p1, v1}, Lcom/example/runapp/LicenseHelper;->callWithToken(Landroid/content/Context;Ljava/lang/String;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 调 callWithToken(p0,p1,v1)→LicenseInfo；注：
                                                                │ callWithToken(ctx, "verify")
2796|     move-result-object v0                                 │ v0=上步返回对象
2799|     invoke-virtual {v0}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getAuthorized()Z
                                                                │ 调 LicenseInfo.getAuthorized(v0)→boolean；注：
                                                                │ authorized?
2801|     move-result v2                                        │ v2=上步返回值
2803|     if-eqz v2, :cond_3d                                   │ v2==0 → L2809 换 token 再试 ｜ 否则 → L2805 返回这个
                                                                │ LicenseInfo
2805|     return-object v0                                      │ 返回 v0；注：已授权 → 直接返回（复用 token 成功）
2808|     :cond_3d                                              │ :cond_3d：token 没有或太旧 → 换 token
2809|     invoke-direct {p0, p1}, Lcom/example/runapp/LicenseHelper;->issueToken(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 调 issueToken(p0,p1)→LicenseInfo；注：issueToken(ctx)
                                                                │ ：POST api.php action=issue-token
2811|     move-result-object v0                                 │ v0=上步返回对象
2814|     invoke-virtual {v0}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getAuthorized()Z
                                                                │ 调 LicenseInfo.getAuthorized(v0)→boolean；注：
                                                                │ issueToken 的 authorized?
2816|     move-result v2                                        │ v2=上步返回值
2818|     if-nez v2, :cond_48                                   │ v2≠0 → L2824 callWithToken("verify") ｜ 否则 → L2820
                                                                │ 原样返回失败对象
2820|     return-object v0                                      │ 返回 v0；注：未授权（或网络错）→ 原样返回
2823|     :cond_48
2824|     invoke-direct {p0, p1, v1}, Lcom/example/runapp/LicenseHelper;->callWithToken(Landroid/content/Context;Ljava/lang/String;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 调 callWithToken(p0,p1,v1)→LicenseInfo；注：换到 token
                                                                │ 后再 callWithToken(ctx, "verify")
2826|     move-result-object p1                                 │ p1=上步返回对象
2828|     return-object p1                                      │ 返回 p1
2829| .end method
```

</details>

**④ 改版 smali（逐行注释；L2581–2599）**

```smali
2581| .method public final verifyDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 方法头：返回 LicenseHelper$LicenseInfo
2582|     .registers 8                                          │ 共 8 个寄存器：v0–v5 用来放构造参数，v6=p0(this)、v7=
                                                                │ p1(context) 不使用
2584|     new-instance v0, Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ new-instance v0, LicenseInfo → 先分配对象，v0 当对象引
                                                                │ 用
2586|     const/4 v1, 0x1                                       │ v1 = 1 → Z authorized = true
2588|     const-string v2, "2099-12-31"                         │ v2 = "2099-12-31" → String expireAt
2590|     const/4 v3, -0x1                                      │ v3 = -1 → I daysLeft = -1（UI 判 <0 显示「已 永 久 授
                                                                │ 权」）
2592|     const/4 v4, 0x0                                       │ v4 = 0 → String error = null（对象引用传 0 即 null）
2594|     const/4 v5, 0x0                                       │ v5 = 0 → Z networkError = false
2596|     invoke-direct/range {v0 .. v5}, Lcom/example/runapp/LicenseHelper$LicenseInfo;-><init>(ZLjava/lang/String;ILjava/lang/String;Z)V
                                                                │ invoke-direct/range {v0 .. v5} 调 <init>(Z,String,I,
                                                                │ String,Z)V：v1→v5 依次对应 5 个字段
2598|     return-object v0                                      │ 返回这个伪造对象
2599| .end method                                               │ 结束
```

> 常量对照：原版 `0xf0` = 240（秒），即 token 写入 240 秒内直接 `verify`，超过就重新 `issue-token`；改版 `-0x1` 对应 `daysLeft = -1`，`const/4 v4, 0x0` 对应 `String error = null`。

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L2735–2740 | L2581–2582 | 方法头相同；`.registers 10` → `.registers 8` |
| L2743–2772 | L2584 | 原版 `loadToken()` 取 token/ts、`currentTimeMillis()/1000` 算 now 秒 → 删除 |
| L2777–2805 | L2584 | 原版：token 非空且 `now−ts < 0xf0`(240) → `callWithToken("verify")`，authorized 就返回 → 删除 |
| L2808–2820 | L2584 | 原版：`issueToken()`，未授权就返回它 → 删除 |
| L2823–2828 | L2584 | 原版：再 `callWithToken("verify")` 并返回 → 删除 |
| 无 | L2584–2598 | 新增：new LicenseInfo(true,"2099-12-31",-1,null,false) 并 return-object |


#### C-05 `runCheckinDetailed` —— 开跑前签到/扣次的授权入口

**位置**：smali 原版 `LicenseHelper.smali` L2577–2669（93 行） → 改版 L2553–2571（19 行）；Java 原版 `LicenseHelper.java` L586–600（15 行） → 改版 L62–64（3 行）。  
**动作**：③ 换对象　　**方法**：`LicenseHelper.runCheckinDetailed`

**为什么改**：原版：token 为空、ts ≤ 0 或「now 秒 − ts ≥ 180 秒」就 `issueToken`，失败直接返回；然后调 `callWithToken(ctx,"run-checkin")`。改版：与 `verifyDetailed` 完全相同的伪造永久授权对象。

**① 原版 Java（逐行注释）**

```java
 586|     public final LicenseInfo runCheckinDetailed(Context context) {
                                                                │ 方法 runCheckinDetailed(Context context)→LicenseInfo（
                                                                │ public final）
 587|         Intrinsics.checkNotNullParameter(context, "context");
                                                                │ Kotlin 样板（非空检查）
 588|         Pair<String, Long> pairLoadToken = loadToken(context);
                                                                │ 调 Pair<String, Long> pairLoadToken = loadToken(…
 589|         String strComponent1 = pairLoadToken.component1();
                                                                │ 调 String strComponent1 = pairLoadToken.componen…
 590|         long jLongValue = pairLoadToken.component2().longValue();
                                                                │ 调 long jLongValue = pairLoadToken.component2().…
 591|         long jCurrentTimeMillis = System.currentTimeMillis() / ((long) 1000);
                                                                │ 调 long jCurrentTimeMillis = System.currentTimeM…
 592|         if (strComponent1.length() <= 0 || jLongValue <= 0 || jCurrentTimeMillis - jLongValue >= 180) {
                                                                │ 若 strComponent1.length() <= 0 || jLongValue <= 0 ||
                                                                │ jCurrentTimeMillis - jLongValue >= 180；注：180 秒；
                                                                │ token 空/ts≤0 也重发
 593|             LicenseInfo licenseInfoIssueToken = issueToken(context);
                                                                │ 调 LicenseInfo licenseInfoIssueToken = issueToke…
 594|             if (!licenseInfoIssueToken.getAuthorized()) { │ 若 !licenseInfoIssueToken.getAuthorized()
 595|                 licenseInfoIssueToken.getNetworkError();  │ 调 licenseInfoIssueToken.getNetworkError()
 596|                 return licenseInfoIssueToken;             │ 返回 licenseInfoIssueToken
 597|             }
 598|         }
 599|         return callWithToken(context, "run-checkin");     │ 返回 callWithToken(context, "run-checkin")
 600|     }
```

**② 改版 Java（逐行注释）**

```java
  62|     public final LicenseInfo runCheckinDetailed(Context context) {
                                                                │ 方法 runCheckinDetailed(Context context)→LicenseInfo（
                                                                │ public final）
  63|         return new LicenseInfo(true, "2099-12-31", -1, null, false);
                                                                │ 返回 new LicenseInfo(true, "2099-12-31", -1, null,
                                                                │ false)
  64|     }
```

**③ 原版 smali（逐行注释；L2577–2669，共 46 行指令）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（64 个展示行，含说明）</summary>

```smali
2577| .method public final runCheckinDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 方法 runCheckinDetailed(Context)→
                                                                │ LicenseHelper.LicenseInfo（public final）
2578|     .registers 10                                         │ 寄存器 10 个
2580|     const-string v0, "context"                            │ v0="context"
2582|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
2585|     invoke-direct {p0, p1}, Lcom/example/runapp/LicenseHelper;->loadToken(Landroid/content/Context;)Lkotlin/Pair;
                                                                │ 调 loadToken(p0,p1)→Pair；注：loadToken() → Pair(token
                                                                │ , ts)
2587|     move-result-object v0                                 │ v0=上步返回对象
2589|     invoke-virtual {v0}, Lkotlin/Pair;->component1()Ljava/lang/Object;
                                                                │ 调 Pair.component1(v0)→Object
2591|     move-result-object v1                                 │ v1=上步返回对象
2593|     check-cast v1, Ljava/lang/String;                     │ v1 强转 String
2595|     invoke-virtual {v0}, Lkotlin/Pair;->component2()Ljava/lang/Object;
                                                                │ 调 Pair.component2(v0)→Object
2597|     move-result-object v0                                 │ v0=上步返回对象
2599|     check-cast v0, Ljava/lang/Number;                     │ v0 强转 Number
2601|     invoke-virtual {v0}, Ljava/lang/Number;->longValue()J │ 调 Number.longValue(v0)→long
2603|     move-result-wide v2                                   │ v2/v3=上步返回值
2606|     invoke-static {}, Ljava/lang/System;->currentTimeMillis()J
                                                                │ 调 System.currentTimeMillis()→long；注：now 毫秒
2608|     move-result-wide v4                                   │ v4/v5=上步返回值
2610|     const/16 v0, 0x3e8                                    │ v0=1000；注：0x3e8 = 1000
2612|     int-to-long v6, v0                                    │ v6=(long)v0
2614|     div-long/2addr v4, v6                                 │ v4=v4/v6；注：now 秒
2617|     check-cast v1, Ljava/lang/CharSequence;               │ v1 强转 CharSequence
2619|     invoke-interface {v1}, Ljava/lang/CharSequence;->length()I
                                                                │ 调 CharSequence.length(v1)→int
2621|     move-result v0                                        │ v0=上步返回值
2623|     if-lez v0, :cond_37                                   │ v0≤0 → L2643 换 token（issueToken） ｜ 否则 → L2625 看
                                                                │ ts；注：token 为空 → 去换 token
2625|     const-wide/16 v0, 0x0                                 │ v0/v1=0；注：ts <= 0 → 去换 token
2627|     cmp-long v0, v2, v0                                   │ v0=比较(v2,v0)
2629|     if-lez v0, :cond_37                                   │ v0≤0 → L2643 换 token（issueToken） ｜ 否则 → L2631 算
                                                                │ now−ts
2631|     sub-long/2addr v4, v2                                 │ v4=v4-v2
2633|     const-wide/16 v0, 0xb4                                │ v0/v1=180；注：0xb4 = 180（秒）
2635|     cmp-long v0, v4, v0                                   │ v0=比较(v4,v0)
2637|     if-gez v0, :cond_37                                   │ v0≥0 → L2643 换 token（issueToken） ｜ 否则 → L2639 用
                                                                │ 旧 token；注：token 已写入不足 180 秒 → 跳过
                                                                │ issueToken
2639|     goto :goto_45                                         │ → L2662 用旧 token 调 run-checkin
2642|     :cond_37
2643|     invoke-direct {p0, p1}, Lcom/example/runapp/LicenseHelper;->issueToken(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 调 issueToken(p0,p1)→LicenseInfo；注：issueToken(ctx)
2645|     move-result-object v0                                 │ v0=上步返回对象
2648|     invoke-virtual {v0}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getAuthorized()Z
                                                                │ 调 LicenseInfo.getAuthorized(v0)→boolean
2650|     move-result v1                                        │ v1=上步返回值
2652|     if-nez v1, :cond_45                                   │ v1≠0 → L2662 run-checkin ｜ 否则 → L2655 原样返回失败
                                                                │ 对象；注：未授权 → 原样返回
2655|     invoke-virtual {v0}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getNetworkError()Z
                                                                │ 调 LicenseInfo.getNetworkError(v0)→boolean（丢弃）
2657|     return-object v0                                      │ 返回 v0
2660|     :cond_45
2661|     :goto_45
2662|     const-string v0, "run-checkin"                        │ v0="run-checkin"；注：action = "run-checkin"
2664|     invoke-direct {p0, p1, v0}, Lcom/example/runapp/LicenseHelper;->callWithToken(Landroid/content/Context;Ljava/lang/String;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 调 callWithToken(p0,p1,v0)→LicenseInfo
2666|     move-result-object p1                                 │ p1=上步返回对象
2668|     return-object p1                                      │ 返回 p1
2669| .end method
```

</details>

**④ 改版 smali（逐行注释；L2553–2571）**

```smali
2553| .method public final runCheckinDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 方法头：返回 LicenseHelper$LicenseInfo
2554|     .registers 8                                          │ 共 8 个寄存器：v0–v5 放构造参数，v6=p0、v7=p1 不用
2556|     new-instance v0, Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ new-instance v0, LicenseInfo
2558|     const/4 v1, 0x1                                       │ v1 = 1 → authorized = true
2560|     const-string v2, "2099-12-31"                         │ v2 = "2099-12-31" → expireAt
2562|     const/4 v3, -0x1                                      │ v3 = -1 → daysLeft = -1
2564|     const/4 v4, 0x0                                       │ v4 = null → error
2566|     const/4 v5, 0x0                                       │ v5 = false → networkError
2568|     invoke-direct/range {v0 .. v5}, Lcom/example/runapp/LicenseHelper$LicenseInfo;-><init>(ZLjava/lang/String;ILjava/lang/String;Z)V
                                                                │ 调 <init>(Z,String,I,String,Z)V
2570|     return-object v0                                      │ 返回伪造对象
2571| .end method                                               │ 结束
```

> 这里的有效期是 `0xb4` = 180 秒（`verifyDetailed` 是 240 秒），两处不同，属原作者写法，不影响改版。

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L2577–2584 | L2553–2554 | 方法头相同；`.registers 10` → `.registers 8` |
| L2585–2637 | L2556 | 原版 `loadToken` + 三个条件（token 空 / ts≤0 / now−ts ≥ 0xb4=180）→ 删除 |
| L2642–2657 | L2556 | 原版 `issueToken`，未授权则返回 → 删除 |
| L2661–2668 | L2556 | 原版 `callWithToken("run-checkin")` → 删除 |
| 无 | L2556–2570 | 新增：new LicenseInfo(true,"2099-12-31",-1,null,false) 并返回 |


#### C-06 `verify` —— 授权布尔包装

**位置**：smali 原版 `LicenseHelper.smali` L2671–2733（63 行） → 改版 L2573–2579（7 行）；Java 原版 `LicenseHelper.java` L562–569（8 行） → 改版 L66–68（3 行）。  
**动作**：① 恒真　　**方法**：`LicenseHelper.verify`

**为什么改**：原版：调 `verifyDetailed`；若 authorized 就把 `expire_at` / `days_left` 写进 prefs，再返回 authorized。改版：恒 `return true`。

**① 原版 Java（逐行注释）**

```java
 562|     public final boolean verify(Context context) {        │ 方法 verify(Context context)→boolean（public final）
 563|         Intrinsics.checkNotNullParameter(context, "context");
                                                                │ Kotlin 样板（非空检查）
 564|         LicenseInfo licenseInfoVerifyDetailed = verifyDetailed(context);
                                                                │ 调 LicenseInfo licenseInfoVerifyDetailed = verif…
 565|         if (licenseInfoVerifyDetailed.getAuthorized()) {  │ 若 licenseInfoVerifyDetailed.getAuthorized()
 566|             context.getSharedPreferences("license", 0).edit().putString("expire_at", licenseInfoVerifyDetailed.getExpireAt()).putInt("days_left", licenseInfoVerifyDetailed.getDaysLeft()).apply();
                                                                │ 调 context.getSharedPreferences("license", 0).ed…；注
                                                                │ ：把 expire_at、days_left 写进 prefs
 567|         }
 568|         return licenseInfoVerifyDetailed.getAuthorized(); │ 返回 licenseInfoVerifyDetailed.getAuthorized()
 569|     }
```

**② 改版 Java（逐行注释）**

```java
  66|     public final boolean verify(Context context) {  │ 方法 verify(Context context)→boolean（public final）
  67|         return true;                                │ 返回 true
  68|     }
```

**③ 原版 smali（逐行注释；L2671–2733，共 31 行指令）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（48 个展示行，含说明）</summary>

```smali
2671| .method public final verify(Landroid/content/Context;)Z   │ 方法 verify(Context)→boolean（public final）
2672|     .registers 5                                          │ 寄存器 5 个
2674|     const-string v0, "context"                            │ v0="context"
2676|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
2679|     invoke-virtual {p0, p1}, Lcom/example/runapp/LicenseHelper;->verifyDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 调 verifyDetailed(p0,p1)→LicenseInfo；注：
                                                                │ verifyDetailed（授权总入口）
2681|     move-result-object v0                                 │ v0=上步返回对象
2684|     invoke-virtual {v0}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getAuthorized()Z
                                                                │ 调 LicenseInfo.getAuthorized(v0)→boolean；注：取
                                                                │ authorized
2686|     move-result v1                                        │ v1=上步返回值
2688|     if-eqz v1, :cond_31                                   │ v1==0 → L2728 跳过写 prefs ｜ 否则 → L2691 写 prefs（
                                                                │ expire_at/days_left）；注：未授权就跳过写 prefs
2691|     const-string v1, "license"                            │ v1="license"
2693|     const/4 v2, 0x0                                       │ v2=0
2695|     invoke-virtual {p1, v1, v2}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;
                                                                │ 调 Context.getSharedPreferences(p1,v1,v2)→
                                                                │ SharedPreferences；注：写 license prefs（expire_at /
                                                                │ days_left）
2697|     move-result-object p1                                 │ p1=上步返回对象
2700|     invoke-interface {p1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;
                                                                │ 调 SharedPreferences.edit(p1)→Editor
2702|     move-result-object p1                                 │ p1=上步返回对象
2704|     const-string v1, "expire_at"                          │ v1="expire_at"
2706|     invoke-virtual {v0}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getExpireAt()Ljava/lang/String;
                                                                │ 调 LicenseInfo.getExpireAt(v0)→String
2708|     move-result-object v2                                 │ v2=上步返回对象
2710|     invoke-interface {p1, v1, v2}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;
                                                                │ 调 Editor.putString(p1,v1,v2)→Editor
2712|     move-result-object p1                                 │ p1=上步返回对象
2714|     const-string v1, "days_left"                          │ v1="days_left"
2716|     invoke-virtual {v0}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getDaysLeft()I
                                                                │ 调 LicenseInfo.getDaysLeft(v0)→int
2718|     move-result v2                                        │ v2=上步返回值
2720|     invoke-interface {p1, v1, v2}, Landroid/content/SharedPreferences$Editor;->putInt(Ljava/lang/String;I)Landroid/content/SharedPreferences$Editor;
                                                                │ 调 Editor.putInt(p1,v1,v2)→Editor
2722|     move-result-object p1                                 │ p1=上步返回对象
2724|     invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V
                                                                │ 调 Editor.apply(p1)
2727|     :cond_31
2728|     invoke-virtual {v0}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getAuthorized()Z
                                                                │ 调 LicenseInfo.getAuthorized(v0)→boolean；注：返回
                                                                │ authorized
2730|     move-result p1                                        │ p1=上步返回值
2732|     return p1                                             │ 返回 p1
2733| .end method
```

</details>

**④ 改版 smali（逐行注释；L2573–2579）**

```smali
2573| .method public final verify(Landroid/content/Context;)Z  │ 方法头：verify(Context)Z
2574|     .registers 2                                         │ 2 个寄存器：p0(this)=v0、p1(Context)=v1；v0 当返回值寄
                                                               │ 存器
2576|     const/4 v0, 0x1                                      │ v0 = 1（true）
2578|     return v0                                            │ 返回 true —— 不再调 verifyDetailed、也不再写 prefs
2579| .end method                                              │ 结束
```

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L2671–2676 | L2573–2574 | 方法头 / `.registers 5` → `.registers 2` |
| L2679–2724 | L2576 | 原版 `verifyDetailed` → 判 authorized → 写 prefs → 整段删 |
| L2728–2732 | L2578 | 原版取 authorized 并 `return p1` → `return v0`（1） |

#### C-07 `runCheckin` —— 签到布尔包装

**位置**：smali 原版 `LicenseHelper.smali` L2545–2575（31 行） → 改版 L2545–2551（7 行）；Java 原版 `LicenseHelper.java` L602–609（8 行） → 改版 L58–60（3 行）。  
**动作**：① 恒真　　**方法**：`LicenseHelper.runCheckin`

**为什么改**：原版：调 `runCheckinDetailed`；网络错返回 false，否则返回 authorized。改版：恒 `return true`。

**① 原版 Java（逐行注释）**

```java
 602|     public final boolean runCheckin(Context context) {    │ 方法 runCheckin(Context context)→boolean（public final
                                                                │ ）
 603|         Intrinsics.checkNotNullParameter(context, "context");
                                                                │ Kotlin 样板（非空检查）
 604|         LicenseInfo licenseInfoRunCheckinDetailed = runCheckinDetailed(context);
                                                                │ 调 LicenseInfo licenseInfoRunCheckinDetailed = r…
 605|         if (licenseInfoRunCheckinDetailed.getNetworkError()) {
                                                                │ 若 licenseInfoRunCheckinDetailed.getNetworkError()
 606|             return false;                                 │ 返回 false
 607|         }
 608|         return licenseInfoRunCheckinDetailed.getAuthorized();
                                                                │ 返回 licenseInfoRunCheckinDetailed.getAuthorized()
 609|     }
```

**② 改版 Java（逐行注释）**

```java
  58|     public final boolean runCheckin(Context context) {  │ 方法 runCheckin(Context context)→boolean（public final
                                                              │ ）
  59|         return true;                                    │ 返回 true
  60|     }
```

**③ 原版 smali（逐行注释；L2545–2575，共 16 行指令）**

```smali
2545| .method public final runCheckin(Landroid/content/Context;)Z
                                                                │ 方法 runCheckin(Context)→boolean（public final）
2546|     .registers 3                                          │ 寄存器 3 个
2548|     const-string v0, "context"                            │ v0="context"
2550|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
2553|     invoke-virtual {p0, p1}, Lcom/example/runapp/LicenseHelper;->runCheckinDetailed(Landroid/content/Context;)Lcom/example/runapp/LicenseHelper$LicenseInfo;
                                                                │ 调 runCheckinDetailed(p0,p1)→LicenseInfo；注：
                                                                │ runCheckinDetailed（签到总入口）
2555|     move-result-object p1                                 │ p1=上步返回对象
2558|     invoke-virtual {p1}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getNetworkError()Z
                                                                │ 调 LicenseInfo.getNetworkError(p1)→boolean；注：
                                                                │ getNetworkError()
2560|     move-result v0                                        │ v0=上步返回值
2562|     if-eqz v0, :cond_11                                   │ v0==0 → L2570 返回 authorized ｜ 否则 → L2564 网络错→
                                                                │ return false；注：网络错 → 返回 0（false）
2564|     const/4 p1, 0x0                                       │ p1=0
2566|     return p1                                             │ 返回 p1
2569|     :cond_11
2570|     invoke-virtual {p1}, Lcom/example/runapp/LicenseHelper$LicenseInfo;->getAuthorized()Z
                                                                │ 调 LicenseInfo.getAuthorized(p1)→boolean；注：否则返回
                                                                │ authorized
2572|     move-result p1                                        │ p1=上步返回值
2574|     return p1                                             │ 返回 p1
2575| .end method
```

**④ 改版 smali（逐行注释；L2545–2551）**

```smali
2545| .method public final runCheckin(Landroid/content/Context;)Z
                                                                │ 方法头：runCheckin(Context)Z
2546|     .registers 2                                          │ 2 个寄存器：p0(this)=v0、p1(Context)=v1；v0 当返回值寄
                                                                │ 存器
2548|     const/4 v0, 0x1                                       │ v0 = 1（true）
2550|     return v0                                             │ 返回 true
2551| .end method                                               │ 结束
```

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L2545–2550 | L2545–2546 | 方法头 / `.registers 3` → `.registers 2` |
| L2553–2574 | L2548 | 原版 `runCheckinDetailed` → 判 networkError → 返回 authorized → 整段删 |


#### C-08 `request` —— 次数/票据的统一出口（`check` / `startRun` / `ensureRunTicket` 都经过它）

**位置**：smali 原版 `RunLimitHelper.smali` L961–986（26 行） → 改版 L961–985（25 行）；Java 原版 `RunLimitHelper.java` L448–455（8 行） → 改版 L50–52（3 行）。  
**动作**：③ 换对象　　**方法**：`RunLimitHelper.request`

**为什么改**：原版：只是 `io.execute(new Runnable → request$lambda$13(context, action, onResult))`，真正的网络/解析都在 `request$lambda$13` 里（POST `api.php`，发 `action/serial/fingerprint/fp_legacy/cert_fp`，读 `ok/allowed/remaining/limit/locked_until/unlock_text/msg/run_ticket`，回调 `State`）。改版：不再起线程、不发请求，直接 `new State(...)` 同步回调 `onResult`。

**① 原版 Java（逐行注释）**

```java
 448|     private final void request(final Context context, final String action, final Function1<? super State, Unit> onResult) {
                                                                │ 方法 request(final Context context, final String act…)
                                                                │ →void（private final）
 449|         io.execute(new Runnable() { // from class: com.example.runapp.RunLimitHelper$$ExternalSyntheticLambda2
                                                                │ 注：线程池异步执行
 450|             @Override // java.lang.Runnable
 451|             public final void run() {                     │ 方法 run()→void（public final）
 452|                 RunLimitHelper.request$lambda$13(context, action, onResult);
                                                                │ 调 RunLimitHelper.request$lambda$13(context, act…；注
                                                                │ ：真正的网络在 request$lambda$13
 453|             }
 454|         });
 455|     }
```

**② 改版 Java（逐行注释）**

```java
  50|     private final void request(Context context, String action, Function1 onResult) {
                                                                │ 方法 request(Context context, String action, Functio…)
                                                                │ →void（private final）
  51|         onResult.invoke(new State(true, 9, 9, 0L, "", null, "LOCAL-TICKET-0001"));
                                                                │ 调 onResult.invoke(new State(true, 9, 9, 0L, "",…
  52|     }
```

**③ 原版 smali（逐行注释；L961–986，共 8 行指令）**

```smali
 961| .method private final request(Landroid/content/Context;Ljava/lang/String;Lkotlin/jvm/functions/Function1;)V
                                                                │ 方法 request(Context, String, Function1)→void（private
                                                                │ final）
 962|     .registers 6                                          │ 寄存器 6 个
 977|     sget-object v0, Lcom/example/runapp/RunLimitHelper;->io:Ljava/util/concurrent/ExecutorService;
                                                                │ v0=RunLimitHelper.io；注：取静态线程池 io（单线程
                                                                │ ExecutorService）
 979|     new-instance v1, Lcom/example/runapp/RunLimitHelper$$ExternalSyntheticLambda2;
                                                                │ v1=new ExternalSyntheticLambda2；注：new
                                                                │ RunLimitHelper$$ExternalSyntheticLambda2
 981|     invoke-direct {v1, p1, p2, p3}, Lcom/example/runapp/RunLimitHelper$$ExternalSyntheticLambda2;-><init>(Landroid/content/Context;Ljava/lang/String;Lkotlin/jvm/functions/Function1;)V
                                                                │ 构造 ExternalSyntheticLambda2(v1,p1,p2,p3)；注：构造
                                                                │ Lambda2(context, action, onResult) → run() 里调
                                                                │ request$lambda$13
 983|     invoke-interface {v0, v1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V
                                                                │ 调 ExecutorService.execute(v0,v1)；注：execute：真正的
                                                                │ 网络/解析在 request$lambda$13
 985|     return-void                                           │ 返回
 986| .end method
```

**④ 改版 smali（逐行注释；L961–985）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（26 个展示行，含说明）</summary>

```smali
 961| .method private final request(Landroid/content/Context;Ljava/lang/String;Lkotlin/jvm/functions/Function1;)V
                                                                │ 方法头：request(Context, String action, Function1
                                                                │ onResult)V（private）
 962|     .registers 13                                         │ 共 13 个寄存器：v0–v8 是 9 个局部（v4/v5 是 long 占 2
                                                                │ 个），p0–p3 落在 v9–v12
 964|     new-instance v0, Lcom/example/runapp/RunLimitHelper$State;
                                                                │ new-instance v0, RunLimitHelper$State：准备伪造结果对
                                                                │ 象
 966|     const/4 v1, 0x1                                       │ v1 = 1 → allowed = true
 968|     const/16 v2, 0x9                                      │ v2 = 9 → remaining = 9（界面显示「今日剩余 9 / 9 次」
                                                                │ ）
 970|     const/16 v3, 0x9                                      │ v3 = 9 → limit = 9
 972|     const-wide/16 v4, 0x0                                 │ v4/v5 = 0L → lockedUntil = 0（不触发「次数已用完」弹窗
                                                                │ ）
 974|     const-string v6, ""                                   │ v6 = "" → unlockText = ""
 976|     const/4 v7, 0x0                                       │ v7 = 0 → msg = null
 978|     const-string v8, "LOCAL-TICKET-0001"                  │ v8 = "LOCAL-TICKET-0001" → runTicket 非空（选点页/跑步
                                                                │ 页都判它）
 980|     invoke-direct/range {v0 .. v8}, Lcom/example/runapp/RunLimitHelper$State;-><init>(ZIIJLjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
                                                                │ 按 State(Z,I,I,J,String,String,String)V 调构造：v1..v8
                                                                │ 依次对应 7 个字段
 982|     invoke-interface {p3, v0}, Lkotlin/jvm/functions/Function1;->invoke(Ljava/lang/Object;)Ljava/lang/Object;
                                                                │ invoke-interface {p3, v0}, Function1->invoke：同步回调
                                                                │ onResult(State)；原版是线程池执行再 post 回主线程
 984|     return-void                                           │ 返回 void
 985| .end method                                               │ 结束
```

</details>

> 原版 `request$lambda$13`（`api.php` 网络请求那段，Java 在 `RunLimitHelper.java` 原版 L458 起）改版里仍然留在 dex 里，但已经没有任何调用方，属于死代码。回调线程从「主线程 Handler.post」变成了「调用方线程」；`check()` 与 `ensureRunTicket()` 都在 UI 线程调用，所以行为等价。

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L961–986 | L961–985 | 方法头/签名不变，`.registers 6` → `.registers 13`（现在要自己装 9 个局部） |
| L977–983 | L964–980 | 原版：取 `io` 线程池、new SyntheticLambda2、`execute` → 换成 `new State(...)` 的 8 条赋值 + 构造调用 |
| — | L982 | 新增：`onResult.invoke(state)` 直接回调（原版在 `request$lambda$13` 尾部 `Handler.post → function1.invoke(state)`） |
| L985 | L984 | `return-void` 不变 |


#### C-09 `fetchRoutePack$lambda$1` —— 取轨迹包（AES + HMAC，原版 724 行 → 改版 82 行）

**位置**：smali 原版 `SecureChannel.smali` L158–881（724 行） → 改版 L158–239（82 行）；Java 原版 `SecureChannel.java` L133–249（117 行） → 改版 L40–52（13 行）。  
**动作**：④ 断源　　**方法**：`SecureChannel.fetchRoutePack$lambda$1`

**为什么改**：原版：检查点数、票据、token → 把 outline 打成 JSON → POST `route-pack` → 校验 iv/cipher/sign → HMAC-SHA256 比对（另有 SHA-256 兜底）→ AES/CBC/PKCS5Padding 解密 → 每 8 字节读两个 float 当经纬度并过滤范围 → 点数够 2 个就回调 `RoutePack(points, distance)`。改版：不联网，直接把 outline 的 `List<Pair<纬度,经度>>` 转成 `List<LatLng>`，以 `RoutePack(list, 0.0)` 回调；只保留「点数 < 2 → 轨迹太短」。

**① 原版 Java（逐行注释）**

```java
 133|     public static final void fetchRoutePack$lambda$1(List list, Function2 function2, String str, Context context) {
                                                                │ 方法 fetchRoutePack$lambda$1(List list, Function2
                                                                │ function2, String …)→void（public static final）
 134|         try {                                             │ try 开始
 135|             if (list.size() < 2) {                        │ 若 list.size() < 2
 136|                 function2.invoke(null, "轨迹太短");       │ 调 function2.invoke(null, "轨迹太短")
 137|                 return;                                   │ 返回
 138|             }
 139|             if (str.length() == 0) {                      │ 若 str.length() == 0；注：ticket 为空 → 拒绝
 140|                 function2.invoke(null, "缺少跑单票据，请返回首页重新开始");
                                                                │ 调 function2.invoke(null, "缺少跑单票据，请返回首页重
                                                                │ 新开始")
 141|                 return;                                   │ 返回
 142|             }
 143|             String strPeekToken = LicenseHelper.INSTANCE.peekToken(context);
                                                                │ 调 String strPeekToken = LicenseHelper.INSTANCE.…
 144|             if (strPeekToken.length() == 0) {             │ 若 strPeekToken.length() == 0；注：token 为空 → 拒绝
 145|                 function2.invoke(null, "无令牌，请重新授权");
                                                                │ 调 function2.invoke(null, "无令牌，请重新授权")
 146|                 return;                                   │ 返回
 147|             }
 148|             JSONArray jSONArray = new JSONArray();        │ 调 JSONArray jSONArray = new JSONArray()
 149|             Iterator it = list.iterator();                │ 调 Iterator it = list.iterator()
 150|             while (it.hasNext()) {                        │ 循环 it.hasNext()
 151|                 Pair pair = (Pair) it.next();             │ 调 Pair pair = (Pair) it.next()
 152|                 JSONArray jSONArray2 = new JSONArray();   │ 调 JSONArray jSONArray2 = new JSONArray()
 153|                 jSONArray2.put(((Number) pair.getFirst()).doubleValue());
                                                                │ 调 jSONArray2.put(((Number) pair.getFirst()).dou…
 154|                 jSONArray2.put(((Number) pair.getSecond()).doubleValue());
                                                                │ 调 jSONArray2.put(((Number) pair.getSecond()).do…
 155|                 jSONArray.put(jSONArray2);                │ 调 jSONArray.put(jSONArray2)
 156|             }
 157|             String string = new JSONObject().put("action", "route-pack").put("serial", LicenseHelper.INSTANCE.getSerial(context)).put("fingerprint", LicenseHelper.INSTANCE.getFingerprint(context)).put("fp_legacy", LicenseHelper.INSTANCE.getLegacyFingerprint(context)).put("cert_fp", SecurityHelper.INSTANCE.certFingerprintMd5(context)).put("token", strPeekToken).put("run_ticket", str).put("points", jSONArray).toString();
                                                                │ 调 String string = new JSONObject().put("action"…；注
                                                                │ ：请求体（8 个字段）
 158|             Intrinsics.checkNotNullExpressionValue(string, "toString(...)");
                                                                │ Kotlin 样板（非空检查）
 159|             SecureChannel secureChannel = INSTANCE;
 160|             JSONObject jSONObjectPost = secureChannel.post(context, string);
                                                                │ 调 JSONObject jSONObjectPost = secureChannel.pos…
 161|             if (!jSONObjectPost.optBoolean("ok", false)) {
                                                                │ 若 !jSONObjectPost.optBoolean("ok", false)
 162|                 String strOptString = jSONObjectPost.optString(NotificationCompat.CATEGORY_MESSAGE, "route-pack failed");
                                                                │ 调 String strOptString = jSONObjectPost.optStrin…
 163|                 Intrinsics.checkNotNullExpressionValue(strOptString, "optString(...)");
                                                                │ Kotlin 样板（非空检查）
 164|                 function2.invoke(null, strOptString);     │ 调 function2.invoke(null, strOptString)
 165|                 return;                                   │ 返回
 166|             }
 167|             String strOptString2 = jSONObjectPost.optString("iv", "");
                                                                │ 调 String strOptString2 = jSONObjectPost.optStri…
 168|             String strOptString3 = jSONObjectPost.optString("cipher", "");
                                                                │ 调 String strOptString3 = jSONObjectPost.optStri…
 169|             String strOptString4 = jSONObjectPost.optString("sign", "");
                                                                │ 调 String strOptString4 = jSONObjectPost.optStri…
 170|             Intrinsics.checkNotNull(strOptString2);       │ Kotlin 样板（非空检查）
 171|             if (strOptString2.length() != 0) {            │ 若 strOptString2.length() != 0
 172|                 Intrinsics.checkNotNull(strOptString3);   │ Kotlin 样板（非空检查）
 173|                 if (strOptString3.length() != 0) {        │ 若 strOptString3.length() != 0
 174|                     MessageDigest messageDigest = MessageDigest.getInstance("SHA-256");
                                                                │ 调 MessageDigest messageDigest = MessageDigest.g…
 175|                     byte[] bytes = strPeekToken.getBytes(Charsets.UTF_8);
                                                                │ 调 byte[] bytes = strPeekToken.getBytes(Charsets…
 176|                     Intrinsics.checkNotNullExpressionValue(bytes, "getBytes(...)");
                                                                │ Kotlin 样板（非空检查）
 177|                     byte[] bArrDigest = messageDigest.digest(bytes);
                                                                │ 调 byte[] bArrDigest = messageDigest.digest(byte…
 178|                     byte[] bArrHexToBytes = secureChannel.hexToBytes(strOptString2);
                                                                │ 调 byte[] bArrHexToBytes = secureChannel.hexToBy…
 179|                     byte[] bArrDecode = Base64.decode(strOptString3, 0);
                                                                │ 调 byte[] bArrDecode = Base64.decode(strOptStrin…
 180|                     Intrinsics.checkNotNull(strOptString4);
                                                                │ Kotlin 样板（非空检查）
 181|                     if (strOptString4.length() == 0) {    │ 若 strOptString4.length() == 0
 182|                         Log.e(TAG, "route-pack: sign missing, reject");
                                                                │ 日志（错误）
 183|                         try {                             │ try 开始
 184|                             CrashReporter.INSTANCE.reportCustom("route_sign_missing", "iv=" + StringsKt.take(strOptString2, 16));
                                                                │ 调 CrashReporter.INSTANCE.reportCustom("route_si…
 185|                         } catch (Throwable unused) {      │ 捕获 Throwable unused
 186|                         }
 187|                         function2.invoke(null, "轨迹包校验缺失");
                                                                │ 调 function2.invoke(null, "轨迹包校验缺失")
 188|                         return;                           │ 返回
 189|                     }
 190|                     Mac mac = Mac.getInstance("HmacSHA256");
                                                                │ 调 Mac mac = Mac.getInstance("HmacSHA256")；注：
                                                                │ HMAC-SHA256(key=SHA-256(token), iv‖cipher)
 191|                     mac.init(new SecretKeySpec(bArrDigest, "HmacSHA256"));
                                                                │ 调 mac.init(new SecretKeySpec(bArrDigest, "HmacS…
 192|                     mac.update(bArrHexToBytes);           │ 调 mac.update(bArrHexToBytes)
 193|                     mac.update(bArrDecode);               │ 调 mac.update(bArrDecode)
 194|                     byte[] bArrDoFinal = mac.doFinal();   │ 调 byte[] bArrDoFinal = mac.doFinal()
 195|                     Intrinsics.checkNotNullExpressionValue(bArrDoFinal, "doFinal(...)");
                                                                │ Kotlin 样板（非空检查）
 196|                     boolean zEquals = StringsKt.equals(secureChannel.toHex(bArrDoFinal), strOptString4, true);
                                                                │ 调 boolean zEquals = StringsKt.equals(secureChan…
 197|                     if (!zEquals) {                       │ 若 !zEquals
 198|                         MessageDigest messageDigest2 = MessageDigest.getInstance("SHA-256");
                                                                │ 调 MessageDigest messageDigest2 = MessageDigest.…
 199|                         messageDigest2.update(bArrHexToBytes);
                                                                │ 调 messageDigest2.update(bArrHexToBytes)
 200|                         messageDigest2.update(bArrDecode);
                                                                │ 调 messageDigest2.update(bArrDecode)
 201|                         messageDigest2.update(bArrDigest);
                                                                │ 调 messageDigest2.update(bArrDigest)
 202|                         byte[] bArrDigest2 = messageDigest2.digest();
                                                                │ 调 byte[] bArrDigest2 = messageDigest2.digest()
 203|                         Intrinsics.checkNotNullExpressionValue(bArrDigest2, "digest(...)");
                                                                │ Kotlin 样板（非空检查）
 204|                         zEquals = StringsKt.equals(secureChannel.toHex(bArrDigest2), strOptString4, true);
                                                                │ zEquals = StringsKt.equals(secureChannel.toHex(bArr…
 205|                     }
 206|                     if (!zEquals) {                       │ 若 !zEquals
 207|                         Log.e(TAG, "route-pack: signature mismatch");
                                                                │ 日志（错误）
 208|                         try {                             │ try 开始
 209|                             CrashReporter.INSTANCE.reportCustom("route_sign_bad", "len=" + strOptString4.length());
                                                                │ 调 CrashReporter.INSTANCE.reportCustom("route_si…
 210|                         } catch (Throwable unused2) {     │ 捕获 Throwable unused2
 211|                         }
 212|                         function2.invoke(null, "轨迹包校验失败");
                                                                │ 调 function2.invoke(null, "轨迹包校验失败")
 213|                         return;                           │ 返回
 214|                     }
 215|                     Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
                                                                │ 调 Cipher cipher = Cipher.getInstance("AES/CBC/P…；注
                                                                │ ：AES/CBC/PKCS5Padding 解密
 216|                     cipher.init(2, new SecretKeySpec(bArrDigest, "AES"), new IvParameterSpec(bArrHexToBytes));
                                                                │ 调 cipher.init(2, new SecretKeySpec(bArrDigest, …
 217|                     byte[] bArrDoFinal2 = cipher.doFinal(bArrDecode);
                                                                │ 调 byte[] bArrDoFinal2 = cipher.doFinal(bArrDeco…
 218|                     if (bArrDoFinal2.length % 8 != 0) {   │ 若 bArrDoFinal2.length % 8 != 0
 219|                         function2.invoke(null, "轨迹数据损坏");
                                                                │ 调 function2.invoke(null, "轨迹数据损坏")
 220|                         return;                           │ 返回
 221|                     }
 222|                     ByteBuffer byteBufferWrap = ByteBuffer.wrap(bArrDoFinal2);
                                                                │ 调 ByteBuffer byteBufferWrap = ByteBuffer.wrap(b…
 223|                     ArrayList arrayList = new ArrayList(bArrDoFinal2.length / 8);
                                                                │ 调 ArrayList arrayList = new ArrayList(bArrDoFin…
 224|                     while (byteBufferWrap.remaining() >= 8) {
                                                                │ 循环 byteBufferWrap.remaining() >= 8
 225|                         double d = byteBufferWrap.getFloat();
                                                                │ 调 double d = byteBufferWrap.getFloat()
 226|                         double d2 = byteBufferWrap.getFloat();
                                                                │ 调 double d2 = byteBufferWrap.getFloat()
 227|                         if (d >= -90.0d && d <= 90.0d && d2 >= -180.0d && d2 <= 180.0d) {
                                                                │ 若 d >= -90.0d && d <= 90.0d && d2 >= -180.0d && d2 <=
                                                                │ 180.0d
 228|                             arrayList.add(new LatLng(d, d2));
                                                                │ 调 arrayList.add(new LatLng(d, d2))
 229|                         }
 230|                     }
 231|                     if (arrayList.size() < 2) {           │ 若 arrayList.size() < 2
 232|                         function2.invoke(null, "轨迹点不足");
                                                                │ 调 function2.invoke(null, "轨迹点不足")
 233|                         return;                           │ 返回
 234|                     } else {                              │ 否则
 235|                         function2.invoke(new RoutePack(arrayList, jSONObjectPost.optDouble("distance", 0.0d)), "");
                                                                │ 调 function2.invoke(new RoutePack(arrayList, jSO…；注
                                                                │ ：回调成功结果 RoutePack(points, distance)
 236|                         return;                           │ 返回
 237|                     }
 238|                 }
 239|             }
 240|             function2.invoke(null, "轨迹包格式错误");     │ 调 function2.invoke(null, "轨迹包格式错误")
 241|         } catch (Exception e) {                           │ 捕获 Exception e
 242|             Log.w(TAG, "fetchRoutePack: " + e.getMessage());
                                                                │ 日志（警告）
 243|             String message = e.getMessage();              │ 调 String message = e.getMessage()
 244|             if (message == null) {                        │ 若 message == null
 245|                 message = "network error";                │ message = "network error"
 246|             }
 247|             function2.invoke(null, message);              │ 调 function2.invoke(null, message)
 248|         }
 249|     }
```

**② 改版 Java（逐行注释）**

```java
  40|     public static final void fetchRoutePack$lambda$1(List list, Function2 function2, String str, Context context) {
                                                                │ 方法 fetchRoutePack$lambda$1(List list, Function2
                                                                │ function2, String …)→void（public static final）
  41|         if (list.size() < 2) {                            │ 若 list.size() < 2
  42|             function2.invoke(null, "轨迹太短");           │ 调 function2.invoke(null, "轨迹太短")
  43|             return;                                       │ 返回
  44|         }
  45|         ArrayList arrayList = new ArrayList();            │ 调 ArrayList arrayList = new ArrayList()
  46|         Iterator it = list.iterator();                    │ 调 Iterator it = list.iterator()
  47|         while (it.hasNext()) {                            │ 循环 it.hasNext()
  48|             Pair pair = (Pair) it.next();                 │ 调 Pair pair = (Pair) it.next()
  49|             arrayList.add(new LatLng(((Number) pair.getFirst()).doubleValue(), ((Number) pair.getSecond()).doubleValue()));
                                                                │ 调 arrayList.add(new LatLng(((Number) pair.getFi…
  50|         }
  51|         function2.invoke(new RoutePack(arrayList, 0.0d), "");
                                                                │ 调 function2.invoke(new RoutePack(arrayList, 0.0…
  52|     }
```

**③ 原版 smali 骨架（L158–881，共 724 行；Kotlin 内联样板折叠成 14 段，逐段对应行号）**

| 原版行 | 这一段做什么 |
|---|---|
| L158–192 | 参数准备 + `list.size() < 2` → 回调 `"轨迹太短"` 并 return |
| L195–211 | `runTicket` 空 → 回调 `"缺少跑单票据，请返回首页重新开始"` 并 return |
| L214–237 | `peekToken(context)` 空 → 回调 `"无令牌，请重新授权"` 并 return |
| L240–294 | 遍历 `outline`，每点 `[lat, lng]` 放进 `JSONArray points` |
| L297–426 | 拼 JSON：`action=route-pack, serial, fingerprint, fp_legacy, cert_fp, token, run_ticket, points` → `post(context, json)` → `ok=false` 则回调 `msg`（缺省 `route-pack failed`）并 return |
| L430–484 | 取 `iv` / `cipher` / `sign`；`iv` 或 `cipher` 为空 → 回调 `"轨迹包格式错误"` 并 return |
| L487–573 | `key = SHA-256(token)`；`ivBytes = hexToBytes(iv)`；`cipherBytes = Base64.decode(cipher)`；`sign` 空 → `Log.e("route-pack: sign missing, reject")` + `reportCustom("route_sign_missing", …)` + 回调 `"轨迹包校验缺失"` 并 return |
| L576–646 | `HMAC-SHA256(key, ivBytes ‖ cipherBytes)` 与 `sign` 比（忽略大小写）；不等再算 `SHA-256(ivBytes ‖ cipherBytes ‖ key)` 兜底比 |
| L647–691 | 两种算法都不等 → `Log.e("route-pack: signature mismatch")` + `reportCustom("route_sign_bad", "len=…")` + 回调 `"轨迹包校验失败"` 并 return |
| L694–736 | `Cipher.getInstance("AES/CBC/PKCS5Padding")`，key=`SHA-256(token)`、iv=`ivBytes`，解密；结果长度异常 → 回调 `"轨迹数据损坏"` 并 return |
| L740–807 | `ByteBuffer.wrap(明文)`，每次 8 字节 `getFloat()` 两次得 `(lat, lng)`，过滤 `-90..90` / `-180..180`，转 `LatLng` 加入列表 |
| L810–821 | 有效点 `< 2` → 回调 `"轨迹点不足"` 并 return |
| L824–843 | `new RoutePack(points, distance)`（`distance = optDouble("distance", 0.0)`）→ 回调 `(RoutePack, "")` |
| L845–880 | 外层 `catch (Exception)` → `Log.w`，回调 `e.getMessage()`（null 时 `"network error"`） |

**④ 改版 smali（逐行注释；L158–239）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（64 个展示行，含说明）</summary>

```smali
 158| .method private static final fetchRoutePack$lambda$1(Ljava/util/List;Lkotlin/jvm/functions/Function2;Ljava/lang/String;Landroid/content/Context;)V
                                                                │ 方法头：fetchRoutePack$lambda$1(List outline,
                                                                │ Function2 onResult, String runTicket, Context ctx)V
 159|     .locals 8                                             │ .locals 8：v0–v7 局部，入参 p0–p3 保持不动
 161|     invoke-interface {p0}, Ljava/util/List;->size()I      │ p0.size()：取画出的点数 → v0
 163|     move-result v0                                        │ v0 = 点数
 165|     const/4 v1, 0x2                                       │ v1 = 2
 167|     if-ge v0, v1, :cond_ok                                │ if-ge v0, v1, :cond_ok：点数 ≥ 2 就跳过错误分支；跳到
                                                                │ L178 继续转 LatLng ｜ 否则 → L169 「轨迹太短」return
 169|     const/4 v0, 0x0                                       │ v0 = 0（null，RoutePack 占位）
 171|     const-string v1, "轨迹太短"                           │ v1 = "轨迹太短"
 173|     invoke-interface {p1, v0, v1}, Lkotlin/jvm/functions/Function2;->invoke(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
                                                                │ 回调 onResult(null, "轨迹太短")（保留原版的输入校验）
 175|     return-void                                           │ return void
 177|     :cond_ok                                              │ :cond_ok 点数 ≥ 2 继续
 178|     new-instance v0, Ljava/util/ArrayList;                │ v0 = new ArrayList()（装 LatLng）
 180|     invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V  │ 调 ArrayList.<init>()V
 182|     invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;
                                                                │ p0.iterator() → 迭代器
 184|     move-result-object v1                                 │ v1 = 迭代器
 186|     :goto_loop                                            │ 循环头 :goto_loop
 187|     invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z
                                                                │ Iterator.hasNext()
 189|     move-result v2                                        │ v2 = 结果
 191|     if-eqz v2, :cond_done                                 │ if-eqz v2, :cond_done：没有下一个 → 跳出去；跳到 L228
                                                                │ 组装 RoutePack ｜ 否则 → L193 取下一个点
 193|     invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;
                                                                │ Iterator.next()
 195|     move-result-object v2                                 │ v2 = 当前元素
 197|     check-cast v2, Lkotlin/Pair;                          │ check-cast v2, Lkotlin/Pair; 强转成 Pair
 199|     invoke-virtual {v2}, Lkotlin/Pair;->getFirst()Ljava/lang/Object;
                                                                │ Pair.getFirst() → v3（纬度）
 201|     move-result-object v3                                 │ v3 = 第一个元素（Number）
 203|     check-cast v3, Ljava/lang/Number;                     │ check-cast Number
 205|     invoke-virtual {v3}, Ljava/lang/Number;->doubleValue()D
                                                                │ Number.doubleValue() → 结果在 v3/v4（double 占 2 寄存
                                                                │ 器）
 207|     move-result-wide v3                                   │ v3/v4 = 纬度
 209|     invoke-virtual {v2}, Lkotlin/Pair;->getSecond()Ljava/lang/Object;
                                                                │ Pair.getSecond() → v5（经度）
 211|     move-result-object v5                                 │ v5 = 第二个元素（Number）
 213|     check-cast v5, Ljava/lang/Number;                     │ check-cast Number
 215|     invoke-virtual {v5}, Ljava/lang/Number;->doubleValue()D
                                                                │ Number.doubleValue()
 217|     move-result-wide v5                                   │ v5/v6 = 经度
 219|     new-instance v7, Lcom/amap/api/maps/model/LatLng;     │ new-instance v7, Lcom/amap/api/maps/model/LatLng
 221|     invoke-direct {v7, v3, v4, v5, v6}, Lcom/amap/api/maps/model/LatLng;-><init>(DD)V
                                                                │ 调 LatLng(DD)V：v3/v4=纬度，v5/v6=经度
 223|     invoke-virtual {v0, v7}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z
                                                                │ ArrayList.add(v7)
 225|     goto :goto_loop                                       │ 回到循环头；→ L187 下一轮循环
 227|     :cond_done                                            │ :cond_done 循环结束
 228|     new-instance v1, Lcom/example/runapp/SecureChannel$RoutePack;
                                                                │ v1 = new SecureChannel$RoutePack
 230|     const-wide/16 v2, 0x0                                 │ v2/v3 = 0.0（double 常量 0）
 232|     invoke-direct {v1, v0, v2, v3}, Lcom/example/runapp/SecureChannel$RoutePack;-><init>(Ljava/util/List;D)V
                                                                │ 调 RoutePack(List, D)V：点列表 + distance=0.0（页面只
                                                                │ 有 distance>0 才覆盖已算里程）
 234|     const-string v0, ""                                   │ v0 = ""（错误消息空串）
 236|     invoke-interface {p1, v1, v0}, Lkotlin/jvm/functions/Function2;->invoke(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
                                                                │ 回调 onResult(RoutePack, "")，和原版成功路径的回调格式
                                                                │ 完全一致
 238|     return-void                                           │ return void
 239| .end method                                               │ 结束
```

</details>

> **关于“结果相同”**　同一个输入得到相同结果，只能说明这一次观察一致。如果调用者收到结果的时间或所在的线程发生变化，程序的其他行为仍可能不同。

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L158–159 | L158–159 | 方法头不变，`.registers 20` → `.locals 8` |
| L180–192 | L161–175 | 点数 < 2 → 回调「轨迹太短」：保留（指令换寄存器重排，等价） |
| L200–211 | — | 原版 ticket 空 → 「缺少跑单票据…」：整段删除（不再需要 ticket） |
| L217–237 | — | 原版 `peekToken` 空 → 「无令牌…」：整段删除 |
| L241–294 | L178–225 | 原版把 outline 打成 JSONArray points → 改成遍历 outline 直接 `new LatLng(lat,lng)` 加进 ArrayList |
| L297–426 | — | 原版拼 JSON（8 个字段）→ `post()` → `ok=false` 回调 msg：删除（不联网） |
| L430–484 | — | 原版取 iv/cipher/sign，iv 或 cipher 空 → 「轨迹包格式错误」：删除 |
| L487–573 | — | 原版 `SHA-256(token)` 派生 key、`sign` 空 → 上报 `route_sign_missing` + 「轨迹包校验缺失」：删除 |
| L576–646 | — | 原版 `HMAC-SHA256(key, iv‖cipher)` 校验 + `SHA-256(iv‖cipher‖key)` 兜底：删除 |
| L647–691 | — | 原版验签失败 → 上报 `route_sign_bad` + 「轨迹包校验失败」：删除 |
| L694–736 | — | 原版 `AES/CBC/PKCS5Padding` 解密、长度不对 → 「轨迹数据损坏」：删除 |
| L740–807 | — | 原版按 8 字节读两个 float、经纬度范围过滤后转 LatLng：删除（现成的 Pair 直接转） |
| L810–821 | — | 原版解密后点数 < 2 → 「轨迹点不足」：删除 |
| L824–843 | L228–238 | 原版 `new RoutePack(points, distance)`（distance 取响应）→ 改 `RoutePack(points, 0.0)` 回调 `(RoutePack, "")` |
| L845–880 | — | 原版整体 `catch` → 回调异常信息/「network error」：删除（本地转换不会 IO 异常） |

#### C-10 `get` —— 远程配置读取口（服务器「遥控器」）

**位置**：smali 原版 `RemoteConfig.smali` L1366–1373（8 行） → 改版 L1366–1372（7 行）；Java 原版 `RemoteConfig.java` L429–431（3 行） → 改版 L57–59（3 行）。  
**动作**：④ 断源　　**方法**：`RemoteConfig.get`

**为什么改**：原版：返回静态字段 `current`（可能已被 `refresh` / `loadCached` 改成服务器下发值）。改版：恒返回类加载时创建的 `DEFAULTS` 对象（`versionCodeMin=0`、`featureRun=true`、`featureMap=true`、`notice=null` 等安全值）。

**① 原版 Java（逐行注释）**

```java
 429|     public final Config get() {   │ 方法 get()→Config（public final）
 430|         return current;           │ 返回 current
 431|     }
```

**② 改版 Java（逐行注释）**

```java
  57|     public final Config get() {   │ 方法 get()→Config（public final）
  58|         return DEFAULTS;          │ 返回 DEFAULTS
  59|     }
```

**③ 原版 smali（逐行注释；L1366–1373，共 5 行指令）**

```smali
1366| .method public final get()Lcom/example/runapp/RemoteConfig$Config;
                                                                │ 方法 get()→RemoteConfig.Config（public final）
1367|     .registers 2                                          │ 寄存器 2 个
1370|     sget-object v0, Lcom/example/runapp/RemoteConfig;->current:Lcom/example/runapp/RemoteConfig$Config;
                                                                │ v0=RemoteConfig.current；注：原版返回静态 current（
                                                                │ refresh/loadCached 会改它）
1372|     return-object v0                                      │ 返回 v0
1373| .end method
```

**④ 改版 smali（逐行注释；L1366–1372）**

```smali
1366| .method public final get()Lcom/example/runapp/RemoteConfig$Config;
                                                                │ 方法头：get()RemoteConfig$Config
1367|     .registers 2                                          │ 2 个寄存器
1369|     sget-object v0, Lcom/example/runapp/RemoteConfig;->DEFAULTS:Lcom/example/runapp/RemoteConfig$Config;
                                                                │ sget-object v0, RemoteConfig->DEFAULTS：读静态字段
                                                                │ DEFAULTS
1371|     return-object v0                                      │ 返回 DEFAULTS（原版是读 current）
1372| .end method                                               │ 结束
```

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L1366–1372 | L1366–1371 | 方法头不变；`sget-object ... ->current` 改成 `->DEFAULTS` |


#### C-11 `loadCached` —— 读本地缓存的服务器配置

**位置**：smali 原版 `RemoteConfig.smali` L1375–1477（103 行） → 改版 L1374–1378（5 行）；Java 原版 `RemoteConfig.java` L433–450（18 行） → 改版 L61–62（2 行）。  
**动作**：④ 断源　　**方法**：`RemoteConfig.loadCached`

**为什么改**：原版：读 `SharedPreferences(remote_config)` 的 `payload` / `fetched_at`，`parse` 成 Config 赋给静态 `current`。改版：空方法。

**① 原版 Java（逐行注释）**

```java
 433|     public final void loadCached(Context context) {       │ 方法 loadCached(Context context)→void（public final）
 434|         String str = "";
 435|         Intrinsics.checkNotNullParameter(context, "context");
                                                                │ Kotlin 样板（非空检查）
 436|         try {                                             │ try 开始
 437|             SharedPreferences sharedPreferences = context.getSharedPreferences(PREF, 0);
                                                                │ 调 SharedPreferences sharedPreferences = context…
 438|             String string = sharedPreferences.getString("payload", "");
                                                                │ 调 String string = sharedPreferences.getString("…
 439|             if (string != null) {                         │ 若 string != null
 440|                 str = string;                             │ str = string
 441|             }
 442|             if (str.length() == 0) {                      │ 若 str.length() == 0
 443|                 return;                                   │ 返回
 444|             }
 445|             current = parse(new JSONObject(str), sharedPreferences.getLong("fetched_at", 0L));
                                                                │ current = parse(new JSONObject(str), sharedPreferen…；
                                                                │ 注：parse 成 Config 并覆盖静态 current
 446|             Log.d(TAG, "loaded cached config");           │ 日志（调试）
 447|         } catch (Throwable th) {                          │ 捕获 Throwable th
 448|             Log.w(TAG, "loadCached failed: " + th.getMessage());
                                                                │ 日志（警告）
 449|         }
 450|     }
```

**② 改版 Java（逐行注释）**

```java
  61|     public final void loadCached(Context context) {  │ 方法 loadCached(Context context)→void（public final）
  62|     }
```

**③ 原版 smali（逐行注释；L1375–1477，共 53 行指令）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（73 个展示行，含说明）</summary>

```smali
1375| .method public final loadCached(Landroid/content/Context;)V
                                                                │ 方法 loadCached(Context)→void（public final）
1376|     .registers 7                                          │ 寄存器 7 个
1378|     const-string v0, ""                                   │ v0=""
1380|     const-string v1, "RemoteConfig"                       │ v1="RemoteConfig"
1382|     const-string v2, "context"                            │ v2="context"
1384|     invoke-static {p1, v2}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
1387|     :try_start_9
1388|     const-string v2, "remote_config"                      │ v2="remote_config"；注：读 prefs 文件 remote_config
1390|     const/4 v3, 0x0                                       │ v3=0
1392|     invoke-virtual {p1, v2, v3}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;
                                                                │ 调 Context.getSharedPreferences(p1,v2,v3)→
                                                                │ SharedPreferences
1394|     move-result-object p1                                 │ p1=上步返回对象
1397|     const-string v2, "payload"                            │ v2="payload"；注：取 payload（上次服务器下发的配置
                                                                │ JSON）
1399|     invoke-interface {p1, v2, v0}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
                                                                │ 调 SharedPreferences.getString(p1,v2,v0)→String
1401|     move-result-object v2                                 │ v2=上步返回对象
1403|     if-nez v2, :cond_19                                   │ v2≠0 → L1408 用 payload ｜ 否则 → L1405 goto→用空串
1405|     goto :goto_1a                                         │ → L1412 v0=空串，继续判长度
1407|     :cond_19
1408|     move-object v0, v2                                    │ v0=v2
1411|     :goto_1a
1412|     move-object v2, v0                                    │ v2=v0
1414|     check-cast v2, Ljava/lang/CharSequence;               │ v2 强转 CharSequence
1416|     invoke-interface {v2}, Ljava/lang/CharSequence;->length()I
                                                                │ 调 CharSequence.length(v2)→int
1418|     move-result v2                                        │ v2=上步返回值
1420|     if-nez v2, :cond_24                                   │ v2≠0 → L1426 解析 JSON 覆盖 current ｜ 否则 → L1422
                                                                │ return（不加载）
1422|     return-void                                           │ 返回
1425|     :cond_24
1426|     new-instance v2, Lorg/json/JSONObject;                │ v2=new JSONObject；注：new JSONObject(payload)
1428|     invoke-direct {v2, v0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V
                                                                │ 构造 JSONObject(v2,v0)
1431|     const-string v0, "fetched_at"                         │ v0="fetched_at"；注：取 fetched_at
1433|     const-wide/16 v3, 0x0                                 │ v3/v4=0
1435|     invoke-interface {p1, v0, v3, v4}, Landroid/content/SharedPreferences;->getLong(Ljava/lang/String;J)J
                                                                │ 调 SharedPreferences.getLong(p1,v0,v3,v4)→long
1437|     move-result-wide v3                                   │ v3/v4=上步返回值
1439|     invoke-direct {p0, v2, v3, v4}, Lcom/example/runapp/RemoteConfig;->parse(Lorg/json/JSONObject;J)Lcom/example/runapp/RemoteConfig$Config;
                                                                │ 调 parse(p0,v2,v3,v4)→Config；注：parse(json,
                                                                │ fetched_at) → Config
1441|     move-result-object p1                                 │ p1=上步返回对象
1443|     sput-object p1, Lcom/example/runapp/RemoteConfig;->current:Lcom/example/runapp/RemoteConfig$Config;
                                                                │ RemoteConfig.current=p1；注：写静态 current（缓存配置
                                                                │ 就此生效）
1446|     const-string p1, "loaded cached config"               │ p1="loaded cached config"
1448|     invoke-static {v1, p1}, Landroid/util/Log;->d(Ljava/lang/String;Ljava/lang/String;)I
                                                                │ 调 Log.d(v1,p1)→int（丢弃）
1449|     :try_end_3c
1450|     .catchall {:try_start_9 .. :try_end_3c} :catchall_3d  │ 异常表：try 出错→:catchall_3d
1452|     return-void                                           │ 返回
1454|     :catchall_3d
1455|     move-exception p1                                     │ p1=捕获到的异常
1458|     invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;
                                                                │ 调 Throwable.getMessage(p1)→String
1460|     move-result-object p1                                 │ p1=上步返回对象
1462|     new-instance v0, Ljava/lang/StringBuilder;            │ v0=new StringBuilder
1464|     const-string v2, "loadCached failed: "                │ v2="loadCached failed: "
1466|     invoke-direct {v0, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V
                                                                │ 构造 StringBuilder(v0,v2)
1468|     invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
                                                                │ 调 StringBuilder.append(v0,p1)→StringBuilder（丢弃）
1470|     invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
                                                                │ 调 StringBuilder.toString(v0)→String
1472|     move-result-object p1                                 │ p1=上步返回对象
1474|     invoke-static {v1, p1}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I
                                                                │ 调 Log.w(v1,p1)→int（丢弃）
1476|     return-void                                           │ 返回
1477| .end method
```

</details>

**④ 改版 smali（逐行注释；L1374–1378）**

```smali
1374| .method public final loadCached(Landroid/content/Context;)V
                                                                │ 方法头：loadCached(Context)V
1375|     .registers 2                                          │ .registers 2：p0(this)=v0、p1(Context)=v1（都用不到，
                                                                │ 直接返回）
1377|     return-void                                           │ return-void：整个方法只剩返回 → 不读 prefs、不覆盖
                                                                │ current
1378| .end method                                               │ 结束
```

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L1375–1377 | L1374–1377 | 方法头；`.registers 7` → `.registers 2` |
| L1387–1449 | L1377 | 原版 `try`：getSharedPreferences → getString("payload") → 空就 return → `new JSONObject` → getLong("fetched_at") → `parse(...)` → `sput-object current` → Log.d → 整段删 |
| L1450–1476 | L1377 | 原版 `catchall` → Log.w("loadCached failed: …") → 删 |

#### C-12 `refresh` —— 联网拉 remote_config.php（真实实现在 lambda 里）

**位置**：smali 原版 `RemoteConfig.smali` L1479–1528（50 行） → 改版 L1380–1384（5 行）；Java 原版 `RemoteConfig.java` L460–470（11 行） → 改版 L64–65（2 行）。  
**动作**：④ 断源　　**方法**：`RemoteConfig.refresh`

**为什么改**：原版：`inFlight.compareAndSet(false, true)` 防重入，然后 `new Thread(lambda → refresh$lambda$4(ctx, onDone)).start()`。改版：空方法（不置 inFlight、不起线程、不联网、不 RSA 验签、不写缓存、不回调）。

**① 原版 Java（逐行注释）**

```java
 460|     public final void refresh(final Context context, final Function1<? super Boolean, Unit> onDone) {
                                                                │ 方法 refresh(final Context context, final Function1<…)
                                                                │ →void（public final）
 461|         Intrinsics.checkNotNullParameter(context, "context");
                                                                │ Kotlin 样板（非空检查）
 462|         if (inFlight.compareAndSet(false, true)) {        │ 若 inFlight.compareAndSet(false, true)
 463|             new Thread(new Runnable() { // from class: com.example.runapp.RemoteConfig$$ExternalSyntheticLambda0
 464|                 @Override // java.lang.Runnable
 465|                 public final void run() {                 │ 方法 run()→void（public final）
 466|                     RemoteConfig.refresh$lambda$4(context, onDone);
                                                                │ 调 RemoteConfig.refresh$lambda$4(context, onDone)
 467|                 }
 468|             }).start();                                   │ 回调结束并 start()
 469|         }
 470|     }
```

**② 改版 Java（逐行注释）**

```java
  64|     public final void refresh(Context context, Function1 onDone) {
                                                                │ 方法 refresh(Context context, Function1 onDone)→void（
                                                                │ public final）
  65|     }
```

**③ 原版 smali（逐行注释；L1479–1528，共 19 行指令）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（32 个展示行，含说明）</summary>

```smali
1479| .method public final refresh(Landroid/content/Context;Lkotlin/jvm/functions/Function1;)V
                                                                │ 方法 refresh(Context, Function1)→void（public final）
1480|     .registers 6                                          │ 寄存器 6 个
1493|     const-string v0, "context"                            │ v0="context"
1495|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
1498|     sget-object v0, Lcom/example/runapp/RemoteConfig;->inFlight:Ljava/util/concurrent/atomic/AtomicBoolean;
                                                                │ v0=RemoteConfig.inFlight；注：取 inFlight 原子布尔（防
                                                                │ 重入）
1500|     const/4 v1, 0x0                                       │ v1=0
1502|     const/4 v2, 0x1                                       │ v2=1
1504|     invoke-virtual {v0, v1, v2}, Ljava/util/concurrent/atomic/AtomicBoolean;->compareAndSet(ZZ)Z
                                                                │ 调 AtomicBoolean.compareAndSet(v0,v1,v2)→boolean；注：
                                                                │ compareAndSet(false, true)
1506|     move-result v0                                        │ v0=上步返回值
1508|     if-nez v0, :cond_10                                   │ v0≠0 → L1514 new Thread 拉配置 ｜ 否则 → L1510 return
                                                                │ （防重入）；注：已在拉取 → 直接 return
1510|     return-void                                           │ 返回
1513|     :cond_10
1514|     new-instance v0, Ljava/lang/Thread;                   │ v0=new Thread；注：new
                                                                │ Thread(RemoteConfig$$ExternalSyntheticLambda0)
1517|     new-instance v1, Lcom/example/runapp/RemoteConfig$$ExternalSyntheticLambda0;
                                                                │ v1=new ExternalSyntheticLambda0
1519|     invoke-direct {v1, p1, p2}, Lcom/example/runapp/RemoteConfig$$ExternalSyntheticLambda0;-><init>(Landroid/content/Context;Lkotlin/jvm/functions/Function1;)V
                                                                │ 构造 ExternalSyntheticLambda0(v1,p1,p2)；注：lambda 里
                                                                │ 调 refresh$lambda$4(context, onDone) → 网络+RSA 验签+
                                                                │ 写缓存
1522|     invoke-direct {v0, v1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V
                                                                │ 构造 Thread(v0,v1)
1525|     invoke-virtual {v0}, Ljava/lang/Thread;->start()V     │ 调 Thread.start(v0)；注：start() 启动线程
1527|     return-void                                           │ 返回
1528| .end method
```

</details>

**④ 改版 smali（逐行注释；L1380–1384）**

```smali
1380| .method public final refresh(Landroid/content/Context;Lkotlin/jvm/functions/Function1;)V
                                                                │ 方法头：refresh(Context, Function1)V
1381|     .registers 3                                          │ .registers 3：p0(this)=v0、p1(Context)=v1、p2(onDone)=
                                                                │ v2（都不使用，直接返回）
1383|     return-void                                           │ return-void：直接返回 → 不 CompareAndSet、不 new
                                                                │ Thread、不联网
1384| .end method                                               │ 结束
```

> `refresh$lambda$4` 里才是 `remote_config.php` 的 POST、RSA-SHA256 验签（失败日志 `SIGNATURE INVALID — 拒绝应用配置`）、写 `remote_config` 缓存。它现在仍在 dex 里但没人启动它。

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L1479–1480 | L1380–1381 | 方法头；`.registers 6` → `.registers 3` |
| L1498–1510 | L1383 | 原版 `inFlight.compareAndSet` 失败就 return → 删 |
| L1514–1527 | L1383 | 原版 new Thread(SyntheticLambda0：refresh$lambda$4) + start → 删 |

#### C-13 `apply` —— 公告弹窗 + 版本过低强制更新

**位置**：smali 原版 `RemoteGuard.smali` L898–923（26 行） → 改版 L898–902（5 行）；Java 原版 `RemoteGuard.java` L39–44（6 行） → 改版 L35–36（2 行）。  
**动作**：④ 断源　　**方法**：`RemoteGuard.apply`

**为什么改**：原版：`RemoteConfig.get()` 取配置，`showNotice(activity, notice)` 弹公告（`blocking` 时不可取消），`enforceVersion(activity, config)` 在 `versionCodeMin > 当前` 时弹不可取消的「版本过低」并下载强更包。改版：空方法。

**① 原版 Java（逐行注释）**

```java
  39|     public final void apply(Activity activity) {          │ 方法 apply(Activity activity)→void（public final）
  40|         Intrinsics.checkNotNullParameter(activity, "activity");
                                                                │ Kotlin 样板（非空检查）
  41|         RemoteConfig.Config config = RemoteConfig.INSTANCE.get();
                                                                │ 调 RemoteConfig.Config config = RemoteConfig.INS…；注
                                                                │ ：取配置
  42|         showNotice(activity, config.getNotice());         │ 调 showNotice(activity, config.getNotice())；注：公告
                                                                │ 弹窗
  43|         enforceVersion(activity, config);                 │ 调 enforceVersion(activity, config)；注：版本强更
  44|     }
```

**② 改版 Java（逐行注释）**

```java
  35|     public final void apply(Activity activity) {  │ 方法 apply(Activity activity)→void（public final）
  36|     }
```

**③ 原版 smali（逐行注释；L898–923，共 13 行指令）**

```smali
 898| .method public final apply(Landroid/app/Activity;)V       │ 方法 apply(Activity)→void（public final）
 899|     .registers 4                                          │ 寄存器 4 个
 901|     const-string v0, "activity"                           │ v0="activity"
 903|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
 906|     sget-object v0, Lcom/example/runapp/RemoteConfig;->INSTANCE:Lcom/example/runapp/RemoteConfig;
                                                                │ v0=RemoteConfig.INSTANCE；注：RemoteConfig.get()
 908|     invoke-virtual {v0}, Lcom/example/runapp/RemoteConfig;->get()Lcom/example/runapp/RemoteConfig$Config;
                                                                │ 调 RemoteConfig.get(v0)→Config
 910|     move-result-object v0                                 │ v0=上步返回对象
 913|     invoke-virtual {v0}, Lcom/example/runapp/RemoteConfig$Config;->getNotice()Lcom/example/runapp/RemoteConfig$Notice;
                                                                │ 调 Config.getNotice(v0)→Notice；注：取配置里的 notice
                                                                │ （公告）
 915|     move-result-object v1                                 │ v1=上步返回对象
 917|     invoke-direct {p0, p1, v1}, Lcom/example/runapp/RemoteGuard;->showNotice(Landroid/app/Activity;Lcom/example/runapp/RemoteConfig$Notice;)V
                                                                │ 调 showNotice(p0,p1,v1)；注：showNotice：弹公告（
                                                                │ blocking 时不可取消）
 920|     invoke-direct {p0, p1, v0}, Lcom/example/runapp/RemoteGuard;->enforceVersion(Landroid/app/Activity;Lcom/example/runapp/RemoteConfig$Config;)V
                                                                │ 调 enforceVersion(p0,p1,v0)；注：enforceVersion：
                                                                │ versionCodeMin 高于当前就弹「版本过低」强更
 922|     return-void                                           │ 返回
 923| .end method
```

**④ 改版 smali（逐行注释；L898–902）**

```smali
 898| .method public final apply(Landroid/app/Activity;)V  │ 方法头：apply(Activity)V
 899|     .registers 2                                     │ .registers 2：p0(this)=v0、p1(Activity)=v1（都不使用，
                                                           │ 直接返回）
 901|     return-void                                      │ return-void：不读配置、不弹公告、不检查版本
 902| .end method                                          │ 结束
```

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L898–899 | L898–899 | 方法头；`.registers 4` → `.registers 2` |
| L905–920 | L901 | 原版 `get()` → `getNotice()` → `showNotice` → `enforceVersion` → 整段删 |
| L922 | L901 | return-void |

#### C-14 `checkUpdate` —— OTA 更新检查（强制更新弹窗的来源）

**位置**：smali 原版 `UpdateHelper.smali` L1401–1445（45 行） → 改版 L1401–1409（9 行）；Java 原版 `UpdateHelper.java` L638–642（5 行） → 改版 L91–93（3 行）。  
**动作**：④ 断源　　**方法**：`UpdateHelper.checkUpdate`

**为什么改**：原版：`scope.launch(UpdateHelper$checkUpdate$1(ctx, onResult))` 启动协程；协程里 GET `ota.example.com/dl/update.php?serial=…`，`verifyUpdateSign` 做 RSA+SHA256 验签、校验 30 分钟时间窗、域名白名单，比较版本后回 `UpdateInfo`。改版：直接 `onResult.invoke(null)`（= 没有新版本）。

**① 原版 Java（逐行注释）**

```java
 638|     public final void checkUpdate(Context ctx, Function1<? super UpdateInfo, Unit> onResult) {
                                                                │ 方法 checkUpdate(Context ctx, Function1<? super
                                                                │ UpdateIn…)→void（public final）
 639|         Intrinsics.checkNotNullParameter(ctx, "ctx");     │ Kotlin 样板（非空检查）
 640|         Intrinsics.checkNotNullParameter(onResult, "onResult");
                                                                │ Kotlin 样板（非空检查）
 641|         BuildersKt__Builders_commonKt.launch$default(scope, null, null, new AnonymousClass1(ctx, onResult, null), 3, null);
                                                                │ 调 BuildersKt__Builders_commonKt.launch$default(…；注
                                                                │ ：启动协程（网络+验签在 UpdateHelper$checkUpdate$1）
 642|     }
```

**② 改版 Java（逐行注释）**

```java
  91|     public final void checkUpdate(Context ctx, Function1 onResult) {
                                                                │ 方法 checkUpdate(Context ctx, Function1 onResult)→void
                                                                │ （public final）
  92|         onResult.invoke(null);                            │ 调 onResult.invoke(null)
  93|     }
```

**③ 原版 smali（逐行注释；L1401–1445，共 18 行指令）**

<details class="mt-fold"><summary>展开较长的 smali 摘录（30 个展示行，含说明）</summary>

```smali
1401| .method public final checkUpdate(Landroid/content/Context;Lkotlin/jvm/functions/Function1;)V
                                                                │ 方法 checkUpdate(Context, Function1)→void（public
                                                                │ final）
1402|     .registers 10                                         │ 寄存器 10 个
1415|     const-string v0, "ctx"                                │ v0="ctx"
1417|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
1419|     const-string v0, "onResult"                           │ v0="onResult"
1421|     invoke-static {p2, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
1424|     sget-object v1, Lcom/example/runapp/UpdateHelper;->scope:Lkotlinx/coroutines/CoroutineScope;
                                                                │ v1=UpdateHelper.scope；注：取协程作用域 scope（
                                                                │ UpdateHelper 的静态字段）
1426|     new-instance v0, Lcom/example/runapp/UpdateHelper$checkUpdate$1;
                                                                │ v0=new 1；注：new UpdateHelper$checkUpdate$1(ctx,
                                                                │ onResult)
1428|     const/4 v2, 0x0                                       │ v2=0
1430|     invoke-direct {v0, p1, p2, v2}, Lcom/example/runapp/UpdateHelper$checkUpdate$1;-><init>(Landroid/content/Context;Lkotlin/jvm/functions/Function1;Lkotlin/coroutines/Continuation;)V
                                                                │ 构造 1(v0,p1,p2,v2)
1432|     move-object v4, v0                                    │ v4=v0
1434|     check-cast v4, Lkotlin/jvm/functions/Function2;       │ v4 强转 Function2
1436|     const/4 v5, 0x3                                       │ v5=3
1438|     const/4 v6, 0x0                                       │ v6=0
1440|     const/4 v3, 0x0                                       │ v3=0
1442|     invoke-static/range {v1 .. v6}, Lkotlinx/coroutines/BuildersKt;->launch$default(Lkotlinx/coroutines/CoroutineScope;Lkotlin/coroutines/CoroutineContext;Lkotlinx/coroutines/CoroutineStart;Lkotlin/jvm/functions/Function2;ILjava/lang/Object;)Lkotlinx/coroutines/Job;
                                                                │ 调 BuildersKt.launch$default(v1-v6)→Job（丢弃）；注：
                                                                │ launch：网络+验签+解析全在协程体里（
                                                                │ UpdateHelper$checkUpdate$1）
1444|     return-void                                           │ 返回
1445| .end method
```

</details>

**④ 改版 smali（逐行注释；L1401–1409）**

```smali
1401| .method public final checkUpdate(Landroid/content/Context;Lkotlin/jvm/functions/Function1;)V
                                                                │ 方法头：checkUpdate(Context, Function1 onResult)V
1402|     .registers 4                                          │ 4 个寄存器：v0 是局部；p0=this、p1=ctx、p2=onResult 落
                                                                │ 在 v1–v3
1404|     const/4 v0, 0x0                                       │ v0 = 0（null：表示“没有更新信息”）
1406|     invoke-interface {p2, v0}, Lkotlin/jvm/functions/Function1;->invoke(Ljava/lang/Object;)Ljava/lang/Object;
                                                                │ invoke-interface {p2, v0}, Function1->invoke：同步回调
                                                                │ onResult(null)
1408|     return-void                                           │ return void（原版启动的协程 UpdateHelper$checkUpdate$1
                                                                │ 不再启动）
1409| .end method                                               │ 结束
```

> `UpdateHelper$checkUpdate$1` 协程体（网络 + 验签 + 解析 `versionCode/force/forceBelow/versionName/url/note/size/sha256`）现在不会被启动；`verifyUpdateSign` / `isTrustedUpdateUrl` / `verifyApkSha256` / `verifyApkSigner` / `verifyUriSha256` 同理全部不再执行。

**⑤ 对照要点**

| 原版行 | 改版行 | 说明 |
|---|---|---|
| L1401–1421 | L1401–1402 | 方法头；`.registers 10` → `.registers 4`；两个参数判空（Intrinsics）删除 |
| L1424–1444 | L1404–1408 | 原版 `scope.launch(UpdateHelper$checkUpdate$1)` → 换成 `const/4 v0, 0x0` + `onResult.invoke(null)` |


<span id="c-15-附mt-教程-34-的等价改法改公有-fetchroutepack不动-lambda1" class="mt-old-link"></span>

#### C-15 补充记录：两份 smali 的执行时机

原版公有方法（`SecureChannel.smali`）：只有 `new Thread(...).start()`，真正干活的是 `$lambda$1`。逐行注释：

<details class="mt-fold"><summary>展开较长的 smali 摘录（26 个展示行，含说明）</summary>

```smali
1189| .method public final fetchRoutePack(Landroid/content/Context;Ljava/util/List;Ljava/lang/String;Lkotlin/jvm/functions/Function2;)V
                                                                │ 方法 fetchRoutePack(Context, List, String, Function2)→
                                                                │ void（public final）
1190|     .registers 7                                          │ 寄存器 7 个
1211|     const-string v0, "context"                            │ v0="context"
1213|     invoke-static {p1, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
1215|     const-string v0, "outline"                            │ v0="outline"
1217|     invoke-static {p2, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
1219|     const-string v0, "runTicket"                          │ v0="runTicket"
1221|     invoke-static {p3, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
1223|     const-string v0, "onResult"                           │ v0="onResult"
1225|     invoke-static {p4, v0}, Lkotlin/jvm/internal/Intrinsics;->checkNotNullParameter(Ljava/lang/Object;Ljava/lang/String;)V
                                                                │ Kotlin 空检查（样板）
1228|     new-instance v0, Ljava/lang/Thread;                   │ v0=new Thread
1231|     new-instance v1, Lcom/example/runapp/SecureChannel$$ExternalSyntheticLambda0;
                                                                │ v1=new ExternalSyntheticLambda0
1233|     invoke-direct {v1, p2, p4, p3, p1}, Lcom/example/runapp/SecureChannel$$ExternalSyntheticLambda0;-><init>(Ljava/util/List;Lkotlin/jvm/functions/Function2;Ljava/lang/String;Landroid/content/Context;)V
                                                                │ 构造 ExternalSyntheticLambda0(v1,p2,p4,p3,p1)
1236|     invoke-direct {v0, v1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V
                                                                │ 构造 Thread(v0,v1)
1239|     invoke-virtual {v0}, Ljava/lang/Thread;->start()V     │ 调 Thread.start(v0)
1241|     return-void                                           │ 返回
1242| .end method
```

</details>

第二份 smali 的逐行记录。原记录使用 smali 3.0.10 验证了可汇编性。

<details class="mt-fold"><summary>展开较长的 smali 摘录（60 个展示行，含说明）</summary>

```smali
   1| .method public final fetchRoutePack(Landroid/content/Context;Ljava/util/List;Ljava/lang/String;Lkotlin/jvm/functions/Function2;)V
                                                                │ 方法 fetchRoutePack(Context, List, String, Function2)→
                                                                │ void（public final）
   2|     .locals 8                                             │ 局部寄存器 8 个
   4|     invoke-interface {p2}, Ljava/util/List;->size()I      │ 调 List.size(p2)→int
   6|     move-result v0                                        │ v0=上步返回值
   8|     const/4 v1, 0x2                                       │ v1=2
  10|     if-ge v0, v1, :cond_ok                                │ v0≥v1 → L21 继续转 LatLng ｜ 否则 → L12 「轨迹太短」
                                                                │ return
  12|     const/4 v0, 0x0                                       │ v0=0
  14|     const-string v1, "\u8f68\u8ff9\u592a\u77ed"           │ v1="轨迹太短"
  16|     invoke-interface {p4, v0, v1}, Lkotlin/jvm/functions/Function2;->invoke(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
                                                                │ 调 Function2.invoke(p4,v0,v1)→Object（丢弃）
  18|     return-void                                           │ 返回
  20|     :cond_ok
  21|     new-instance v0, Ljava/util/ArrayList;                │ v0=new ArrayList
  23|     invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V  │ 构造 ArrayList(v0)
  25|     invoke-interface {p2}, Ljava/util/List;->iterator()Ljava/util/Iterator;
                                                                │ 调 List.iterator(p2)→Iterator
  27|     move-result-object v1                                 │ v1=上步返回对象
  29|     :goto_loop
  30|     invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z
                                                                │ 调 Iterator.hasNext(v1)→boolean
  32|     move-result v2                                        │ v2=上步返回值
  34|     if-eqz v2, :cond_done                                 │ v2==0 → L71 组装 RoutePack ｜ 否则 → L36 取下一个点
  36|     invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;
                                                                │ 调 Iterator.next(v1)→Object
  38|     move-result-object v2                                 │ v2=上步返回对象
  40|     check-cast v2, Lkotlin/Pair;                          │ v2 强转 Pair
  42|     invoke-virtual {v2}, Lkotlin/Pair;->getFirst()Ljava/lang/Object;
                                                                │ 调 Pair.getFirst(v2)→Object
  44|     move-result-object v3                                 │ v3=上步返回对象
  46|     check-cast v3, Ljava/lang/Number;                     │ v3 强转 Number
  48|     invoke-virtual {v3}, Ljava/lang/Number;->doubleValue()D
                                                                │ 调 Number.doubleValue(v3)→double
  50|     move-result-wide v3                                   │ v3/v4=上步返回值
  52|     invoke-virtual {v2}, Lkotlin/Pair;->getSecond()Ljava/lang/Object;
                                                                │ 调 Pair.getSecond(v2)→Object
  54|     move-result-object v5                                 │ v5=上步返回对象
  56|     check-cast v5, Ljava/lang/Number;                     │ v5 强转 Number
  58|     invoke-virtual {v5}, Ljava/lang/Number;->doubleValue()D
                                                                │ 调 Number.doubleValue(v5)→double
  60|     move-result-wide v5                                   │ v5/v6=上步返回值
  62|     new-instance v7, Lcom/amap/api/maps/model/LatLng;     │ v7=new LatLng
  64|     invoke-direct {v7, v3, v4, v5, v6}, Lcom/amap/api/maps/model/LatLng;-><init>(DD)V
                                                                │ 构造 LatLng(v7,v3,v4,v5,v6)
  66|     invoke-virtual {v0, v7}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z
                                                                │ 调 ArrayList.add(v0,v7)→boolean（丢弃）
  68|     goto :goto_loop                                       │ → L30 下一轮循环
  70|     :cond_done
  71|     new-instance v1, Lcom/example/runapp/SecureChannel$RoutePack;
                                                                │ v1=new RoutePack
  73|     const-wide/16 v2, 0x0                                 │ v2/v3=0
  75|     invoke-direct {v1, v0, v2, v3}, Lcom/example/runapp/SecureChannel$RoutePack;-><init>(Ljava/util/List;D)V
                                                                │ 构造 RoutePack(v1,v0,v2,v3)
  77|     const-string v0, ""                                   │ v0=""
  79|     invoke-interface {p4, v1, v0}, Lkotlin/jvm/functions/Function2;->invoke(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
                                                                │ 调 Function2.invoke(p4,v1,v0)→Object（丢弃）
  81|     return-void                                           │ 返回
  82| .end method
```

</details>

**回调**可以理解成“事情做完后通知我的那段代码”。**线程**决定这段代码在哪条执行路径上运行。这里两份记录的回调时机和线程安排存在差异。能汇编通过，并不足以证明两者在所有场景下行为一致。

---

**速查：自己写同类对比**——先看 `0x0/0x1/-0x1` 那几行，那几乎就是全部结论；原版里每个 `if-*` 与 `return*` 都是一道门；改版若只剩 `const` + `return` / `invoke` + `return-void`，说明方法被整段替换、原版分支全失效。

[回到全文目录 ↑](#mt-start)
