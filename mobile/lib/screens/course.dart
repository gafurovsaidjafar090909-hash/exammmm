import 'package:flutter/material.dart';

import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'day.dart';

class CourseScreen extends StatefulWidget {
  const CourseScreen({super.key});
  @override
  State<CourseScreen> createState() => _CourseScreenState();
}

class _CourseScreenState extends State<CourseScreen> {
  int filter = 0; // 0 — ҳама
  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app, sub = app.subj(), st = app.stats();
    final frac = st.tests / st.total;
    return PageList(children: [
      Head(context.tr('Омодагӣ ба ММТ-2026', 'Подготовка к НЦТ-2026'),
          app.isPhys ? context.tr('Курси физикаи ММТ', 'Курс физики НЦТ') : context.tr('Курси химияи ММТ', 'Курс химии НЦТ'),
          size: 38, lead: context.tr('Модул ва қисмро интихоб кунед: лексия ва тест. Ҳамаи қисмҳо кушодаанд.', 'Выберите модуль и часть: лекция и тест. Все части открыты.')),
      const SizedBox(height: 22),
      PaperCard(
        child: Row(children: [
          SizedBox(
            width: 74, height: 74,
            child: Stack(fit: StackFit.expand, alignment: Alignment.center, children: [
              CircularProgressIndicator(value: frac, strokeWidth: 9, color: p.acc, backgroundColor: p.soft, strokeCap: StrokeCap.round),
              Center(child: Text('${(frac * 100).round()}%', style: sans(15, p.ink, w: 800))),
            ]),
          ),
          const SizedBox(width: 20),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(context.tr('Анҷом: ${st.tests} аз ${st.total} қисм', 'Пройдено: ${st.tests} из ${st.total}'), style: sans(17, p.ink, w: 800)),
              Text(context.tr('Пешрафти шумо', 'Ваш прогресс'), style: sans(14, p.mut)),
            ]),
          ),
        ]),
      ),
      const SizedBox(height: 18),
      SizedBox(
        height: 46,
        child: ListView(scrollDirection: Axis.horizontal, clipBehavior: Clip.none, children: [
          for (var i = 0; i <= sub.modules.length; i++)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: Material(
                color: filter == i ? p.acc : p.card,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(13), side: BorderSide(color: filter == i ? p.acc : p.line)),
                clipBehavior: Clip.antiAlias,
                child: InkWell(
                  onTap: () => setState(() => filter = i),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 17),
                    child: Center(
                        child: Text(i == 0 ? context.tr('Ҳамаи модулҳо', 'Все модули') : context.tr('Модули $i', 'Модуль $i'),
                            style: sans(14.5, filter == i ? p.onAcc : p.ink, w: 600, height: 1.2))),
                  ),
                ),
              ),
            ),
        ]),
      ),
      const SizedBox(height: 18),
      for (final m in sub.modules)
        if (filter == 0 || filter == m['order'])
          Padding(
            padding: const EdgeInsets.only(bottom: 18),
            child: PaperCard(
              pad: 0,
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Padding(
                  padding: const EdgeInsets.all(18),
                  child: Row(children: [
                    Container(
                      width: 52, height: 52, alignment: Alignment.center,
                      decoration: BoxDecoration(color: p.tints[(m['order'] as int) - 1], borderRadius: BorderRadius.circular(14)),
                      child: Text('0${m['order']}', style: serif(22, p.tintInks[(m['order'] as int) - 1])),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(context.tr('Модули ${m['order']}', 'Модуль ${m['order']}'), style: script(21, p.tintInks[(m['order'] as int) - 1])),
                        Text(context.pick(m, 'title'), style: serif(21, p.ink)),
                      ]),
                    ),
                  ]),
                ),
                for (final d in sub.ofModule(m['order'] as int)) _DayRow(d),
              ]),
            ),
          ),
    ]);
  }
}

class _DayRow extends StatelessWidget {
  const _DayRow(this.d);
  final Day d;
  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app, pr = app.dayProgress(d.number);
    final done = pr['total'] != null;
    return InkWell(
      onTap: () => open(context, DayScreen(day: d, subject: app.subject)),
      child: Container(
        decoration: BoxDecoration(border: Border(top: BorderSide(color: p.line))),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
        child: Row(children: [
          SizedBox(width: 44, child: Text(app.subj().code(d), style: sans(15, p.acc, w: 800))),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(context.pick(d.j, 'title'), style: sans(16, p.ink, w: 600, height: 1.35)),
              const SizedBox(height: 3),
              Text(
                  [
                    if (d.type == 'review') context.tr('Такрор', 'Повторение'),
                    if (d.type == 'mock') context.tr('Тести намунавӣ', 'Пробный тест'),
                    if (d.slides.isNotEmpty) context.tr('${d.slides.length} слайд', 'Слайдов: ${d.slides.length}'),
                    context.tr('${d.questions.length} савол', 'Вопросов: ${d.questions.length}'),
                  ].join(' · '),
                  style: sans(13.5, p.mut)),
            ]),
          ),
          const SizedBox(width: 10),
          if (done)
            Tag('${pr['score']}/${pr['total']}', bg: p.okBg, fg: p.ok)
          else if (pr['lec'] == true)
            Icon(Icons.check_circle_outline_rounded, color: p.acc, size: 22)
          else
            Icon(Icons.chevron_right_rounded, color: p.mut),
        ]),
      ),
    );
  }
}
