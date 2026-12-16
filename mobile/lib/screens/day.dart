import 'package:flutter/material.dart';

import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'lab.dart';
import 'lecture.dart';
import 'quiz.dart';

/// Саҳифаи қисм: лексия → таҷриба → тест.
class DayScreen extends StatelessWidget {
  const DayScreen({super.key, required this.day, required this.subject});
  final Day day;
  final String subject;

  void _quiz(BuildContext context) {
    final app = context.appRead;
    open(context, QuizScreen(
      title: '${context.tr('Тест', 'Тест')} · ${app.subj(subject).code(day)}',
      subject: subject,
      questions: day.questions,
      onDone: (s) => app.saveTest(subject, day.number, s, day.questions.length),
    ));
  }

  @override
  Widget build(BuildContext context) {
    final app = context.app, sub = app.subj(subject), pr = app.dayProgress(day.number, subject);
    final mod = sub.modules[day.module - 1];
    final lec = pr['lec'] == true, test = pr['total'] != null;
    final i = sub.days.indexOf(day), next = i + 1 < sub.days.length ? sub.days[i + 1] : null;
    final reaction = app.reactions.where((r) => r['key'] == day.j['lab_preset'] && subject == 'chem').firstOrNull;
    final hasLec = day.slides.isNotEmpty;
    void lecture() => open(context, LectureScreen(day: day, subject: subject, onTest: _quiz));

    final steps = [
      if (hasLec)
        _Step(
            icon: Icons.menu_book_outlined, title: context.tr('Лексия', 'Лекция'),
            sub: context.tr('${day.slides.length} слайд', 'Слайдов: ${day.slides.length}'), done: lec, current: !lec, onTap: lecture),
      if (reaction != null)
        _Step(
            icon: Icons.science_outlined, title: context.tr('Реаксия дар лаборатория', 'Реакция в лаборатории'),
            sub: context.pick(reaction, 'title'), onTap: () => open(context, ReactionScreen(reaction))),
      _Step(
          icon: Icons.checklist_rounded, title: day.type == 'mock' ? context.tr('Тести пурраи ММТ', 'Полный тест НЦТ') : context.tr('Тест', 'Тест'),
          sub: test
              ? context.tr('Натиҷаи беҳтарин: ${pr['score']} / ${pr['total']}', 'Лучший результат: ${pr['score']} / ${pr['total']}')
              : context.tr('${day.questions.length} савол бо шарҳ', 'Вопросов: ${day.questions.length}, с разбором'),
          done: test, current: (lec || !hasLec) && !test, onTap: () => _quiz(context)),
    ];
    final p = context.p;
    return SubPage(
      lesson: true,
      title: context.tr('Қисми ${sub.code(day)}', 'Часть ${sub.code(day)}'),
      child: PageList(shell: false, children: [
        Container(
          padding: const EdgeInsets.all(22),
          decoration: BoxDecoration(gradient: Pal.grad, borderRadius: BorderRadius.circular(26)),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text(context.tr('Модули ${day.module} · ', 'Модуль ${day.module} · ') + context.pick(mod, 'title'),
                style: sans(13.5, Colors.white.withValues(alpha: .85), w: 600)),
            const SizedBox(height: 12),
            Text(context.pick(day.j, 'title'), style: sans(27, Colors.white, w: 800, height: 1.2)),
            if (hasLec) ...[
              const SizedBox(height: 14),
              for (final s in day.slides.take(4))
                Padding(
                  padding: const EdgeInsets.only(bottom: 6),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Padding(padding: const EdgeInsets.only(top: 8), child: Container(width: 6, height: 6, decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle))),
                    const SizedBox(width: 10),
                    Expanded(child: Text(context.pick(s, 'title'), style: sans(15.5, Colors.white.withValues(alpha: .92)))),
                  ]),
                ),
            ],
            const SizedBox(height: 16),
            Material(
              color: Colors.white,
              borderRadius: BorderRadius.circular(99),
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                onTap: hasLec && !lec ? lecture : () => _quiz(context),
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Text(hasLec && !lec ? context.tr('Дарсро оғоз кунед', 'Начать урок') : context.tr('Ба тест гузаштан', 'Перейти к тесту'),
                      textAlign: TextAlign.center, style: sans(16.5, const Color(0xFF4338CA), w: 800, height: 1.2)),
                ),
              ),
            ),
          ]),
        ),
        const SizedBox(height: 26),
        Text(context.tr('Харитаи қисм', 'Карта части'), style: sans(21, p.lInk, w: 800)),
        const SizedBox(height: 12),
        for (final s in steps) ...[s, const SizedBox(height: 10)],
        if (next != null) ...[
          const SizedBox(height: 12),
          Btn('${context.tr('Қисми навбатӣ', 'Следующая часть')}: ${sub.code(next)}', outline: true, small: true,
              onTap: () => Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => DayScreen(day: next, subject: subject)))),
        ],
      ]),
    );
  }
}

class _Step extends StatelessWidget {
  const _Step({required this.icon, required this.title, required this.sub, required this.onTap, this.done = false, this.current = false});
  final IconData icon;
  final String title, sub;
  final bool done, current;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final p = context.p;
    return Material(
      color: p.lCard,
      shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18), side: BorderSide(color: current ? p.acc : p.acc.withValues(alpha: .14), width: current ? 2 : 1)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(children: [
            Container(
              width: 48, height: 48,
              decoration: BoxDecoration(color: done ? p.okBg : p.lSoft, borderRadius: BorderRadius.circular(14)),
              child: Icon(done ? Icons.check_rounded : icon, color: done ? p.ok : p.acc),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(title, style: sans(16.5, p.lInk, w: 800, height: 1.3)),
                const SizedBox(height: 2),
                Text(sub, style: sans(14, p.lInk.withValues(alpha: .65))),
              ]),
            ),
            Icon(Icons.chevron_right_rounded, color: p.acc),
          ]),
        ),
      ),
    );
  }
}
