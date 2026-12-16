import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

import '../state.dart';
import '../theme.dart';
import '../widgets.dart';

String fmt(double v, [int d = 2]) => v.toStringAsFixed(d).replaceAll('.', ',');

/// Чор симулятсияи физика: қонуни Ом, маятник, мавҷ, шикасти нур.
class PhysicsLab extends StatefulWidget {
  const PhysicsLab({super.key});
  @override
  State<PhysicsLab> createState() => _PhysicsLabState();
}

class _PhysicsLabState extends State<PhysicsLab> with SingleTickerProviderStateMixin {
  late final Ticker ticker;
  final time = ValueNotifier(0.0);
  int tab = 0;
  double u = 12, r = 6, len = 1, f = 2, v = 4, angle = 45, n = 1.5;
  int planet = 0;
  double charge = 0, wave = 0, swing = 0, lastT = 0; // фазаҳо: ҳангоми кашидани лағжанда намоиш намепарад

  static const planets = [('Замин', 'Земля', 9.81), ('Моҳ', 'Луна', 1.62), ('Миррих', 'Марс', 3.71)];

  @override
  void initState() {
    super.initState();
    ticker = createTicker((e) {
      final t = e.inMicroseconds / 1e6, dt = min(t - lastT, .05);
      lastT = t;
      charge += dt * (u / r) * .07;
      wave += dt * f;
      swing += dt * sqrt(planets[planet].$3 / len);
      time.value = t;
    })
      ..start();
  }

  @override
  void dispose() {
    ticker.dispose();
    time.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.p;
    final tabs = [
      (Icons.bolt_rounded, context.tr('Қонуни Ом', 'Закон Ома')),
      (Icons.timelapse_rounded, context.tr('Маятник', 'Маятник')),
      (Icons.waves_rounded, context.tr('Мавҷ', 'Волна')),
      (Icons.change_history_rounded, context.tr('Шикасти нур', 'Преломление')),
    ];
    Widget slider(String name, double val, double lo, double hi, int div, String shown, ValueChanged<double> on) => Padding(
          padding: const EdgeInsets.only(top: 8),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [Expanded(child: Text(name, style: sans(15, p.mut, w: 600))), Text(shown, style: sans(16, p.ink, w: 800))]),
            Slider(value: val, min: lo, max: hi, divisions: div, label: shown, onChanged: (x) => setState(() => on(x))),
          ]),
        );
    final g = planets[planet].$3;
    final beta = asin(sin(angle * pi / 180) / n) * 180 / pi;
    final (formula, result, controls) = switch (tab) {
      0 => ('I = U / R', 'I = ${fmt(u / r)} А  ·  P = ${fmt(u * u / r, 1)} ${context.tr('Вт', 'Вт')}', [
          slider(context.tr('Шиддат U', 'Напряжение U'), u, 1, 24, 23, '${u.round()} В', (x) => u = x),
          slider(context.tr('Муқовимат R', 'Сопротивление R'), r, 1, 24, 23, '${r.round()} Ом', (x) => r = x),
        ]),
      1 => ('T = 2π√(L / g)', 'T = ${fmt(2 * pi * sqrt(len / g))} ${context.tr('с', 'с')}', [
          slider(context.tr('Дарозӣ L', 'Длина L'), len, .2, 2, 18, '${fmt(len, 1)} м', (x) => len = x),
          const SizedBox(height: 8),
          Seg(value: planet, onChanged: (x) => setState(() => planet = x), items: {for (final (i, pl) in planets.indexed) i: context.tr(pl.$1, pl.$2)}),
          const SizedBox(height: 8),
          Text('g = ${fmt(g)} м/с²', style: sans(14.5, p.mut)),
        ]),
      2 => ('λ = v / ν', 'λ = ${fmt(v / f)} м', [
          slider(context.tr('Басомад ν', 'Частота ν'), f, 1, 8, 14, '${fmt(f, 1)} ${context.tr('Гс', 'Гц')}', (x) => f = x),
          slider(context.tr('Суръат v', 'Скорость v'), v, 1, 8, 14, '${fmt(v, 1)} м/с', (x) => v = x),
        ]),
      _ => ('sin α / sin β = n', 'α = ${angle.round()}°  ·  β = ${fmt(beta, 1)}°', [
          slider(context.tr('Кунҷи афтиш α', 'Угол падения α'), angle, 0, 85, 85, '${angle.round()}°', (x) => angle = x),
          const SizedBox(height: 8),
          Seg(value: n, onChanged: (x) => setState(() => n = x), items: {
            1.33: context.tr('Об 1,33', 'Вода 1,33'),
            1.5: context.tr('Шиша 1,5', 'Стекло 1,5'),
            2.42: context.tr('Алмос 2,42', 'Алмаз 2,42'),
          }),
        ]),
    };
    return PageList(children: [
      Head(context.tr('Лаборатория', 'Лаборатория'), context.tr('Физика дар амал', 'Физика в действии'),
          lead: context.tr('Бузургиҳоро тағйир диҳед ва натиҷаро фавран бинед.', 'Меняйте величины и сразу смотрите результат.')),
      const SizedBox(height: 18),
      for (final row in const [[0, 1], [2, 3]])
        Padding(
          padding: const EdgeInsets.only(bottom: 10),
          child: Row(children: [
            for (final (k, i) in row.indexed) ...[
              if (k > 0) const SizedBox(width: 10),
              Expanded(
                child: Material(
                  color: tab == i ? p.acc : p.card,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14), side: BorderSide(color: tab == i ? p.acc : p.line)),
                  clipBehavior: Clip.antiAlias,
                  child: InkWell(
                    onTap: () => setState(() => tab = i),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
                      child: Row(children: [
                        Icon(tabs[i].$1, size: 20, color: tab == i ? p.onAcc : p.acc),
                        const SizedBox(width: 8),
                        Expanded(child: Text(tabs[i].$2, style: sans(14.5, tab == i ? p.onAcc : p.ink, w: 600, height: 1.2))),
                      ]),
                    ),
                  ),
                ),
              ),
            ],
          ]),
        ),
      const SizedBox(height: 6),
      PaperCard(
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(16),
            child: ColoredBox(
              color: p.tints[2],
              child: SizedBox(
                height: 230,
                child: RepaintBoundary(
                  child: ValueListenableBuilder(
                    valueListenable: time,
                    builder: (_, _, _) => CustomPaint(
                        size: Size.infinite,
                        painter: switch (tab) {
                          0 => _Circuit(charge, u / r, u * u / r, p),
                          1 => _Pendulum(swing, len, p),
                          2 => _Wave(wave, v / f, p, context.app.lang),
                          _ => _Refract(angle * pi / 180, beta * pi / 180, p, context.tr('ҳаво', 'воздух')),
                        }),
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(height: 16),
          Text(formula, style: sans(15, p.mut, w: 600)),
          Text(result, style: serif(25, p.ink)),
          ...controls,
        ]),
      ),
    ]);
  }
}

