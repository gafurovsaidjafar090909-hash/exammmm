import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'state.dart';
import 'theme.dart';

const kIsWebApp = kIsWeb;

/// Заминаи «коғазӣ» бо нуқтаҳо — мисли сайт.
class Paper extends StatelessWidget {
  const Paper({super.key, required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) => ColoredBox(
    color: context.p.bg,
    child: Stack(
      fit: StackFit.expand,
      children: [
        RepaintBoundary(child: CustomPaint(painter: _Dots(context.p.dot))),
        child,
      ],
    ),
  );
}

class _Dots extends CustomPainter {
  _Dots(this.c);
  final Color c;
  @override
  void paint(Canvas canvas, Size s) {
    final paint = Paint()..color = c;
    for (var y = 11.0; y < s.height; y += 22) {
      for (var x = 11.0; x < s.width; x += 22) {
        canvas.drawCircle(Offset(x, y), 1.1, paint);
      }
    }
  }

  @override
  bool shouldRepaint(_Dots old) => old.c != c;
}

/// Рӯйхати саҳифа: паҳноӣ барои планшет маҳдуд аст.
class PageList extends StatelessWidget {
  const PageList({super.key, required this.children, this.shell = true, this.controller, this.onRefresh});
  final List<Widget> children;
  final bool shell;
  final ScrollController? controller;
  final Future<void> Function()? onRefresh;
  @override
  Widget build(BuildContext context) {
    final m = MediaQuery.paddingOf(context);
    return LayoutBuilder(
      builder: (context, c) {
        final side = c.maxWidth > 680 ? (c.maxWidth - 640) / 2 : 20.0;
        final list = ListView(
          controller: controller,
          physics: onRefresh == null ? null : const AlwaysScrollableScrollPhysics(),
          padding: EdgeInsets.fromLTRB(side, (shell ? m.top + 84 : 12), side, m.bottom + (shell ? 110 : 28)),
          children: children,
        );
        return onRefresh == null ? list : RefreshIndicator(onRefresh: onRefresh!, edgeOffset: m.top + 70, color: context.p.acc, child: list);
      },
    );
  }
}

class PaperCard extends StatelessWidget {
  const PaperCard({super.key, required this.child, this.pad = 18, this.color, this.onTap, this.radius = 22, this.border});
  final Widget child;
  final double pad, radius;
  final Color? color, border;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) {
    final p = context.p;
    final r = BorderRadius.circular(radius);
    return DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: r,
        boxShadow: [BoxShadow(color: p.shadow, blurRadius: 22, offset: const Offset(0, 8))],
      ),
      child: Material(
        color: color ?? p.card,
        shape: RoundedRectangleBorder(
          borderRadius: r,
          side: BorderSide(color: border ?? p.line),
        ),
        clipBehavior: Clip.antiAlias,
        child: onTap == null
            ? Padding(padding: EdgeInsets.all(pad), child: child)
            : InkWell(
                onTap: onTap,
                child: Padding(padding: EdgeInsets.all(pad), child: child),
              ),
      ),
    );
  }
}

class Btn extends StatelessWidget {
  const Btn(this.label, {super.key, this.onTap, this.outline = false, this.small = false, this.icon});
  final String label;
  final VoidCallback? onTap;
  final bool outline, small;
  final IconData? icon;
  @override
  Widget build(BuildContext context) {
    final p = context.p;
    final fg = outline ? p.acc : p.onAcc;
    return Semantics(
      container: true,
      button: true,
      enabled: onTap != null,
      child: Opacity(
        opacity: onTap == null ? .4 : 1,
        child: Material(
          color: outline ? Colors.transparent : p.acc,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: outline ? BorderSide(color: p.acc, width: 1.5) : BorderSide.none,
          ),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: onTap == null
                ? null
                : () {
                    HapticFeedback.selectionClick();
                    onTap!();
                  },
            child: Padding(
              padding: EdgeInsets.symmetric(horizontal: 16, vertical: small ? 12 : 17),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  if (icon != null) ...[Icon(icon, size: 20, color: fg), const SizedBox(width: 8)],
                  Flexible(
                    child: Text(label, textAlign: TextAlign.center, style: sans(small ? 15 : 16.5, fg, w: 800, height: 1.2)),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Матн бо хати зарди қалам дар зер.
class Marked extends StatelessWidget {
  const Marked(this.text, {super.key, required this.style, this.onTap});
  final String text;
  final TextStyle style;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) => Align(
    alignment: Alignment.centerLeft,
    child: InkWell(
      onTap: onTap,
      child: Padding(
        padding: EdgeInsets.symmetric(vertical: onTap == null ? 0 : 10),
        child: DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [Colors.transparent, Colors.transparent, context.p.mark, context.p.mark],
              stops: const [0, .68, .68, 1],
            ),
          ),
          child: Text(text, style: style),
        ),
      ),
    ),
  );
}

class Tag extends StatelessWidget {
  const Tag(this.text, {super.key, this.bg, this.fg});
  final String text;
  final Color? bg, fg;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 5),
    decoration: BoxDecoration(color: bg ?? context.p.soft, borderRadius: BorderRadius.circular(99)),
    child: Text(text, style: sans(12.5, fg ?? context.p.ink, w: 600, height: 1.2)),
  );
}

