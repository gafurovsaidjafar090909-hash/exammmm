import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../state.dart';
import '../theme.dart';
import '../widgets.dart';

const _letters = ['A', 'B', 'C', 'D'];
const _pairColors = [Color(0xFF3B6FD9), Color(0xFFB7791F), Color(0xFF2F8A5B), Color(0xFF8B4FD9)];

/// Ҷавоби хонанда ба як савол.
class Answer {
  bool done = false, ok = false;
  int? choice;
  String input = '';
  Map<int, int> pairs = {};
  int? selL, selR;
}

double? parseNum(String s) => double.tryParse(s.replaceAll(',', '.'));

bool checkOpen(Json correct, double v) =>
    (v - (correct['value'] as num)).abs() <= ((correct['tolerance'] as num?) ?? 0) + 1e-9;

/// Пахши тугмаи рақамӣ — қоидаҳо мисли quiz.js.
String typeKey(String s, String k) {
  switch (k) {
    case '⌫':
      return s.isEmpty ? s : s.substring(0, s.length - 1);
    case '±':
      return s.startsWith('-') ? s.substring(1) : '-$s';
    case ',':
      return s.contains(',') ? s : '${s.isEmpty || s == '-' ? '${s}0' : s},';
  }
  if (s.replaceAll(RegExp('[,-]'), '').length >= 9) return s;
  if (s == '0') return k;
  if (s == '-0') return '-$k';
  return s + k;
}

class QuizScreen extends StatefulWidget {
  const QuizScreen({super.key, required this.title, required this.subject, required this.questions, this.onDone, this.limit});
  final String title, subject;
  final List<Json> questions;
  final ValueChanged<int>? onDone;

  /// Бо таймер (олимпиадаи санҷишӣ).
  final Duration? limit;
  @override
  State<QuizScreen> createState() => _QuizScreenState();
}

class _QuizScreenState extends State<QuizScreen> {
  late List<Answer> a;
  int i = 0;
  bool result = false;
  Timer? timer;
  DateTime? end;
  final sc = ScrollController();
  int get n => widget.questions.length;
  int get score => a.where((x) => x.ok).length;
  Duration get left {
    final d = end!.difference(DateTime.now());
    return d.isNegative ? Duration.zero : d;
  }

  @override
  void initState() {
    super.initState();
    _reset();
  }

  void _reset() {
    a = [for (final _ in widget.questions) Answer()];
    i = 0;
    result = false;
    timer?.cancel();
    if (widget.limit != null) {
      end = DateTime.now().add(widget.limit!);
      timer = Timer.periodic(const Duration(seconds: 1), (_) {
        if (left == Duration.zero) {
          _finish();
        } else {
          setState(() {});
        }
      });
    }
  }

  @override
  void dispose() {
    timer?.cancel();
    sc.dispose();
    super.dispose();
  }

  void _answer(bool ok) {
    HapticFeedback.mediumImpact();
    context.appRead.logAnswer(widget.subject, widget.questions[i]['part'] as int, ok);
    setState(() => a[i]
      ..done = true
      ..ok = ok);
    if (a.every((x) => x.done)) widget.onDone?.call(score);
  }

  void _go(int k) {
    setState(() => i = k);
    if (sc.hasClients) sc.jumpTo(0);
  }

  void _finish() {
    timer?.cancel();
    setState(() => result = true);
  }

  Future<void> _tryFinish() async {
    final open = a.where((x) => !x.done).length;
    if (open == 0) return _finish();
    final yes = await _ask(
        context.tr('Ба $open савол ҷавоб надодаед.', 'Без ответа вопросов: $open.'),
        widget.limit == null
            ? context.tr('Натиҷа танҳо пас аз ҷавоб ба ҳамаи саволҳо сабт мешавад.', 'Результат сохраняется только после ответа на все вопросы.')
            : context.tr('Бо вуҷуди ин тамом кунед?', 'Всё равно завершить?'),
        context.tr('Тамом кардан', 'Завершить'));
    if (yes && mounted) _finish();
  }