void _text(Canvas c, String s, Offset o, Color col, {double size = 14}) {
  final tp = TextPainter(text: TextSpan(text: s, style: sans(size, col, w: 800, height: 1)), textDirection: TextDirection.ltr)..layout();
  tp.paint(c, o - Offset(tp.width / 2, tp.height / 2));
  tp.dispose();
}

abstract class _Live extends CustomPainter {
  _Live(this.p);
  final Pal p;
  @override
  bool shouldRepaint(covariant CustomPainter old) => true;
}

class _Circuit extends _Live {
  _Circuit(this.phase, this.i, this.power, super.p);
  final double phase, i, power;
  @override
  void paint(Canvas c, Size s) {
    final r = Rect.fromLTRB(s.width * .15, s.height * .26, s.width * .85, s.height * .82);
    final wire = Paint()..color = p.ink..style = PaintingStyle.stroke..strokeWidth = 3;
    final path = Path()..addRect(r);
    c.drawPath(path, wire);
    final m = path.computeMetrics().first;
    for (var k = 0; k < 16; k++) {
      final o = m.getTangentForOffset(((k / 16 + phase) % 1) * m.length)!.position;
      c.drawCircle(o, 5, Paint()..color = p.acc);
    }
    // лампа: дурахшиш аз рӯи тавоноӣ
    final b = Offset(r.center.dx, r.top), k = (power / 120).clamp(0.0, 1.0);
    final g = sqrt(k);
    c.drawCircle(b, 34 + 30 * g, Paint()..color = const Color(0xFFFFC93C).withValues(alpha: .65 * g)..maskFilter = const MaskFilter.blur(BlurStyle.normal, 18));
    c.drawCircle(b, 23, Paint()..color = Color.lerp(p.card, const Color(0xFFFFD75E), g)!);
    c.drawCircle(b, 23, wire);
    c.drawLine(b + const Offset(-16, -16), b + const Offset(16, 16), wire);
    c.drawLine(b + const Offset(16, -16), b + const Offset(-16, 16), wire);
    // манбаъ
    final q = Offset(r.center.dx, r.bottom);
    c.drawRect(Rect.fromCenter(center: q, width: 16, height: 14), Paint()..color = p.tints[2]);
    c.drawLine(q + const Offset(-8, -20), q + const Offset(-8, 20), wire);
    c.drawLine(q + const Offset(8, -11), q + const Offset(8, 11), wire..strokeWidth = 6);
    _text(c, '+', q + const Offset(-24, -16), p.ink, size: 18);
    _text(c, '−', q + const Offset(24, -16), p.ink, size: 18);
    _text(c, 'I = ${fmt(i)} А', r.center, p.ink, size: 17);
  }
}

