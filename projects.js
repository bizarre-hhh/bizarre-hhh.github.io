/* ==========================================================================
   projects.js —— 作品展「唯一需要修改的数据文件」
   --------------------------------------------------------------------------
   这个文件同时控制：① 课程信息（页面顶部/页脚）  ② 作品列表（每组一行）
   为什么用 .js 而不是 .json？
     因为双击 index.html（file:// 方式）时，浏览器不允许 fetch 读取 JSON；
     用 <script> 直接加载 .js 文件，本地预览和服务器部署都能正常工作。

   ★ 新增一组作品只需 2 步：
     1) 把学生的网页文件夹放进 projects/ 目录，例如 projects/g03-xxxx/（里面要有 index.html）
     2) 在下面的 window.PROJECTS 数组里，复制一条记录，改成这一组的信息
   ★ 删除/隐藏一组：删掉那条记录，或在记录里加一行  hidden: true,
   ★ 顺序：数组里写在前面的显示在上面。

   ⚠ 编辑注意（最常见的错误）：
     - 每条记录用 { } 括起来，记录之间用英文逗号 , 分隔
     - 所有引号用英文半角 "  ，不要用中文引号 “ ”
     - 文字里如果要出现英文双引号，请写成 \"  ；或直接改用中文「」
     - 改完保存后，用浏览器打开（并强制刷新 Ctrl+F5）检查；
       如果列表整个消失，说明语法有误，按上面几条检查逗号和引号
   ========================================================================== */


/* ---------- 一、课程信息（一般只需改一次） ---------- */
window.SHOWCASE_CONFIG = {
  school:      "湖南大学",                              // 学校名称
  courseName:  "AI 智能体赋能的创新创业实践",            // 课程名称
  instructor:  "刘鑫琦",                                // 任课教师（不想显示就写 ""）
  term:        "",                                      // 学期，例如 "2026 秋季学期"；留空则不显示
  openInNewTab: false                                   // 点击作品是否在新标签页打开：false=当前页（推荐），true=新标签页
};


