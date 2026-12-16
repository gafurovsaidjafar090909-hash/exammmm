import 'dart:math';

import 'package:flutter/material.dart';

import '../state.dart';
import '../theme.dart';

class Atom {
  const Atom(this.el, this.x, this.y, this.z);
  final String el;
  final double x, y, z;
}

/// Координатаҳо бо ангстрем; банд: (атом, атом, дараҷа).
class Molecule {
  const Molecule(this.key, this.formula, this.tj, this.ru, this.noteTj, this.noteRu, this.atoms, this.bonds);
  final String key, formula, tj, ru, noteTj, noteRu;
  final List<Atom> atoms;
  final List<(int, int, double)> bonds;
}

const _k = 0.6293; // 1,09 / √3 — тетраэдр
final molecules = <Molecule>[
  const Molecule('ch4', 'CH₄', 'Метан', 'Метан', 'Тетраэдр, кунҷи H–C–H 109,5°. Гибридизатсияи sp³.', 'Тетраэдр, угол H–C–H 109,5°. Гибридизация sp³.',
      [Atom('C', 0, 0, 0), Atom('H', _k, _k, _k), Atom('H', _k, -_k, -_k), Atom('H', -_k, _k, -_k), Atom('H', -_k, -_k, _k)],
      [(0, 1, 1), (0, 2, 1), (0, 3, 1), (0, 4, 1)]),
  const Molecule('h2o', 'H₂O', 'Об', 'Вода', 'Молекула кунҷдор аст (104,5°) ва қутбӣ. Банди O–H 0,96 Å.', 'Молекула угловая (104,5°) и полярная. Связь O–H 0,96 Å.',
      [Atom('O', 0, 0, 0), Atom('H', -0.7575, -0.5865, 0), Atom('H', 0.7575, -0.5865, 0)], [(0, 1, 1), (0, 2, 1)]),
  const Molecule('nh3', 'NH₃', 'Аммиак', 'Аммиак', 'Пирамида, кунҷи H–N–H тақрибан 107°.', 'Пирамида, угол H–N–H около 107°.',
      [Atom('N', 0, 0.2, 0), Atom('H', 0.9376, -0.1755, 0), Atom('H', -0.4688, -0.1755, 0.812), Atom('H', -0.4688, -0.1755, -0.812)],
      [(0, 1, 1), (0, 2, 1), (0, 3, 1)]),
  const Molecule('co2', 'CO₂', 'Гази карбон', 'Углекислый газ', 'Молекулаи хаттӣ (180°), ду банди дугона.', 'Линейная молекула (180°), две двойные связи.',
      [Atom('C', 0, 0, 0), Atom('O', -1.16, 0, 0), Atom('O', 1.16, 0, 0)], [(0, 1, 2), (0, 2, 2)]),
  const Molecule('o2', 'O₂', 'Оксиген', 'Кислород', 'Банди дугона, дарозӣ 1,21 Å. Молекула хаттӣ аст.', 'Двойная связь, длина 1,21 Å. Молекула линейная.',
      [Atom('O', -0.604, 0, 0), Atom('O', 0.604, 0, 0)], [(0, 1, 2)]),
  const Molecule('o3', 'O₃', 'Озон', 'Озон', 'Молекула кунҷдор аст (116,8°). Ҳарду банд якхелаанд (1,28 Å).', 'Молекула угловая (116,8°). Обе связи одинаковы (1,28 Å).',
      [Atom('O', 0, 0.35, 0), Atom('O', -1.0885, -0.32, 0), Atom('O', 1.0885, -0.32, 0)], [(0, 1, 1.5), (0, 2, 1.5)]),
  const Molecule('c2h4', 'C₂H₄', 'Этилен', 'Этилен', 'Молекулаи ҳамвор, банди дугонаи C=C. Гибридизатсияи sp².', 'Плоская молекула, двойная связь C=C. Гибридизация sp².',
      [Atom('C', -0.67, 0, 0), Atom('C', 0.67, 0, 0), Atom('H', -1.238, 0.927, 0), Atom('H', -1.238, -0.927, 0), Atom('H', 1.238, 0.927, 0), Atom('H', 1.238, -0.927, 0)],
      [(0, 1, 2), (0, 2, 1), (0, 3, 1), (1, 4, 1), (1, 5, 1)]),
  Molecule('c6h6', 'C₆H₆', 'Бензол', 'Бензол', 'Шашкунҷаи ҳамвор, ҳамаи бандҳои C–C якхела (1,39 Å).', 'Плоский шестиугольник, все связи C–C одинаковы (1,39 Å).', [
    for (var i = 0; i < 6; i++) Atom('C', 1.39 * cos(i * pi / 3), 1.39 * sin(i * pi / 3), 0),
    for (var i = 0; i < 6; i++) Atom('H', 2.48 * cos(i * pi / 3), 2.48 * sin(i * pi / 3), 0),
  ], [
    for (var i = 0; i < 6; i++) (i, (i + 1) % 6, 1.5),
    for (var i = 0; i < 6; i++) (i, i + 6, 1.0),
  ]),
];

const _colors = {'H': Color(0xFFE8ECF5), 'C': Color(0xFF475069), 'O': Color(0xFFE0533D), 'N': Color(0xFF3F6FE0)};
const _radii = {'H': .30, 'C': .44, 'O': .42, 'N': .43};

