/* ============================================================
   ex2.js — 例2：不均匀木板双绳悬挂（∠AOB=90°，AO 与水平成 15°）
   左侧：状态1（无 m，倾斜 15°）—— 三力共点定出重心 D，CD=√3L/6
   右侧：状态2（距 A 端 L/4 加 m，木板水平）—— 力矩平衡求 M
   探究：拖动 m、M、重物位置 p，实时比较两侧力矩
   ============================================================ */

(function () {
  'use strict';

  function build(api) {
    var L = 3;

    /* ---------- 状态1：倾斜悬挂（几何定 CD） ---------- */
    GGB.run(api, [
      'd1 = ' + (L / Math.sqrt(2)).toFixed(4),            // 绳长 OA=OB
      'O1 = (-2.6, 2.2)',                                 // 悬点
      'A1 = O1 + d1 (-cos(15°), -sin(15°))',
      'B1 = O1 + d1 (cos(75°), -sin(75°))',
      'C1 = (A1 + B1) / 2',                               // AB 中点（O1 到杆垂足）
      'D1 = Intersect(Line(A1, B1), Line(O1, O1 + (0, -1)))',   // 重心（O1 正下方）
      'plank1 = Segment(A1, B1)',
      'str1a = Segment(O1, A1)',
      'str1b = Segment(O1, B1)',
      'oc1 = Segment(O1, C1)',                            // OC = L/2
      'cd1 = Segment(C1, D1)',                            // CD = √3L/6
    ]);

    /* 状态1 的三力（汇交于 O1） */
    GGB.run(api, [
      'F1 = Vector(A1, A1 + 0.55 (O1 - A1))',
      'F2 = Vector(B1, B1 + 0.55 (O1 - B1))',
      'G1 = Vector(D1, D1 + (0, -1.35))',
    ]);

    /* ---------- 状态2：水平 + 加 m，力矩平衡 ---------- */
    GGB.run(api, [
      'p = 0.75',                     // 重物距 A 端（L/4 = 0.75）
      'mm = 1',                       // 重物质量 m
      'MM = 0.866',                   // 木板质量 M（√3/2 ≈ 0.866）
      'O2 = (2.1, 2.3)',              // 悬点固定，绳长 OA=OB 不变
      'cd = 0.866',                   // CD = √3L/6 ≈ 0.866
      // 对 C 的合力矩（正 = 右侧力矩大，右端应下沉）。平衡时 p=0.75、M=√3/2·m，tau=0
      'tau = MM cd + mm (p - 1.5)',
      // 几何里 +α 会抬高右端，故取负号：tau>0（右重）→ alpha<0 → 右端下沉
      'alpha = -atan(0.13 tau)',
      'u = (cos(alpha), sin(alpha))',
      'nu = Rotate(u, 90°)',          // 板的法向（向上）
      // 绳长不变：OA=OB=L/√2，O 到板中点的距离恒为 L/2=1.5
      // 中点 M 沿以 O 为圆心、1.5 为半径的圆弧移动 —— 整体倾斜，绳不伸长
      'M = Translate(O2, -1.5 nu)',   // 板中点（垂足 C）
      'A2 = Translate(M, -1.5 u)',
      'B2 = Translate(M, 1.5 u)',
      'D2 = Translate(M, cd u)',      // 重心随板一起转
      'S = Translate(M, (p - 1.5) u)', // 重物位置随板一起转
      'plank2 = Segment(A2, B2)',
      'str2a = Segment(O2, A2)',
      'str2b = Segment(O2, B2)',
      'rlen = Distance(O2, A2)',      // 绳长（应恒为 L/√2 ≈ 2.12）
      // 重物 m 的物块（斜线阴影方块），随木板一起倾斜
      'mP1 = Translate(S, -0.21 u)',            // 底边左（贴板面）
      'mP2 = Translate(S, 0.21 u)',             // 底边右
      'mP3 = Translate(mP2, 0.42 nu)',
      'mP4 = Translate(mP1, 0.42 nu)',
      'mb1 = Segment(mP1, mP2)',
      'mb2 = Segment(mP2, mP3)',
      'mb3 = Segment(mP3, mP4)',
      'mb4 = Segment(mP4, mP1)',
      // 斜线阴影（平行线，随物块一起转）
      'mh1 = Segment(Translate(mP1, 0.06 u), Translate(mP1, 0.42 u + 0.36 nu))',
      'mh2 = Segment(Translate(mP1, 0.16 u), Translate(mP1, 0.42 u + 0.26 nu))',
      'mh3 = Segment(Translate(mP1, 0.26 u), Translate(mP1, 0.42 u + 0.16 nu))',
      'mh4 = Segment(Translate(mP1, 0.36 u), Translate(mP1, 0.42 u + 0.06 nu))',
      'mC = Translate(S, 0.21 nu)',             // 物块中心
      'mgv = Vector(mC, Translate(mC, (0, -0.55 mm)))',   // 重力恒竖直向下
      'Mgv = Vector(D2, Translate(D2, (0, -0.55 MM)))',
      'Fp = (mm S + MM D2) / (mm + MM)',        // 平行力合力作用点
      'Fc = Vector(Fp, Translate(Fp, (0, -0.55 (mm + MM))))',
      // 水平参考线（固定在静平衡高度）：一眼看出是否倾斜
      'horiz = Segment((0.35, 0.8), (3.85, 0.8))',
      'arcT = CircularArc(M, Translate(M, (1.15, 0)), Translate(M, 1.15 u))',
      'tiltTxt = Text(If(tau > 0, "右倾 ", "左倾 ") + round(abs(alpha / 1°), 1) + "°", Translate(M, (0.12, -0.52)))',
    ]);

    /* 力矩可视化：按书上的水平力臂画成条形（画在右侧状态2下方） */
    GGB.run(api, [
      'mArm = abs(1.5 - p)',                                // mg 的力臂 |L/2 - p|
      'MArm = cd',                                          // Mg 的力臂 CD
      'mMg = MM MArm',                                      // Mg·CD
      'mmg = mm mArm',                                      // mg·力臂
      'barM = Segment((1.1, -0.95), (1.1 + 1.2 mMg, -0.95))', // 木板重力矩条
      'barm = Segment((1.1, -1.45), (1.1 + 1.2 mmg, -1.45))', // 重物力矩条
      'tbarM = Text("M·CD", (1.1, -0.75))',
      'tbarm = Text("m·力臂", (1.1, -1.25))',
    ]);

    /* ---------- 标注 ---------- */
    GGB.run(api, [
      'tO1 = Text("O", O1 + (0.1, 0.12))',
      'tA1 = Text("A", A1 + (-0.28, 0.1))',
      'tB1 = Text("B", B1 + (0.12, -0.05))',
      'tC1 = Text("C", C1 + (-0.05, -0.3))',
      'tD1 = Text("D", D1 + (0.1, -0.28))',
      'tO2 = Text("O", O2 + (0.1, 0.12))',
      'tS = Text("m", Translate(mP4, 0.12 nu))',
      'tD2 = Text("Mg", D2 + (0.1, -0.55 MM - 0.15))',
      'tC2 = Text("C", Translate(M, (-0.28, 0.1)))',
      'info = Text("状态1：∠COD = 30°，CD = √3L/6　　状态2 平衡条件：M·CD = m·|L/2 − p|", (-4.9, -2.6))',
      'bal = Text("M·CD = " + round(mMg, 2) + "　m·力臂 = " + round(mmg, 2) + "　" + If(abs(tau) < 0.02, "✓ 平衡", If(tau > 0, "✗ 右端下沉", "✗ 左端下沉")), (1.1, -2.1))',
    ]);

    /* ---------- 样式 ---------- */
    ['plank1', 'plank2'].forEach(function (n) { GGB.color(api, n, 2); GGB.thick(api, n, 7); });
    ['str1a', 'str1b', 'str2a', 'str2b'].forEach(function (n) { GGB.color(api, n, 2); GGB.thick(api, n, 2); });
    ['F1', 'F2'].forEach(function (n) { GGB.color(api, n, 4); GGB.thick(api, n, 4); });
    ['G1', 'Mgv'].forEach(function (n) { GGB.color(api, n, 10); GGB.thick(api, n, 4); });
    GGB.color(api, 'mgv', 10); GGB.thick(api, 'mgv', 4);
    GGB.color(api, 'Fc', 13); GGB.thick(api, 'Fc', 4);
    ['oc1', 'cd1'].forEach(function (n) { GGB.color(api, n, 13); GGB.thick(api, n, 2); });
    GGB.color(api, 'barM', 10); GGB.color(api, 'barm', 13); GGB.thick(api, 'barM', 6); GGB.thick(api, 'barm', 6);
    GGB.color(api, 'horiz', 8); GGB.thick(api, 'horiz', 2);
    try { api.setLineStyle('horiz', 2); } catch (e) { }   // 虚线水平参考
    GGB.color(api, 'arcT', 4); GGB.thick(api, 'arcT', 3);
    GGB.color(api, 'tiltTxt', 4);
    try { api.setFontSize('tiltTxt', 13); } catch (e) { }
    // 重物方块：深色描边 + 斜线
    ['mb1', 'mb2', 'mb3', 'mb4'].forEach(function (n) {
      GGB.color(api, n, 2); GGB.thick(api, n, 3);
    });
    ['mh1', 'mh2', 'mh3', 'mh4'].forEach(function (n) {
      GGB.color(api, n, 2); GGB.thick(api, n, 2);
    });
    ['A1', 'B1', 'O1', 'C1', 'D1', 'A2', 'B2', 'O2', 'M', 'D2', 'S', 'Fp', 'mP1', 'mP2', 'mP3', 'mP4', 'mC'].forEach(function (n) {
      try { api.setLabelVisible(n, false); } catch (e) { }
    });

    /* 滑块 */
    try {
      api.setSliderMin('p', 0.1); api.setSliderMax('p', 2.9); api.setSliderStep('p', 0.05);
      api.setSliderMin('mm', 0.2); api.setSliderMax('mm', 3); api.setSliderStep('mm', 0.05);
      api.setSliderMin('MM', 0.2); api.setSliderMax('MM', 3); api.setSliderStep('MM', 0.05);
    } catch (e) { }

    /* 初始隐藏计算量与 GeoGebra 自带滑块（改用 HTML 控制条） */
    GGB.hide(api, ['d1', 'mArm', 'MArm', 'mMg', 'mmg', 'tau', 'alpha', 'u', 'nu', 'cd', 'Fp', 'rlen',
      'mP1', 'mP2', 'mP3', 'mP4', 'mC', 'M',
      'A1', 'B1', 'C1', 'D1', 'O1',
      'A2', 'B2', 'D2', 'O2', 'S', 'p', 'mm', 'MM']);

    /* ---------- 画布要点标注（讲解时按时间出现） ---------- */
    GGB.run(api, [
      'mk1 = Text("三力共点：F₁、F₂、Mg", (-5.05, 2.5))',
      'mk2 = Text("OC = L/2，CD = √3L/6", (-5.05, -0.35))',
      'mk3 = Text("平行力合成 F 过 O", (1.35, 2.5))',
      'mk4 = Text("M·CD = m·(L/4)", (-5.05, -3.5))',
    ]);
    ['mk1', 'mk2', 'mk3', 'mk4'].forEach(function (n) {
      GGB.color(api, n, 13);
      try { api.setVisible(n, false); } catch (e) { }
      try { api.setLabelVisible(n, false); } catch (e) { }
      try { api.setFontSize(n, 14); } catch (e) { }
    });

    GGB.view(api, -5.2, 5.4, -3.9, 2.9);
    try {
      api.setCoords('p', -5.05, -0.85);
      api.setCoords('mm', -5.05, -1.45);
      api.setCoords('MM', -5.05, -2.05);
    } catch (e) { }

    /* 实时状态条：失衡时木板倾斜方向/倾角（也便于朗读） */
    var cardEl = document.getElementById('ggb-card-2');
    if (cardEl && !cardEl.querySelector('.tilt-status')) {
      var st = document.createElement('div');
      st.className = 'tilt-status';
      st.setAttribute('aria-live', 'polite');
      cardEl.appendChild(st);
      var syncTilt = function () {
        try {
          var tau = api.getValue('tau');
          var ang = api.getValue('alpha'); // 角（内部弧度）
          var deg = ang * 180 / Math.PI;
          if (!isFinite(deg)) deg = 0;
          var yA = api.getYcoord('A2');
          var yB = api.getYcoord('B2');
          var dir = Math.abs(tau) < 0.02 ? '平衡，木板水平' : (tau > 0 ? '右端下沉' : '左端下沉');
          var rl = api.getValue('rlen');
          st.textContent = '状态：' + dir + '　合力矩 τ = ' + tau.toFixed(2) +
            '　倾角 ≈ ' + Math.abs(deg).toFixed(1) + '°' +
            '　绳长 ≈ ' + rl.toFixed(2) + '（不变）' +
            '　A端 y=' + yA.toFixed(2) + '　B端 y=' + yB.toFixed(2);
        } catch (e) {
          st.textContent = '状态：准备中…';
        }
        setTimeout(syncTilt, 150);
      };
      syncTilt();
    }
  }

  var STEPS = [
    {
      label: '状态1：三力共点',
      show: ['plank1', 'str1a', 'str1b', 'F1', 'F2', 'G1', 'tO1', 'tA1', 'tB1', 'tD1'],
      caption: '无 m 时木板受 F₁、F₂、Mg 三力，必汇交于悬点 O——重力作用线通过 O，重心 D 在 O 正下方的杆上。',
      narration: '不放重物时，木板受两根绳的拉力和自身重力，三个力必汇交于悬点O。所以重力的作用线通过O，重心D就在O正下方的板上。',
      audio: '../assets/audio/ex2-1.mp3',
      key: '三力汇交于悬点 O',
      marks: [{ name: 'mk1', delay: 700 }],
    },
    {
      label: '几何关系求 CD',
      show: ['plank1', 'str1a', 'str1b', 'oc1', 'cd1', 'tO1', 'tA1', 'tB1', 'tC1', 'tD1', 'G1'],
      caption: '△OAC 为等腰直角三角形 → OC = L/2；∠COD = 30° → CD = OC·tan30° = √3L/6。',
      narration: '过O作木板的垂线，垂足C是AB的中点。三角形OAC是等腰直角三角形，所以OC等于二分之L。角COD等于30度，于是CD等于六分之根号三L。',
      audio: '../assets/audio/ex2-2.mp3',
      key: '几何定出 CD = √3L/6',
      marks: [{ name: 'mk2', delay: 700 }],
    },
    {
      label: '状态2：平行力合成',
      show: ['plank2', 'str2a', 'str2b', 'mb1', 'mb2', 'mb3', 'mb4', 'mh1', 'mh2', 'mh3', 'mh4', 'mgv', 'Mgv', 'Fc', 'horiz', 'arcT', 'tiltTxt', 'tO2', 'tS', 'tD2', 'tC2'],
      caption: '放 m 后木板水平：mg 与 Mg 是同向平行力，合力 F = (m+M)g 的作用线必过 O，作用点在 C 处。虚线为水平参考，便于观察是否倾斜。',
      narration: '放上质量m的物体后，木板恰好水平。mg和Mg是同向平行力，它们的合力F，作用线必定过O点，作用点就在C处。',
      audio: '../assets/audio/ex2-3.mp3',
      key: '合成 F 的作用点在 C',
      marks: [{ name: 'mk3', delay: 700 }],
    },
    {
      label: '力矩平衡求 M',
      show: ['plank2', 'str2a', 'str2b', 'mb1', 'mb2', 'mb3', 'mb4', 'mh1', 'mh2', 'mh3', 'mh4', 'mgv', 'Mgv', 'barM', 'barm', 'tbarM', 'tbarm', 'bal', 'info', 'horiz', 'arcT', 'tiltTxt', 'tO2', 'tS', 'tD2'],
      caption: '以 O 为转轴：F₁、F₂ 力矩为零，Mg·CD = mg·(L/4)。两根力矩条等长时木板水平；力矩不等时木板会向力矩大的一侧倾斜。',
      narration: '以O为转轴列力矩方程。两根绳的拉力通过O点，力矩为零。所以Mg乘CD等于mg乘四分之L。代入CD，解得M等于二分之根号三m。如果力矩不相等，木板就会倾斜。',
      audio: '../assets/audio/ex2-4.mp3',
      key: '力矩平衡 => M = √3/2·m',
      marks: [{ name: 'mk4', delay: 700 }],
        anim: { slider: 'MM', from: 0.5, to: 0.866, duration: 2400 },
    }
  ];

  new InteractiveCard({
    container: 'ggb-card-2',
    appId: 'ggbAppletEx2',
    width: 820,
    height: 520,
    commands: build,
    steps: STEPS,
    narration: {
      title: '例2 · 不均匀木板的双绳悬挂',
      epilogue: {
        text: '最后拖动重物的位置看看：力矩平衡一被打破，木板就会立刻倾斜——力矩大的一侧下沉。虚线是水平参考，倾角随失衡量变大。无论重物在哪里，平衡条件都是同一个——M·CD 等于 m·力臂。',
        audio: '../assets/audio/ex2-6.mp3',
        slider: 'p', from: 0.15, to: 2.85, duration: 4200
      }
    },
    controls: [
      { name: 'p', label: 'p（重物距 A）', min: 0.1, max: 2.9, step: 0.05, value: 0.75, fmt: function (v) { return v.toFixed(2); } },
      { name: 'mm', label: 'm', min: 0.2, max: 3, step: 0.05, value: 1, fmt: function (v) { return v.toFixed(2); } },
      { name: 'MM', label: 'M', min: 0.2, max: 3, step: 0.05, value: 0.866, fmt: function (v) { return v.toFixed(2); } }
    ],
    allObjects: ['plank1', 'str1a', 'str1b', 'F1', 'F2', 'G1', 'oc1', 'cd1',
      'plank2', 'str2a', 'str2b', 'mb1', 'mb2', 'mb3', 'mb4', 'mh1', 'mh2', 'mh3', 'mh4', 'mgv', 'Mgv', 'Fc', 'barM', 'barm', 'tbarM', 'tbarm',
      'horiz', 'arcT', 'tiltTxt',
      'tO1', 'tA1', 'tB1', 'tC1', 'tD1', 'tO2', 'tS', 'tD2', 'tC2', 'info', 'bal'],
    exploreCaption: '拖动 m、M、p 滑块：力矩不等时木板会向力矩大的一侧倾斜（虚线为水平参考）。两根力矩条等长时恰好水平。p = L/4、M = √3/2·m 为书中原解。',
    onExplore: function (api) {
      GGB.show(api, ['plank1', 'str1a', 'str1b', 'F1', 'F2', 'G1', 'oc1', 'cd1',
        'plank2', 'str2a', 'str2b', 'mb1', 'mb2', 'mb3', 'mb4', 'mh1', 'mh2', 'mh3', 'mh4', 'mgv', 'Mgv', 'Fc', 'barM', 'barm', 'tbarM', 'tbarm',
        'horiz', 'arcT', 'tiltTxt',
        'tO1', 'tA1', 'tB1', 'tC1', 'tD1', 'tO2', 'tS', 'tD2', 'tC2', 'info', 'bal']);
      // 回到书中的平衡参数，便于观察「只挪 m」时的倾斜
      try { api.setValue('mm', 1); api.setValue('MM', 0.866); } catch (e) { }
    }
  });
})();