class _Pendulum extends _Live {
  _Pendulum(this.ph, this.len, super.p);
  final double ph, len;
  @override
  void paint(Canvas c, Size s) {
    final o = Offset(s.width / 2, 18), l = (s.height - 62) * (.25 + .75 * len / 2), a = .3 * cos(ph);
    final b = o + Offset(sin(a), cos(a)) * l;
    c.drawLine(o - const Offset(50, 0), o + const Offset(50, 0), Paint()..color = p.ink..strokeWidth = 5..strokeCap = StrokeCap.round);
    c.drawLine(o, o + Offset(0, l + 20), Paint()..color = p.mut.withValues(alpha: .4)..strokeWidth = 1.5);
    c.drawLine(o, b, Paint()..color = p.ink..strokeWidth = 2.5);
    c.drawCircle(b, 18, Paint()..shader = const RadialGradient(center: Alignment(-.4, -.5), colors: [Color(0xFFB9BCFF), Color(0xFF4338CA)]).createShader(Rect.fromCircle(center: b, radius: 18)));
  }
}

class _Wave extends _Live {
  _Wave(this.ph, this.lambda, super.p, this.lang);
  final double ph, lambda;
  final String lang;
  @override
  void paint(Canvas c, Size s) {
    final mid = s.height * .45, ppm = s.width / 8; // саҳна = 8 м
    c.drawLine(Offset(0, mid), Offset(s.width, mid), Paint()..color = p.mut.withValues(alpha: .45)..strokeWidth = 1.5);
    final path = Path();
    for (var x = 0.0; x <= s.width; x += 1) {
      final y = mid - 56 * sin(2 * pi * (x / ppm / lambda - ph));
      x == 0 ? path.moveTo(x, y) : path.lineTo(x, y);
    }
    c.drawPath(path, Paint()..color = p.acc..style = PaintingStyle.stroke..strokeWidth = 4..strokeJoin = StrokeJoin.round);
    final w = lambda * ppm, y = s.height - 26, red = Paint()..color = p.script..strokeWidth = 2.5;
    final x0 = (s.width - w) / 2;
    c.drawLine(Offset(x0, y), Offset(x0 + w, y), red);
    for (final x in [x0 + 1, x0 + w - 1]) {
      c.drawLine(Offset(x, y - 7), Offset(x, y + 7), red);
    }
    _text(c, 'λ', Offset(s.width / 2, y - 15), p.script, size: 18);
  }
}

class _Refract extends _Live {
  _Refract(this.a, this.b, super.p, this.air);
  final double a, b;
  final String air;
  @override
  void paint(Canvas c, Size s) {
    final o = s.center(Offset.zero), l = s.height * .46;
    c.drawRect(Rect.fromLTRB(0, o.dy, s.width, s.height), Paint()..color = const Color(0x556EA8E0));
    c.drawLine(Offset(0, o.dy), Offset(s.width, o.dy), Paint()..color = p.ink..strokeWidth = 2);
    final dash = Paint()..color = p.mut..strokeWidth = 1.5;
    for (var y = 8.0; y < s.height - 8; y += 12) {
      c.drawLine(Offset(o.dx, y), Offset(o.dx, y + 6), dash);
    }
    final ray = Paint()..color = const Color(0xFFE0453A)..strokeWidth = 4..strokeCap = StrokeCap.round;
    final i = o + Offset(-sin(a), -cos(a)) * l, r = o + Offset(sin(b), cos(b)) * l;
    c.drawLine(i, o, ray);
    c.drawLine(o, r, ray);
    for (final (from, to) in [(i, o), (o, r)]) {
      final d = (to - from) / (to - from).distance, m = Offset.lerp(from, to, .55)!, q = Offset(-d.dy, d.dx);
      c.drawPath(Path()..addPolygon([m + d * 9, m - d * 5 + q * 7, m - d * 5 - q * 7], true), Paint()..color = ray.color);
    }
    final arc = Paint()..color = p.ink..style = PaintingStyle.stroke..strokeWidth = 2;
    c.drawArc(Rect.fromCircle(center: o, radius: 34), -pi / 2 - a, a, false, arc);
    c.drawArc(Rect.fromCircle(center: o, radius: 34), pi / 2 - b, b, false, arc);
    _text(c, 'α', o + Offset(-sin(a / 2), -cos(a / 2)) * 50, p.ink, size: 17);
    _text(c, 'β', o + Offset(sin(b / 2), cos(b / 2)) * 50, p.ink, size: 17);
    _text(c, air, Offset(s.width - 36, 18), p.mut);
  }
}
