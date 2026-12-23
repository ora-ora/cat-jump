# 猫咪旋风 · 雪球大乱斗

[开始游戏](https://cat.12121313.xyz/) · [GitHub Pages](https://ora-ora.github.io/cat-jump/)

贴着鼠群绕弧线，让飞镖扫过敌人，同时把面前的雪球越推越大。满蓄时松手，飞镖圈向外扩张再收回，雪球带着另一组飞镖飞出去，撞墙还能反弹。遇到雪王可以留一颗满球，等红色冲锋线出现时迎面发射，把它撞晕。

- 手机上拖动走位，松手沿移动方向发射。轻点目标也可以瞄准发射。
- 电脑上用 WASD 或方向键移动，空格发射，鼠标点击瞄准发射。Esc 暂停。
- 满蓄后的金色虚线预测空场中的反弹路线。正面撞击能推开成排的老鼠，偏心命中会让雪球偏转。把冰冻中的老鼠高速撞向围栏或其他老鼠，可以碎冰追加伤害。
- 默认自动升级，优先融合暴雪轮。暂停菜单可切换手选并记住偏好，点击顶部技能或按 1、2、3 选择。等待选择时战斗继续，经验照常累积。
- 橘子多一枚飞镖，雪团更快蓄满雪球，煤球移动更快且小球也能触发回旋。
- 飞镖阵和大雪球各升两次就能融合出暴雪轮，满球携带五枚飞镖。继续强化可以得到反转内圈或分裂雪球。
- 击败两轮雪王即可结算，也能保留技能、回满生命进入无尽挑战。技能在本局生效，最高分保存在当前浏览器。

首页「其他玩法」保留[猫咪无限进化](web/evolution.html)、[花园救援队](web/rescue.html)、[黎明守卫和追铃赛](web/guard.html)。

## 开发与测试

在项目根目录运行 `python3 -m http.server 8080 --directory web`，访问 [本地游戏](http://127.0.0.1:8080/)。战斗逻辑在 `web/src/rink.js`，绘制在 `web/src/snow.js`，输入和主循环在 `web/orbit.js`。

```sh
node --test tests/*.test.js
node tools/orbit-sim.js
python3 tools/offline.py --orbit cat-jump-orbit.html
```

离线单文件只打包雪球模式，首页可直接开启无尽挑战。

---

# 猫猫守卫战 · 花园救援队

带队长出门接小猫。每趟可以接一只就走，也可以冒险带回三只。小猫到家后会轮流开火，帮你挡住偷家的棕鼠。接回六只，迎击鼠王。

![选队长、带队回家、迎击鼠王](docs/rescue.png)

## 试玩

用浏览器打开 `web/rescue.html`。也可以在项目根目录运行下面的命令，访问 [本地游戏](http://127.0.0.1:8080/rescue.html)。

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory web
```

- 点击地面、小地图、爱心小猫或屏幕边缘的指示标记，也能按住画面拖动。电脑支持 WASD 和方向键。
- 队长会自动攻击。按右下角冲刺、空格或 Shift 可以穿过鼠群。按 Esc 或 P 暂停。
- 每累计救回两只，选择一份礼物，支持点击或按数字 1、2、3。三只同行风险更高，每趟最多获得两层猫窝护盾。
- 红线出现时冲向鼠王。冲刺碰到正在瞄准或冲锋的鼠王即可打断。一次带回三只、反击至少两次并获胜，即可拿到三星。
- 晴日和暴风使用独立的本机纪录。救援模式不会连接排行榜。浏览器拒绝存储时仅保留本次打开的纪录。

## 目录与入口

| 文件 | 职责 |
| --- | --- |
| web/rescue.html、web/game.js | 救援入口、触屏与键盘输入、声音、状态存储、固定步长主循环 |
| web/src/rules.js | 队长、礼物、难度和基础数值 |
| web/src/world.js | 可重放的战斗模拟、救援、掉队、升级、首领和结算 |
| web/src/paint.js、web/src/garden.js | 通用绘画、地图、相机、角色动画与指引 |
| web/src/view.js | 首页、战斗界面、暂停、礼物和结算 |
| web/guard.html、web/guard.js、web/relay.js | 保留的黎明守卫和 60 秒追铃赛 |
| web/img、web/audio.js | 两个入口共用的项目美术和 WebAudio |
| docs/cat-jump-design.md | 原版分析、玩法取舍、自动模拟的结果与限制 |

## 打包与测试

没有前端构建依赖。离线包由 Python 3 标准库生成。运行测试需要带 node:test 的 Node.js，开发时使用 Node.js 24。

```sh
python3 tools/offline.py
python3 tools/offline.py --guard
node --test tests/*.test.js
node tools/simulate.js 10
```

第一条命令生成单文件 `cat-jump-rescue.html`，第二条生成 `cat-jump-guard.html`。两个离线文件相互独立，均含美术资源，禁用联网。源码版从首页可切换入口。

## 和旧版共存

[旧版说明](README-guard.md) 保留了原始游戏的背景资料，其中的线上地址、界面截图和旧项目路径属于原版本。旧版入口现为 `web/guard.html`。追铃赛和花园救援独立计分，保留黎明守卫原有服务端协议，不需要数据库迁移。原有 GitHub Actions 在 main 的 web 文件变更时部署整个 web 目录，合并前请确认是否要切换线上首页。