  Future<bool> _ask(String title, String text, String ok) async =>
      await showDialog<bool>(
        context: context,
        builder: (c) => AlertDialog(
          backgroundColor: context.p.card,
          title: Text(title, style: serif(22, context.p.ink)),
          content: Text(text, style: sans(16, context.p.mut)),
          actions: [
            TextButton(onPressed: () => Navigator.pop(c, false), child: Text(context.tr('Идома додан', 'Продолжить'))),
            TextButton(onPressed: () => Navigator.pop(c, true), child: Text(ok)),
          ],
        ),
      ) ??
      false;

  @override
  Widget build(BuildContext context) {
    final p = context.p;
    final started = a.any((x) => x.done);
    final last = i == n - 1;
    return PopScope(
      canPop: result || !started,
      onPopInvokedWithResult: (did, _) async {
        if (did) return;
        final nav = Navigator.of(context);
        if (await _ask(context.tr('Аз тест мебароед?', 'Выйти из теста?'),
            context.tr('Ҷавобҳои ин тест нигоҳ дошта намешаванд.', 'Ответы этого теста не сохранятся.'), context.tr('Баромадан', 'Выйти'))) {
          if (mounted) setState(() => result = true);
          nav.pop();
        }
      },
      child: SubPage(
        title: widget.title,
        trailing: end == null || result
            ? null
            : Tag('${left.inMinutes}:${(left.inSeconds % 60).toString().padLeft(2, '0')}',
                bg: left.inSeconds < 60 ? p.badBg : p.tints[0], fg: left.inSeconds < 60 ? p.bad : p.tintInks[0]),
        bottom: result
            ? null
            : SafeArea(
                top: false,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
                  child: Row(children: [
                    Expanded(child: Btn(context.tr('Қаблӣ', 'Назад'), outline: true, small: true, onTap: i == 0 ? null : () => _go(i - 1))),
                    const SizedBox(width: 10),
                    Expanded(flex: 2, child: last
                        ? Btn(context.tr('Натиҷа', 'Результат'), small: true, onTap: _tryFinish)
                        : Btn(context.tr('Навбатӣ', 'Далее'), small: true, outline: !a[i].done, onTap: () => _go(i + 1))),
                  ]),
                ),
              ),
        child: result ? _result(context) : _question(context),
      ),
    );
  }

  Widget _question(BuildContext context) {
    final p = context.p, q = widget.questions[i], x = a[i], kind = q['kind'];
    return PageList(shell: false, controller: sc, children: [
      _Dots(a: a, i: i, onTap: _go),
      const SizedBox(height: 14),
      PaperCard(
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text(context.tr('Саволи ${i + 1} / $n', 'Вопрос ${i + 1} / $n'), style: script(26, p.script)),
          Text(
              switch (kind) {
                'open' => context.tr('Масъала — ҷавоб адад аст', 'Задача — ответ число'),
                'matching' => context.tr('Мувофиқоварӣ', 'Соответствие'),
                _ => context.tr('Як ҷавоби дуруст', 'Один правильный ответ'),
              },
              style: sans(13.5, p.mut)),
          const SizedBox(height: 10),
          Text(context.pick(q, 'text'), style: sans(19, p.ink, w: 600, height: 1.5)),
          const SizedBox(height: 18),
          if (kind == 'single') ..._single(context, q, x),
          if (kind == 'open') ..._open(context, q, x),
          if (kind == 'matching') ..._matching(context, q, x),
          if (x.done) ...[
            const SizedBox(height: 14),
            Semantics(
              liveRegion: true,
              child: Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(color: x.ok ? p.okBg : p.badBg, borderRadius: BorderRadius.circular(15)),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Icon(x.ok ? Icons.check_circle_rounded : Icons.cancel_rounded, color: x.ok ? p.ok : p.bad),
                    const SizedBox(width: 8),
                    Text(x.ok ? context.tr('Дуруст!', 'Верно!') : context.tr('Нодуруст', 'Неверно'), style: sans(17, x.ok ? p.ok : p.bad, w: 800)),
                  ]),
                  if (!x.ok && kind != 'single') ...[
                    const SizedBox(height: 8),
                    Text('${context.tr('Ҷавоби дуруст', 'Правильный ответ')}: ${_key(context, q)}', style: sans(15.5, p.ink, w: 600)),
                  ],
                  const SizedBox(height: 8),
                  Text(context.pick(q, 'explanation'), style: sans(16, p.ink, height: 1.55)),
                ]),
              ),
            ),
          ],
        ]),
      ),
    ]);
  }

  String _unit(BuildContext c, Json q) {
    final k = q['correct'] as Json;
    return ((c.app.lang == 'ru' ? k['unit_ru'] : null) ?? k['unit'] ?? '') as String;
  }

  String _key(BuildContext c, Json q) => q['kind'] == 'open'
      ? '${'${(q['correct'] as Json)['value']}'.replaceAll('.', ',')} ${_unit(c, q)}'.trim()
      : [for (final (l, r) in (q['correct'] as List).indexed) '${_letters[l]}${(r as int) + 1}'].join('  ');

  List<Widget> _single(BuildContext context, Json q, Answer x) {
    final p = context.p;
    final opts = ((q['options_${context.app.lang}'] ?? q['options_tj']) as List).cast<String>();
    return [
      for (final (k, o) in opts.indexed)
        Padding(
          padding: const EdgeInsets.only(bottom: 10),
          child: Builder(builder: (context) {
            final right = x.done && k == q['correct'], wrong = x.done && k == x.choice && !right;
            final c = right ? p.ok : (wrong ? p.bad : p.line);
            return Opacity(
              opacity: x.done && !right && !wrong ? .55 : 1,
              child: Material(
                color: right ? p.okBg : (wrong ? p.badBg : p.card),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15), side: BorderSide(color: c, width: 1.6)),
                clipBehavior: Clip.antiAlias,
                child: InkWell(
                  onTap: x.done
                      ? null
                      : () {
                          x.choice = k;
                          _answer(k == q['correct']);
                        },
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
                    child: Row(children: [
                      Container(
                        width: 34, height: 34, alignment: Alignment.center,
                        decoration: BoxDecoration(color: right ? p.ok : (wrong ? p.bad : p.tints[k]), shape: BoxShape.circle),
                        child: right || wrong
                            ? Icon(right ? Icons.check_rounded : Icons.close_rounded, size: 20, color: p.card)
                            : Text(_letters[k], style: sans(15, p.tintInks[k], w: 800, height: 1)),
                      ),
                      const SizedBox(width: 13),
                      Expanded(child: Text(o, style: sans(17, p.ink, w: 600, height: 1.4))),
                    ]),
                  ),
                ),
              ),
            );
          }),
        ),
    ];
  }

  List<Widget> _open(BuildContext context, Json q, Answer x) {
    final p = context.p, v = parseNum(x.input);
    return [
      Container(
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
        decoration: BoxDecoration(
            color: p.soft, borderRadius: BorderRadius.circular(15),
            border: Border.all(color: x.done ? (x.ok ? p.ok : p.bad) : p.acc, width: 1.6)),
        child: Row(children: [
          Expanded(child: Text(x.input.isEmpty ? '…' : x.input.replaceFirst('-', '−'), style: sans(27, p.ink, w: 800, height: 1.2))),
          Text(_unit(context, q), style: sans(17, p.mut, w: 600)),
        ]),
      ),
      if (!x.done) ...[
        const SizedBox(height: 12),
        for (final row in const [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], [',', '0', '⌫']])
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Row(children: [
              for (final (j, k) in row.indexed) ...[
                if (j > 0) const SizedBox(width: 8),
                Expanded(child: _key1(context, k, x)),
              ],
            ]),
          ),
        Row(children: [
          Expanded(child: _key1(context, '±', x)),
          const SizedBox(width: 8),
          Expanded(flex: 2, child: Btn(context.tr('Санҷидан', 'Проверить'), small: true, onTap: v == null ? null : () => _answer(checkOpen(q['correct'] as Json, v)))),
        ]),
      ],
    ];
  }

  Widget _key1(BuildContext context, String k, Answer x) => Material(
        color: context.p.card,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(13), side: BorderSide(color: context.p.line)),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () {
            HapticFeedback.selectionClick();
            setState(() => x.input = typeKey(x.input, k));
          },
          child: SizedBox(
              height: 50,
              child: Center(
                  child: k == '⌫'
                      ? Icon(Icons.backspace_outlined, color: context.p.ink, semanticLabel: context.tr('Нест кардан', 'Стереть'))
                      : Text(k, style: sans(21, context.p.ink, w: 600, height: 1)))),
        ),
      );

  /// Ба банди чап пахш кунед, баъд ба рост (ё баръакс). Ҷуфтҳо як ранг доранд.
  void _tap(Answer x, bool leftSide, int k) {
    HapticFeedback.selectionClick();
    setState(() {
      if (leftSide) {
        x.selL = x.selL == k ? null : k;
      } else {
        x.selR = x.selR == k ? null : k;
      }
      if (x.selL != null && x.selR != null) {
        x.pairs.removeWhere((l, r) => r == x.selR);
        x.pairs[x.selL!] = x.selR!;
        x.selL = x.selR = null;
      }
    });
  }

  List<Widget> _matching(BuildContext context, Json q, Answer x) {
    final p = context.p;
    final o = (q['options_${context.app.lang}'] ?? q['options_tj']) as Json;
    final correct = (q['correct'] as List).cast<int>();
    final byRight = {for (final e in x.pairs.entries) e.value: e.key};

    Widget item(bool isL, int k, String text) {
      final l = isL ? (x.pairs.containsKey(k) ? k : null) : byRight[k];
      final sel = isL ? x.selL == k : x.selR == k;
      final pairOk = l != null && x.pairs[l] == correct[l];
      final c = x.done ? (l == null ? null : (pairOk ? p.ok : p.bad)) : (l == null ? null : _pairColors[l]);
      final badge = isL ? (x.pairs[k] == null ? null : '${x.pairs[k]! + 1}') : (l == null ? null : _letters[l]);
      return Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Material(
          color: sel ? p.tints[0] : (c == null ? p.card : c.withValues(alpha: .13)),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(13), side: BorderSide(color: sel ? p.acc : (c ?? p.line), width: sel || c != null ? 2 : 1.2)),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: x.done ? null : () => _tap(x, isL, k),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 54),
              child: Padding(
                padding: const EdgeInsets.all(10),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Text(isL ? _letters[k] : '${k + 1}', style: sans(14, p.mut, w: 800, height: 1.2)),
                    if (badge != null) ...[
                      const SizedBox(width: 6),
                      Container(
                          padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                          decoration: BoxDecoration(color: c, borderRadius: BorderRadius.circular(99)),
                          child: Text(badge, style: sans(12, x.done ? p.card : Colors.white, w: 800, height: 1.2))),
                    ],
                  ]),
                  const SizedBox(height: 3),
                  Text(text, style: sans(15, p.ink, w: 600, height: 1.35)),
                ]),
              ),
            ),
          ),
        ),
      );
    }

    return [
      if (!x.done)
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: Text(context.tr('Ба банди чап пахш кунед, баъд ба банди мувофиқи рост.', 'Нажмите пункт слева, затем подходящий справа.'), style: sans(14.5, p.mut)),
        ),
      Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [for (final (k, s) in (o['left'] as List).indexed) item(true, k, '$s')])),
        const SizedBox(width: 10),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [for (final (k, s) in (o['right'] as List).indexed) item(false, k, '$s')])),
      ]),
      if (!x.done) ...[
        const SizedBox(height: 8),
        Btn(context.tr('Санҷидан', 'Проверить'), small: true,
            onTap: x.pairs.length == correct.length ? () => _answer([for (final (l, r) in correct.indexed) x.pairs[l] == r].every((v) => v)) : null),
      ],
    ];
  }

  Widget _result(BuildContext context) {
    final p = context.p, r = score / n;
    final stars = r >= .85 ? 3 : (r >= .6 ? 2 : (r >= .35 ? 1 : 0));
    return PageList(shell: false, children: [
      PaperCard(
        pad: 24,
        child: Column(children: [
          Text(context.tr('Натиҷа', 'Результат'), style: script(30, p.script)),
          const SizedBox(height: 10),
          Semantics(
            label: context.tr('$stars ситора аз 3', '$stars из 3 звёзд'),
            child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              for (var k = 0; k < 3; k++)
                TweenAnimationBuilder(
                    tween: Tween(begin: 0.0, end: 1.0), duration: Duration(milliseconds: 350 + 200 * k), curve: Curves.easeOutBack,
                    builder: (_, v, c) => Transform.scale(scale: v, child: c),
                    child: Icon(k < stars ? Icons.star_rounded : Icons.star_outline_rounded, size: k == 1 ? 74 : 56, color: k < stars ? const Color(0xFFE8A317) : p.line)),
            ]),
          ),
          const SizedBox(height: 10),
          Text('$score / $n', style: serif(50, p.ink)),
          const SizedBox(height: 8),
          Text(
              [
                context.tr('Лексияро аз нав хонед ва боз кӯшиш кунед.', 'Перечитайте лекцию и попробуйте ещё раз.'),
                context.tr('Бад нест. Лексияро такрор кунед.', 'Неплохо. Повторите лекцию.'),
                context.tr('Хуб! Хатоҳоро аз нав бинед.', 'Хорошо! Разберите ошибки.'),
                context.tr('Аъло! Офарин!', 'Отлично! Молодцы!'),
              ][stars],
              textAlign: TextAlign.center, style: sans(17, p.mut)),
          const SizedBox(height: 22),
          Btn(context.tr('Дидани ҷавобҳо', 'Посмотреть ответы'), onTap: () => setState(() {
                result = false;
                end = null;
                i = a.indexWhere((x) => x.done && !x.ok).clamp(0, n - 1);
              })),
          const SizedBox(height: 10),
          Btn(context.tr('Аз нав', 'Заново'), outline: true, onTap: () => setState(_reset)),
        ]),
      ),
    ]);
  }
}

class _Dots extends StatelessWidget {
  const _Dots({required this.a, required this.i, required this.onTap});
  final List<Answer> a;
  final int i;
  final ValueChanged<int> onTap;
  @override
  Widget build(BuildContext context) {
    final p = context.p;
    return Wrap(spacing: 4, runSpacing: 4, children: [
      for (final (k, x) in a.indexed)
        Semantics(
          button: true, label: context.tr('Саволи ${k + 1}', 'Вопрос ${k + 1}'), excludeSemantics: true,
          child: GestureDetector(
            onTap: () => onTap(k),
            behavior: HitTestBehavior.opaque,
            child: Padding(
              padding: const EdgeInsets.all(2),
              child: Container(
                width: 36, height: 36, alignment: Alignment.center,
                decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: x.done ? (x.ok ? p.okBg : p.badBg) : p.card,
                    border: Border.all(color: k == i ? p.ink : (x.done ? (x.ok ? p.ok : p.bad) : p.line), width: k == i ? 2 : 1)),
                child: Text('${k + 1}', style: sans(13.5, x.done ? (x.ok ? p.ok : p.bad) : p.mut, w: 600, height: 1)),
              ),
            ),
          ),
        ),
    ]);
  }
}
