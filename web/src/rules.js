// Shared data for the simulation, UI and standalone tests. Units are seconds and world pixels.
(function (root) {
  'use strict';
  const cats = [
    ['orange', '橘子', '火花扑', '冲刺落地时炸开一圈火花', '#ff883e'],
    ['black', '煤球', '影子步', '可连续冲刺两次，穿过鼠群', '#a689ef'],
    ['white', '雪团', '冰爪印', '冲刺起点冻结附近的小鼠', '#59bdea'],
    ['calico', '三花', '幸运铃', '每趟回家额外修复 2 点猫窝', '#fd7c88'],
    ['blue', '蓝灰', '肉垫盾', '多 2 点体力，冲刺震退小鼠', '#6f9ad1'],
    ['siamese', '暹罗', '双星箭', '每次普攻多射一支追踪星箭', '#3abf9c']
  ].map(([id, name, skill, desc, color]) => ({ id, name, skill, desc, color }));

  const cards = [
    ['yarn', '毛线风车', '两团毛线绕身旋转，打退近身的老鼠', 'orbit', '#fb805a'],
    ['bell', '召唤铃', '接到小猫立刻刷新冲刺，震开鼠群', 'bell', '#efad35'],
    ['fort', '花园弩塔', '猫窝射程扩大，守家射速翻倍', 'house', '#54ac88'],
    ['cloak', '泡泡斗篷', '每 9 秒生成一个泡泡，挡住一次伤害', 'shield', '#539bda'],
    ['split', '跳跳糖', '普攻击中后弹向另外两只老鼠', 'stars', '#a384e6'],
    ['rocket', '流星尾巴', '冲刺留下火焰，持续灼烧 3 秒', 'bolt', '#ee6862'],
    ['repair', '热牛奶', '回满体力，修复 5 点猫窝并加 1 层护盾', 'heart', '#d36a90'],
    ['wind', '顺风围巾', '跑得更快，带小猫也不会减速', 'wing', '#35acb1'],
    ['claws', '磨爪板', '自动攻击更快，冲刺命中伤害翻倍', 'paw', '#ed8942']
  ].map(([id, name, desc, icon, color]) => ({ id, name, desc, icon, color }));
  const rules = {
    cats, cards, hx: 740, hy: 580, dt: 1 / 60, capacity: 3, goal: 6, baseHP: 12, dashCD: 2.6,
    level: {
      normal: { name: '晴日', speed: 1, rate: 1, hp: 1, king: 110 },
      hard: { name: '暴风', speed: 1.16, rate: 1.38, hp: 1.3, king: 156 }
    }
  };
  root.GardenRules = rules;
  if (typeof module !== 'undefined') module.exports = rules;
})(globalThis);