class Bar extends StatelessWidget {
  const Bar(this.value, {super.key, this.color, this.track});
  final double value;
  final Color? color, track;
  @override
  Widget build(BuildContext context) => ClipRRect(
    borderRadius: BorderRadius.circular(9),
    child: TweenAnimationBuilder(
      tween: Tween(begin: 0.0, end: value.clamp(0.0, 1.0)),
      duration: const Duration(milliseconds: 500),
      curve: Curves.easeOutCubic,
      builder: (_, v, _) => LinearProgressIndicator(value: v, minHeight: 8, color: color ?? context.p.acc, backgroundColor: track ?? context.p.soft),
    ),
  );
}

class Head extends StatelessWidget {
  const Head(this.kicker, this.title, {super.key, this.lead, this.size = 34});
  final String kicker, title;
  final String? lead;
  final double size;
  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(kicker, style: script(25, context.p.script)),
      const SizedBox(height: 4),
      Text(title, style: serif(size, context.p.ink)),
      if (lead != null) ...[const SizedBox(height: 10), Text(lead!, style: sans(16, context.p.mut, height: 1.55))],
    ],
  );
}

/// Гузариши «Ҳамаи вақт | Ин ҳафта».
class Seg<T> extends StatelessWidget {
  const Seg({super.key, required this.items, required this.value, required this.onChanged});
  final Map<T, String> items;
  final T value;
  final ValueChanged<T> onChanged;
  @override
  Widget build(BuildContext context) {
    final p = context.p;
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(color: p.soft, borderRadius: BorderRadius.circular(14)),
      child: Row(
        children: [
          for (final e in items.entries)
            Expanded(
              child: Semantics(
                button: true,
                selected: e.key == value,
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: () {
                    HapticFeedback.selectionClick();
                    onChanged(e.key);
                  },
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 180),
                    constraints: const BoxConstraints(minHeight: 44),
                    padding: const EdgeInsets.symmetric(horizontal: 6),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(color: e.key == value ? p.card : Colors.transparent, borderRadius: BorderRadius.circular(11)),
                    child: Text(e.value, textAlign: TextAlign.center, style: sans(14.5, e.key == value ? p.ink : p.mut, w: 600, height: 1.2)),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// Ду корт дар як қатор, баландиашон баробар.
class Pair extends StatelessWidget {
  const Pair(this.a, this.b, {super.key});
  final Widget a, b;
  @override
  Widget build(BuildContext context) => IntrinsicHeight(
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Expanded(child: a),
        const SizedBox(width: 12),
        Expanded(child: b),
      ],
    ),
  );
}

class Tile extends StatelessWidget {
  const Tile({super.key, required this.tint, required this.label, required this.value, required this.sub});
  final int tint;
  final String label, value, sub;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.all(16),
    decoration: BoxDecoration(color: context.p.tints[tint], borderRadius: BorderRadius.circular(18)),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: sans(14, context.p.mut, w: 600)),
        const SizedBox(height: 4),
        Text(value, style: serif(30, context.p.ink)),
        const SizedBox(height: 4),
        Text(sub, style: sans(13.5, context.p.mut, height: 1.35)),
      ],
    ),
  );
}

/// Саҳифаи дохилӣ бо тугмаи бозгашт.
class SubPage extends StatelessWidget {
  const SubPage({super.key, required this.title, required this.child, this.trailing, this.lesson = false, this.bottom});
  final String title;
  final Widget child;
  final Widget? trailing, bottom;
  final bool lesson;
  @override
  Widget build(BuildContext context) {
    final p = context.p;
    final body = SafeArea(
      bottom: false,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(10, 6, 10, 6),
            child: Container(
              constraints: const BoxConstraints(minHeight: 56),
              padding: const EdgeInsets.symmetric(horizontal: 4),
              decoration: BoxDecoration(
                color: p.card,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: p.line),
              ),
              child: Row(
                children: [
                  IconButton(
                    tooltip: context.tr('Бозгашт', 'Назад'),
                    onPressed: () => Navigator.maybePop(context),
                    icon: Icon(Icons.arrow_back_rounded, color: p.acc),
                  ),
                  Expanded(
                    child: Text(title, maxLines: 1, overflow: TextOverflow.ellipsis, style: sans(16, p.ink, w: 800)),
                  ),
                  if (trailing != null) Padding(padding: const EdgeInsets.only(right: 10), child: trailing!),
                ],
              ),
            ),
          ),
          Expanded(child: child),
          ?bottom,
        ],
      ),
    );
    return Scaffold(
      body: lesson ? ColoredBox(color: p.lBg, child: body) : Paper(child: body),
    );
  }
}

Future<T?> open<T>(BuildContext context, Widget page) => Navigator.of(context).push<T>(MaterialPageRoute(builder: (_) => page));

void toast(BuildContext context, String s) => ScaffoldMessenger.of(context)
  ..hideCurrentSnackBar()
  ..showSnackBar(SnackBar(content: Text(s)));
