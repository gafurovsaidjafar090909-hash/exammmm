import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'molecule.dart';
import 'physics.dart';

class LabScreen extends StatefulWidget {
  const LabScreen({super.key});
  @override
  State<LabScreen> createState() => _LabScreenState();
}

class _LabScreenState extends State<LabScreen> {
  int mol = 0;
  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app;
    if (app.isPhys) return const PhysicsLab();
    final m = molecules[mol];
    return PageList(children: [
      Head(context.tr('Лаборатория', 'Лаборатория'), context.tr('Молекулаҳо дар 3D', 'Молекулы в 3D'),
          lead: context.tr('Молекуларо бо ангушт ба чапу рост чарх занонед.', 'Вращайте молекулу пальцем влево и вправо.')),
      const SizedBox(height: 18),
      PaperCard(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          SizedBox(height: 270, child: MoleculeView(m, key: ValueKey(m.key))),
          const SizedBox(height: 14),
          Text('${m.formula} · ${context.tr(m.tj, m.ru)}', style: serif(23, p.ink)),
          const SizedBox(height: 4),
          Text(context.tr(m.noteTj, m.noteRu), style: sans(15.5, p.mut)),
          const SizedBox(height: 14),
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final (i, x) in molecules.indexed)
              Semantics(
                button: true, selected: i == mol,
                child: GestureDetector(
                  onTap: () => setState(() => mol = i),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 12),
                    decoration: BoxDecoration(color: i == mol ? p.acc : p.soft, borderRadius: BorderRadius.circular(12)),
                    child: Text(x.formula, style: sans(15, i == mol ? p.onAcc : p.ink, w: 800, height: 1.2)),
                  ),
                ),
              ),
          ]),
        ]),
      ),
      const SizedBox(height: 34),
      Head(context.tr('Таҷрибаҳо', 'Опыты'), context.tr('${app.reactions.length} таҷриба', 'Опытов: ${app.reactions.length}'), size: 29),
      const SizedBox(height: 14),
      for (final r in app.reactions)
        Padding(
          padding: const EdgeInsets.only(bottom: 10),
          child: PaperCard(
            pad: 15,
            onTap: () => open(context, ReactionScreen(r)),
            child: Row(children: [
              SizedBox(width: 44, height: 52, child: CustomPaint(painter: _Beaker(r['effects'] as Json, 1, 0, context.isDark))),
              const SizedBox(width: 14),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(context.pick(r, 'title'), style: sans(16, p.ink, w: 800, height: 1.3)),
                  if (r['equation'] != null) Text((r['equation'] as String).split('\n').first, style: sans(13.5, p.mut)),
                ]),
              ),
              Icon(Icons.chevron_right_rounded, color: p.mut),
            ]),
          ),
        ),
    ]);
  }
}

/// Таҷриба: стакани аниматсионӣ аз рӯи effects-и content/lab.json.
class ReactionScreen extends StatefulWidget {
  const ReactionScreen(this.r, {super.key});
  final Json r;
  @override
  State<ReactionScreen> createState() => _ReactionScreenState();
}

class _ReactionScreenState extends State<ReactionScreen> with TickerProviderStateMixin {
  late final run = AnimationController(vsync: this, duration: const Duration(seconds: 5));
  late final loop = AnimationController(vsync: this, duration: const Duration(seconds: 2));
  int medium = 1; // кислота / нейтрал / ишқор

  @override
  void initState() {
    super.initState();
    run.addStatusListener((s) {
      if (s == AnimationStatus.completed) setState(() {});
    });
  }

  @override
  void dispose() {
    run.dispose();
    loop.dispose();
    super.dispose();
  }

