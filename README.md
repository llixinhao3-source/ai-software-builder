![App Builder](cover.svg)

# 业务表单生成器 · App Builder

描述账本、库存或签到需求，预览并下载独立 HTML。

选择库存变动可记录整数增减，活动签到只接受正整数。汇总覆盖整张表，不按货号分组。切换示例会重置预览。

**[下载演示包](https://github.com/llixinhao3-source/ai-software-builder/archive/refs/heads/main.zip)**　·　[核心实现](core.js)　·　[测试用例](test.cjs)　·　[作品集](https://github.com/llixinhao3-source)

解压后用桌面 Chrome 打开 `index.html`。核心流程无需安装依赖或配置密钥。使用模拟或公开材料。

## 试着改需求

把“部门和备注”改成“项目和分类”。预览表单会跟着变化。下载的单文件可以离线使用，初始模拟余额 69.50，输入负数记录支出。

需求 → 受限字段列表 → 固定 HTML 模板 → 沙箱预览。网页默认使用关键词提取，账本按分累加，刷新清空新增记录。仅用于模拟记录，不处理真实财务数据。

## 复现与测试

```sh
git clone https://github.com/llixinhao3-source/ai-software-builder.git
cd ai-software-builder
node --test test.cjs
```

Node.js 22+ · Tests exercise the domain logic. Open `index.html` locally for the interactive demo. Browser APIs require separate device checks.

[业务配置](business.js) 提供场景参数，`core.js` 实现共享逻辑，`app.js` 负责页面交互。公开原型由 AI 辅助开发，功能范围以本仓库为准。

## 可选本地模型 · Ollama

本机已有 Ollama 和相应模型时运行 `MODEL=qwen2.5:3b node model.mjs "带部门的账本"`。输入仅发往本机默认端口。网页演示与命令行独立。模型输出需人工复核，自动测试不评估模型质量。

模型只返回字段列表，模板拒绝未知字段。输出 generated.html，不覆盖已有文件。
