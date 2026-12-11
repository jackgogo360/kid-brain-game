# 少儿趣味学习游戏知识库（Knowledge Base）

本目录为 `kid-brain-game` 的全学科结构化知识库，所有内容均提供 **JSON（供程序/游戏引擎直接读取）** 与 **Markdown（供人工阅读与校对）** 双格式。

## 目录结构与内容清单

| 子目录 | 学科领域 | 包含文件 | 规模说明 |
| :--- | :--- | :--- | :--- |
| `01_chinese/` | **语文** | `idioms_500.json/.md`<br>`poems_200.json/.md`<br>`characters_2000.json/.md`<br>`classics_sanguo_xiyou.json/.md` | 500个常用成语及释义出处<br>200首小学生必备古诗及译文注释<br>2000个常用汉字（拼音、部首、笔画、组词、释义）<br>《西游记》《三国演义》核心人物与经典故事（含检验题） |
| `02_english/` | **英语** | `words_1000.json/.md`<br>`sentences_1000.json/.md` | 1000个高频核心单词（词性、释义、短语）<br>1000个少儿日常实用英语句子（中英对照、按场景分类） |
| `03_math/` | **数学** | `add_sub_within_50.json/.md`<br>`multiplication_division_table.json/.md`<br>`comprehensive_300.json/.md` | 500道50以内分层加减法题库<br>45句九九乘法口诀 + 81道表内乘法 + 81道表内除法<br>300道1-3年级综合数学应用与思维题（含解析） |
| `04_geography/` | **地理** | `domestic_200.json/.md`<br>`international_200.json/.md` | 200道国内地理与国家版图常识（含答案解析）<br>200道国际地理常识（含答案解析） |
| `05_physics/` | **物理** | `physics_120.json/.md` | 105个少儿趣味物理常识、原理扩展与检验题 |
| `06_chemistry/` | **化学** | `chemistry_120.json/.md` | 105个少儿趣味化学常识、实验安全、扩展与检验题 |
| `07_comprehensive/` | **综合** | `shanghai_sangong.json/.md`<br>`youshengxiao_prestigious.json/.md` | 上海三公（上外附中、上实、浦外）历年真题与同源题解析<br>名校幼升小经典面试真题（逻辑/空间/记忆/常识） |
| `assets/` | **视觉素材** | `svg/*.svg` | 原理示意图与题目配图（矢量 SVG 格式） |

## 关于素材格式的说明

由于 Adobe Flash（`.swf`）已于 2020 年底停止维护且现代浏览器（Chrome / Safari / Edge / 移动端）均已不再支持 Flash 插件，本知识库统一采用**跨平台、高清晰、可直接嵌入 HTML5/React/Canvas 游戏引擎的 SVG 矢量图**作为基础图形素材，后续可结合 CSS3 / Canvas / Lottie 实现比 Flash 更流畅的交互动画效果。

## 权威数据来源参考

- 汉字/词语/成语：国家语委《现代汉语常用字表》、中华新华字典开源语料库（`pwxcoo/chinese-xinhua`）
- 古诗词：教育部统编版小学语文必背古诗词目、吟诗开源课标注释库（`TTNAN/yinshi`）
- 英语词表与句库：Google 10000 高频词表、中小学基础词库、日常口语精编
- 地理常识：福建省测绘地理信息发展中心《国家版图知识问答》、义务教育地理核心课程
- 综合真题：上海三公（上外附中、上实、浦外）近年面谈/机考回忆真题及经典幼升小思维题库