  void _start() {
    HapticFeedback.mediumImpact();
    loop.repeat();
    run.forward(from: 0);
    setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final p = context.p, r = widget.r, e = r['effects'] as Json;
    final ind = e['indicators'] as Json?;
    final done = ind != null || run.isCompleted;
    final pre = e['precipitate'] as Json?;
    return SubPage(
      title: context.tr('Таҷриба', 'Опыт'),
      child: PageList(shell: false, children: [
        Text(context.pick(r, 'title'), style: serif(29, p.ink)),
        const SizedBox(height: 16),
        PaperCard(
          child: ind != null
              ? _indicators(context, ind)
              : Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  Wrap(spacing: 8, runSpacing: 8, children: [for (final x in (r['reagents'] as List)) Tag('$x', bg: p.tints[0], fg: p.tintInks[0])]),
                  const SizedBox(height: 14),
                  SizedBox(
                    height: 290,
                    child: AnimatedBuilder(
                        animation: Listenable.merge([run, loop]),
                        builder: (_, _) => CustomPaint(size: Size.infinite, painter: _Beaker(e, run.value, loop.value, context.isDark))),
                  ),
                  const SizedBox(height: 16),
                  Btn(
                      run.isAnimating
                          ? context.tr('Реаксия меравад…', 'Идёт реакция…')
                          : done
                              ? context.tr('Аз нав гузаронидан', 'Провести заново')
                              : context.tr('Гузаронидани таҷриба', 'Провести опыт'),
                      onTap: run.isAnimating ? null : _start),
                ]),
        ),
        const SizedBox(height: 14),
        AnimatedSize(
          duration: const Duration(milliseconds: 300),
          alignment: Alignment.topCenter,
          child: !done
              ? const SizedBox(width: double.infinity)
              : PaperCard(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(context.tr('Чӣ мебинем', 'Что наблюдаем'), style: script(25, p.script)),
                    const SizedBox(height: 6),
                    Text(context.pick(r, 'description'), style: sans(17, p.ink, height: 1.6)),
                    if (r['equation'] != null) ...[
                      const SizedBox(height: 14),
                      Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(color: p.soft, borderRadius: BorderRadius.circular(13)),
                          child: Text('${r['equation']}', style: sans(16, p.ink, w: 600, height: 1.6))),
                    ],
                    const SizedBox(height: 12),
                    Wrap(spacing: 8, runSpacing: 8, children: [
                      if (e['gas'] != null) Tag('${context.tr('Газ', 'Газ')}: ${e['gas']}'),
                      if (pre != null) Tag(context.pick(pre, 'name')),
                      if (e['heat'] == true) Tag(context.tr('Гармӣ хориҷ мешавад', 'Выделяется тепло'), bg: p.tints[1], fg: p.tintInks[1]),
                    ]),
                  ]),
                ),
        ),
      ]),
    );
  }

  Widget _indicators(BuildContext context, Json ind) {
    final p = context.p, key = const ['acid', 'neutral', 'base'][medium];
    return Column(children: [
      Seg(value: medium, onChanged: (v) => setState(() => medium = v), items: {
        0: context.tr('Кислота', 'Кислота'),
        1: context.tr('Нейтралӣ', 'Нейтральная'),
        2: context.tr('Ишқор', 'Щёлочь'),
      }),
      const SizedBox(height: 22),
      Row(children: [
        for (final (k, tj, ru) in const [
          ('litmus', 'Лакмус', 'Лакмус'),
          ('phenolphthalein', 'Фенолфталеин', 'Фенолфталеин'),
          ('methyl_orange', 'Метилоранж', 'Метилоранж'),
        ])
          Expanded(
            child: Column(children: [
              Container(
                width: 50, height: 160, padding: const EdgeInsets.all(5), alignment: Alignment.bottomCenter,
                decoration: BoxDecoration(
                    border: Border.all(color: p.mut, width: 2), borderRadius: const BorderRadius.vertical(top: Radius.circular(6), bottom: Radius.circular(26))),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 500),
                  height: 108,
                  decoration: BoxDecoration(
                      color: _hex((ind[k] as Json)[key] as String?) ?? const Color(0x338FB8D8),
                      borderRadius: const BorderRadius.vertical(top: Radius.circular(3), bottom: Radius.circular(20))),
                ),
              ),
              const SizedBox(height: 10),
              Text(context.tr(tj, ru), textAlign: TextAlign.center, style: sans(12.5, p.ink, w: 600, height: 1.2)),
            ]),
          ),
      ]),
    ]);
  }
}

Color? _hex(String? s) => s == null ? null : Color(0xFF000000 | int.parse(s.substring(1), radix: 16));

/// Стакан: ранги маҳлул, пуфакҳо, тахшин, аланга, оина. [t] — рафти реаксия 0…1, [l] — даври пуфакҳо.
class _Beaker extends CustomPainter {
  _Beaker(this.e, this.t, this.l, this.dark);
  final Json e;
  final double t, l;
  final bool dark;