/* ---------- 二、作品列表（每组一条记录） ---------- */
window.PROJECTS = [

  // 当前顺序：按整体完成度、设计体验与可体验性综合排序（2026-12-30）。
  // 想调整名次，直接移动下面的记录即可；越靠前显示越靠上。

  {
    id:        "renwu-zaixianzhe",
    title:     "人物再现者",
    intro:     "与六位历史人物对话，逐句查阅原文、出处和释义。平台提供章节语音、情景对话、李白图文导览，以及生成讲稿的人物工作台。",
    cover:     "projects/renwu-zaixianzhe/cover.jpg",
    url:       "projects/renwu-zaixianzhe/index.html",
    tags:      ["历史人物", "对话", "导览"],
    members:   ["肖粤霞", "杨娟", "旦增米多", "张炎", "邹抒航", "罗毅"]
  },

  {
    id:        "jiuyi-yidu",
    title:     "就医易读（一纸明白）",
    intro:     "面向老年人的检验单无障碍解读小程序。以大字号、通俗解释与语音朗读讲清化验指标，每句回指原文位置并标注出处，支持趋势查看与复诊一页纸，只为读懂不做诊断。",
    cover:     "projects/jiuyi-yidu/cover.jpg",
    url:       "projects/jiuyi-yidu/index.html",
    tags:      ["适老化", "检验单解读", "语音朗读"],
    members:   ["李怡萱", "詹晓锋", "谢静甜", "陆博文"]
  },

  {
    id:        "moni-tanpanguan",
    title:     "模拟谈判官",
    intro:     "面向商务谈判课程的 AI 对练系统：学生持私有任务卡与 AI 对手多轮谈判、用条款换价格，结束后获得可点回原话的复盘报告，教师端同步汇总全班薄弱维度。",
    cover:     "projects/moni-tanpanguan/cover.jpg",
    url:       "projects/moni-tanpanguan/index.html",
    tags:      ["商务谈判", "AI 对练", "复盘报告"],
    members:   ["金俊翔", "葛殷豪", "贾纳", "黄影菲"]
  },

  {
    id:        "xinqing-ditu",
    title:     "心晴地图",
    intro:     "面向大学生的情绪陪伴与校园资源网页原型。在可操作的三维情绪地图中沿路散步、与沿途发现物互动，在陪伴小屋与苔苔、小灯对话，并可查看校园心理咨询等资源指引。",
    cover:     "projects/xinqing-ditu/cover.jpg",
    url:       "projects/xinqing-ditu/index.html",
    tags:      ["情绪陪伴", "互动地图", "校园资源"],
    members:   []
  },

  {
    id:        "xianxing-zhice",
    title:     "闲行智策",
    intro:     "面向周末与小长假的 AI 短途旅行规划工具：说出目的地、天数和预算，生成逐日行程、当地费用估算与可带出门的旅行手册，还支持多人同行试算。",
    cover:     "projects/xianxing-zhice/cover.jpg",
    url:       "projects/xianxing-zhice/index.html",
    tags:      ["旅行规划", "费用估算", "行程手册"],
    members:   ["范添胤", "马佳杰", "郭博参", "夏镇宽", "张兆伟", "付宇凡"]
  },

  {
    id:        "kewu-zhiban",
    title:     "课务智办",
    intro:     "面向大学生的课务智能助理，结合真实课表安排任务、检索历史资料、协商小组分工，调课后主动提示冲突，重要变更由用户确认。",
    cover:     "projects/kewu-zhiban/cover.jpg",
    url:       "projects/kewu-zhiban/index.html",
    tags:      ["课务助理", "小组协作", "智能体"],
    members:   ["张振恒", "吕敏建", "周映桐", "曾浩"]
  },

  {
    id:        "yitu-cheng-shuoming",
    title:     "一图成说明",
    intro:     "AI 家电说明助手：拍一张照片识别家电与部件，生成可点读的图文说明书，并配合可旋转、缩放、拆分的三维示意模型，看清每个按钮的位置与用法。",
    cover:     "projects/yitu-cheng-shuoming/cover.jpg",
    url:       "projects/yitu-cheng-shuoming/index.html",
    tags:      ["家电识别", "图文说明书", "三维交互"],
    members:   []
  },

  {
    id:        "koudai-cezhanren",
    title:     "数字策展平台",
    intro:     "上传图片、文档与三维模型，自动识别并整理成展品；选定六座主题展厅之一完成布展，在浏览器里漫步参观自己收藏的展览。",
    cover:     "projects/koudai-cezhanren/cover.jpg",
    url:       "projects/koudai-cezhanren/index.html",
    tags:      ["数字策展", "主题展厅", "3D 漫游"],
    members:   []
  },

  {
    id:        "shuzi-yichu",
    title:     "衣橱",
    intro:     "智慧衣橱与 AI 穿搭助手：衣物数字化管理，按场景与天气给出 AI 搭配和穿搭评分，支持日历记录与风格统计，回答“今天穿什么”。",
    cover:     "projects/shuzi-yichu/cover.jpg",
    url:       "projects/shuzi-yichu/index.html",
    tags:      ["智慧衣橱", "AI 搭配", "穿搭评分"],
    members:   []
  },

  {
    id:        "tiaokuan-fangdajing",
    title:     "条款放大镜",
    intro:     "劳动合同等合同的条款审读工具：点击风险提示定位原句、查看法条依据，支持拟定与签署双视角审读、对照修改，并配有精讲案例与练习题。",
    cover:     "projects/tiaokuan-fangdajing/cover.jpg",
    url:       "projects/tiaokuan-fangdajing/index.html",
    tags:      ["合同审读", "风险定位", "条款修改"],
    members:   ["焦扬", "王野", "韦宇明", "莫田伟", "郑国晨", "蔡伟豪"]
  }

  // ===== 新增一组：把下面这段复制到上一条记录之后（上一条的 } 后补英文逗号），去掉每行开头的 //，改成这一组的内容。
  //
  // ,{
  //   id:      "g03-pinyin",                              // 英文/拼音编号，不重复
  //   title:   "你们的作品标题",
  //   intro:   "一两句话说明这个作品解决什么问题、怎么做的。",
  //   cover:   "projects/g03-pinyin/cover.jpg",           // 封面图片或视频
  //   url:     "projects/g03-pinyin/index.html",          // 作品入口
  //   tags:    ["标签一", "标签二"],
  //   members: ["张三", "李四"]
  // }

];
