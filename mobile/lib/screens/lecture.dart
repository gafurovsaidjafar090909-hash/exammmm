import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'molecule.dart';

class LectureScreen extends StatefulWidget {
  const LectureScreen({super.key, required this.day, required this.subject, required this.onTest});
  final Day day;
  final String subject;
  final void Function(BuildContext) onTest;
  @override
  State<LectureScreen> createState() => _LectureScreenState();
}

class _LectureScreenState extends State<LectureScreen> {
  final pc = PageController();
  int i = 0;
  int get n => widget.day.slides.length;

  @override
  void initState() {
    super.initState();
    if (n == 1) WidgetsBinding.instance.addPostFrameCallback((_) => _page(0));
  }

  @override
  void dispose() {
    pc.dispose();
    super.dispose();
  }

  void _page(int v) {
    setState(() => i = v);
    if (v == n - 1) context.appRead.markLecture(widget.subject, widget.day.number);
  }

  void _go(int d) {
    HapticFeedback.selectionClick();
    pc.animateToPage(i + d, duration: const Duration(milliseconds: 280), curve: Curves.easeOutCubic);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.p, last = i == n - 1;
    return SubPage(
      lesson: true,
      title: context.tr('Қисми ${context.app.subj(widget.subject).code(widget.day)}', 'Часть ${context.app.subj(widget.subject).code(widget.day)}'),
      trailing: Row(mainAxisSize: MainAxisSize.min, children: [
        SizedBox(width: 70, child: Bar((i + 1) / n, track: p.lSoft)),
        const SizedBox(width: 10),
        Text('${i + 1} / $n', style: sans(14.5, p.ink, w: 800)),
      ]),
      bottom: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
          child: Row(children: [
            Expanded(child: Btn(context.tr('Қаблӣ', 'Назад'), outline: true, small: true, onTap: i == 0 ? null : () => _go(-1))),
            const SizedBox(width: 10),
            Expanded(
              flex: 2,
              child: last
                  ? Btn(context.tr('Ба тест гузаштан', 'Перейти к тесту'), small: true, onTap: () {
                      Navigator.pop(context);
                      widget.onTest(context);
                    })
                  : Btn(context.tr('Навбатӣ', 'Далее'), small: true, onTap: () => _go(1)),
            ),
          ]),
        ),
      ),
      child: PageView.builder(
        controller: pc,
        itemCount: n,
        onPageChanged: _page,
        itemBuilder: (context, k) => _Slide(widget.day.slides[k]),
      ),
    );
  }
}

class _Slide extends StatelessWidget {
  const _Slide(this.s);
  final Json s;
  @override
  Widget build(BuildContext context) {
    final p = context.p;
    final mol = molecules.where((m) => m.key == s['model3d_key']).firstOrNull;
    return PageList(shell: false, children: [
      Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
            color: p.lCard, borderRadius: BorderRadius.circular(22), border: Border.all(color: p.acc.withValues(alpha: .13))),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Container(width: 54, height: 6, decoration: BoxDecoration(gradient: Pal.grad, borderRadius: BorderRadius.circular(9))),
          const SizedBox(height: 14),
          Text(context.pick(s, 'title'), style: sans(26, p.lInk, w: 800, height: 1.2)),
          const SizedBox(height: 14),
          Divider(height: 1, color: p.acc.withValues(alpha: .13)),
          const SizedBox(height: 16),
          for (final l in context.pick(s, 'body').split('\n'))
            if (l.trim().isNotEmpty) _line(context, l.trim()),
          if (mol != null) ...[const SizedBox(height: 8), SizedBox(height: 230, child: MoleculeView(mol))],
        ]),
      ),
    ]);
  }

  Widget _line(BuildContext context, String l) {
    final p = context.p;
    final st = sans(18, p.lInk, height: 1.6);
    if (l.startsWith('•')) {
      return Container(
        width: double.infinity,
        margin: const EdgeInsets.only(bottom: 8),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(color: p.lSoft, borderRadius: BorderRadius.circular(13)),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Padding(
              padding: const EdgeInsets.only(top: 11),
              child: Container(width: 7, height: 7, decoration: const BoxDecoration(gradient: Pal.grad, shape: BoxShape.circle))),
          const SizedBox(width: 12),
          Expanded(child: Text(l.substring(1).trim(), style: st)),
        ]),
      );
    }
    final m = RegExp(r'^(Мисол\w*|Пример\w*)\s*:').firstMatch(l);
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: m == null
          ? Text(l, style: st)
          : Text.rich(TextSpan(style: st, children: [
              TextSpan(text: m[0], style: st.copyWith(fontWeight: FontWeight.w800, color: p.acc)),
              TextSpan(text: l.substring(m.end)),
            ])),
    );
  }
}
