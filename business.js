const forms = [
  {
    id: "ledger",
    title: "收支账本",
    keywords: ["账本", "记账", "收支"],
    fields: ["部门", "备注", "项目", "分类"],
    label: "金额 ±",
    unit: "¥",
    digits: 2,
    min: -1000000,
    seed: [
      [10000, "样例收入"],
      [-3050, "样例支出"],
    ],
    example: "做一个带部门和备注的收支账本",
  },
  {
    id: "stock",
    title: "库存变动",
    keywords: ["库存", "出入库"],
    fields: ["仓库", "货号", "备注"],
    label: "数量 ±",
    unit: "件",
    digits: 0,
    min: -1000000,
    seed: [],
    example: "出入库带仓库、货号和备注",
  },
  {
    id: "attendance",
    title: "活动签到",
    keywords: ["签到", "出勤"],
    fields: ["班级", "活动", "备注"],
    label: "人数",
    unit: "人",
    digits: 0,
    min: 1,
    seed: [],
    example: "签到统计带班级和活动",
  },
];
function formFor(q) {
  const matches = forms.filter((f) => f.keywords.some((k) => q.includes(k)));
  if (matches.length !== 1) throw Error("请选择一种需求，支持账本、库存或签到");
  return matches[0];
}