  @override
  void paint(Canvas canvas, Size s) {
    final w = min(s.width, s.height * .82), h = s.height;
    final left = (s.width - w) / 2, rnd = Random(4);
    final body = RRect.fromRectAndCorners(Rect.fromLTRB(left + w * .08, h * .16, left + w * .92, h * .97),
        bottomLeft: Radius.circular(w * .1), bottomRight: Radius.circular(w * .1));
    final top = h * .42, r = body.outerRect;
    final u = w / 220;
    final busy = t > 0 && t < 1;

    const water = Color(0x668FC1E3);
    final col = e['color'] as Json?, ind = e['indicators'] as Json?;
    final from = _hex(col?['from'] as String?)?.withValues(alpha: .75) ?? water;
    final to = col == null ? water : (_hex(col['to'] as String?)?.withValues(alpha: .75) ?? water);
    var liquid = Color.lerp(from, to, Curves.easeInOut.transform(t))!;
    if (ind != null) liquid = const Color(0xBF8A4FA8);

    canvas.save();
    canvas.clipRRect(body);
    canvas.drawRect(Rect.fromLTRB(r.left, top, r.right, r.bottom), Paint()..color = liquid);

    final mirror = _hex(e['mirror'] as String?);
    if (mirror != null) {
      canvas.drawRect(
          Rect.fromLTRB(r.left, top, r.right, r.bottom),
          Paint()
            ..shader = LinearGradient(colors: [
              mirror, const Color(0xFF8B949E), Colors.white, const Color(0xFFA5ADB6), mirror,
            ].map((c) => c.withValues(alpha: t * .95)).toList()).createShader(r));
    }

    // Мехи оҳанин бо қабати мис
    final coat = _hex(e['coating'] as String?);
    if (coat != null) {
      final nail = RRect.fromRectAndRadius(Rect.fromCenter(center: Offset(r.center.dx, h * .66), width: 14 * u, height: h * .46), Radius.circular(4 * u));
      canvas.drawRRect(nail, Paint()..color = const Color(0xFF7B8490));
      canvas.save();
      canvas.clipRect(Rect.fromLTRB(r.left, top, r.right, r.bottom));
      canvas.drawRRect(nail.inflate(2 * u), Paint()..color = coat.withValues(alpha: t));
      canvas.restore();
    }

    final pre = _hex((e['precipitate'] as Json?)?['color'] as String?);
    if (pre != null && t > 0) {
      final c = dark ? pre : Color.lerp(pre, const Color(0xFF8C93A0), pre.computeLuminance() > .8 ? .22 : 0)!;
      for (var i = 0; i < 70; i++) {
        final x = r.left + rnd.nextDouble() * r.width, y0 = rnd.nextDouble(), sp = .7 + rnd.nextDouble() * .6;
        final k = (t * 1.5 * sp - y0 * .3).clamp(0.0, 1.0);
        if (k > 0 && k < 1) canvas.drawCircle(Offset(x, top + k * (r.bottom - top)), (1.6 + rnd.nextDouble() * 2.4) * u, Paint()..color = c);
      }
      final ph = h * .13 * Curves.easeOut.transform(t);
      final path = Path()..moveTo(r.left, r.bottom)..lineTo(r.left, r.bottom - ph * .7);
      path.quadraticBezierTo(r.center.dx, r.bottom - ph * 1.5, r.right, r.bottom - ph * .7);
      path..lineTo(r.right, r.bottom)..close();
      canvas.drawPath(path, Paint()..color = c);
    }

    if (e['gas'] != null && t > 0) {
      final fade = busy ? 1.0 : .5;
      for (var i = 0; i < 26; i++) {
        final x = r.left + (.1 + rnd.nextDouble() * .8) * r.width, ph = (l + rnd.nextDouble()) % 1, rad = (2 + rnd.nextDouble() * 4) * u;
        canvas.drawCircle(Offset(x + sin(ph * 9 + i) * 3 * u, r.bottom - ph * (r.bottom - top)), rad,
            Paint()..color = Colors.white.withValues(alpha: .85 * fade)..style = PaintingStyle.stroke..strokeWidth = max(1, 1.5 * u));
      }
    }
    canvas.restore();

    // Металли шинокунанда ва аланга
    final flame = _hex(e['flame'] as String?);
    if (e['floats'] == true && t < 1) {
      final o = Offset(r.center.dx + (t == 0 ? 0 : sin(t * 30) * r.width * .28), top - 2 * u);
      final rad = 13 * u * (1 - t * .85);
      if (flame != null && t > .12) {
        final fh = (46 + 8 * sin(l * 40)) * u * (1 - t * .5);
        final path = Path()
          ..moveTo(o.dx - rad, o.dy)
          ..quadraticBezierTo(o.dx - rad * 1.2, o.dy - fh * .5, o.dx, o.dy - fh)
          ..quadraticBezierTo(o.dx + rad * 1.2, o.dy - fh * .5, o.dx + rad, o.dy)
          ..close();
        canvas.drawPath(path, Paint()..color = flame.withValues(alpha: .4)..maskFilter = MaskFilter.blur(BlurStyle.normal, 8 * u));
        canvas.drawPath(path, Paint()..color = flame.withValues(alpha: .85));
      }
      canvas.drawCircle(o, rad, Paint()..color = const Color(0xFFAEB6C2));
    }

    final glass = Paint()..color = (dark ? const Color(0xFFB9C2D6) : const Color(0xFF68718A))..style = PaintingStyle.stroke..strokeWidth = max(1.5, 3 * u)..strokeCap = StrokeCap.round;
    final o = Path()
      ..moveTo(r.left - 5 * u, r.top)
      ..lineTo(r.left, r.top + 5 * u)
      ..lineTo(r.left, r.bottom - w * .1)
      ..quadraticBezierTo(r.left, r.bottom, r.left + w * .1, r.bottom)
      ..lineTo(r.right - w * .1, r.bottom)
      ..quadraticBezierTo(r.right, r.bottom, r.right, r.bottom - w * .1)
      ..lineTo(r.right, r.top + 5 * u)
      ..lineTo(r.right + 5 * u, r.top);
    canvas.drawPath(o, glass);
    if (u > .6) {
      for (var i = 1; i < 5; i++) {
        final y = r.bottom - i * r.height * .16;
        canvas.drawLine(Offset(r.right - 22 * u, y), Offset(r.right - 6 * u, y), glass..strokeWidth = 1.6 * u);
      }
    }
  }

  @override
  bool shouldRepaint(_Beaker old) => old.t != t || old.l != l || old.e != e || old.dark != dark;
}