/// Молекула дар 3D: бо ангушт чарх занонда мешавад, худаш ҳам оҳиста мегардад.
class MoleculeView extends StatefulWidget {
  const MoleculeView(this.m, {super.key});
  final Molecule m;
  @override
  State<MoleculeView> createState() => _MoleculeViewState();
}

class _MoleculeViewState extends State<MoleculeView> with SingleTickerProviderStateMixin {
  late final ac = AnimationController(vsync: this, duration: const Duration(seconds: 1));
  double ry = .6, rx = .35;
  bool held = false;

  @override
  void initState() {
    super.initState();
    ac.addListener(() {
      if (!held) setState(() => ry += .008);
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // «Кам кардани ҳаракат» дар танзимоти телефон — гардиши худкор нест
    MediaQuery.disableAnimationsOf(context) ? ac.stop() : ac.repeat();
  }

  @override
  void dispose() {
    ac.dispose();
    super.dispose();
  }

  void _drag(Offset d) => setState(() {
        ry += d.dx * .012;
        rx = (rx + d.dy * .012).clamp(-1.5, 1.5);
      });

  @override
  Widget build(BuildContext context) => Semantics(
        image: true,
        label: '${context.tr(widget.m.tj, widget.m.ru)}, 3D',
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          // Ҳаракати амудӣ барои варақзании саҳифа мемонад
          onHorizontalDragStart: (_) => held = true,
          onHorizontalDragUpdate: (d) => _drag(d.delta),
          onHorizontalDragEnd: (_) => held = false,
          onHorizontalDragCancel: () => held = false,
          child: DecoratedBox(
            decoration: BoxDecoration(color: context.p.tints[2], borderRadius: BorderRadius.circular(18)),
            child: RepaintBoundary(child: CustomPaint(size: Size.infinite, painter: _MolPainter(widget.m, rx, ry))),
          ),
        ),
      );
}

class _MolPainter extends CustomPainter {
  _MolPainter(this.m, this.rx, this.ry);
  final Molecule m;
  final double rx, ry;
  @override
  void paint(Canvas canvas, Size s) {
    final ext = m.atoms.map((a) => sqrt(a.x * a.x + a.y * a.y + a.z * a.z)).reduce(max) + .5;
    final k = s.shortestSide / 2 / ext * .92, c = s.center(Offset.zero);
    (Offset, double, double) project(double ax, double ay, double az) {
      final x = ax * cos(ry) + az * sin(ry), z1 = -ax * sin(ry) + az * cos(ry);
      final y = ay * cos(rx) - z1 * sin(rx), z = ay * sin(rx) + z1 * cos(rx);
      final f = 7 / (7 - z); // z ба сӯи бинанда
      return (c + Offset(x, -y) * (k * f), z, f);
    }

    final pts = [for (final a in m.atoms) project(a.x, a.y, a.z)];
    final ops = <(double, VoidCallback)>[];
    for (final (a, b, ord) in m.bonds) {
      ops.add(((pts[a].$2 + pts[b].$2) / 2 - .05, () {
        // Банд аз сатҳи кура сар мешавад, на аз марказ — ҳарфи элементро намепӯшонад
        final s = m.atoms[a], e = m.atoms[b];
        final dx = e.x - s.x, dy = e.y - s.y, dz = e.z - s.z, len = sqrt(dx * dx + dy * dy + dz * dz);
        final t1 = _radii[s.el]! * .92 / len, t2 = 1 - _radii[e.el]! * .92 / len;
        final p1 = project(s.x + dx * t1, s.y + dy * t1, s.z + dz * t1).$1;
        final p2 = project(s.x + dx * t2, s.y + dy * t2, s.z + dz * t2).$1, d = p2 - p1;
        if (d.distance < 1) return;
        final nrm = Offset(-d.dy, d.dx) / d.distance * (k * .12);
        void line(Offset o, double w, Color col) => canvas.drawLine(p1 + o, p2 + o, Paint()..color = col..strokeWidth = w..strokeCap = StrokeCap.butt);
        const col = Color(0xFF8A93AD);
        if (ord == 1) {
          line(Offset.zero, k * .14, col);
        } else {
          line(nrm, k * .10, col);
          line(-nrm, k * .10, ord == 2 ? col : col.withValues(alpha: .45));
        }
      }));
    }
    for (final (i, a) in m.atoms.indexed) {
      ops.add((pts[i].$2, () {
        final (o, _, f) = pts[i];
        final r = _radii[a.el]! * k * f, col = _colors[a.el]!;
        canvas.drawCircle(
            o, r,
            Paint()
              ..shader = RadialGradient(center: const Alignment(-.4, -.5), radius: 1.1, colors: [
                Color.lerp(col, Colors.white, .65)!, col, Color.lerp(col, Colors.black, .45)!,
              ], stops: const [0, .45, 1]).createShader(Rect.fromCircle(center: o, radius: r)));
        final tp = TextPainter(
            text: TextSpan(text: a.el, style: sans(r * .85, a.el == 'H' ? const Color(0xFF39405A) : Colors.white, w: 800, height: 1)),
            textDirection: TextDirection.ltr)
          ..layout();
        tp.paint(canvas, o - Offset(tp.width / 2, tp.height / 2));
        tp.dispose();
      }));
    }
    ops.sort((a, b) => a.$1.compareTo(b.$1));
    for (final o in ops) {
      o.$2();
    }
  }

  @override
  bool shouldRepaint(_MolPainter old) => old.rx != rx || old.ry != ry || old.m != m;
}
