import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';

import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'login.dart';
import 'quiz.dart';
import 'rating.dart' show num1;

String when(int ms) {
  final d = DateTime.fromMillisecondsSinceEpoch(ms);
  String z(int v) => v.toString().padLeft(2, '0');
  return '${z(d.day)}.${z(d.month)} · ${z(d.hour)}:${z(d.minute)}';
}

String clock(Duration d) => '${d.inMinutes}:${(d.inSeconds % 60).toString().padLeft(2, '0')}';

Future<void> openSite(BuildContext context, String path) async {
  final ok = await launchUrl(context.appRead.api.uri(path), mode: LaunchMode.externalApplication).catchError((_) => false);
  if (!ok && context.mounted) toast(context, context.tr('Браузер кушода нашуд.', 'Не удалось открыть браузер.'));
}

class OlympiadScreen extends StatefulWidget {
  const OlympiadScreen({super.key});
  @override
  State<OlympiadScreen> createState() => _OlympiadScreenState();
}

class _OlympiadScreenState extends State<OlympiadScreen> {
  int count = 10, module = 0, _n = 0;

  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app, sub = app.subj();
    return PageList(onRefresh: () async => setState(() => _n++), children: [
      Head(context.tr('Мусобиқа', 'Соревнование'), context.tr('Олимпиадаҳо', 'Олимпиады'), size: 38,
          lead: context.tr('Муаллим олимпиада эълон мекунад — ҳамаи хонандагон дар як вақт ба ҳамон саволҳо ҷавоб медиҳанд.',
              'Учитель объявляет олимпиаду — все ученики одновременно отвечают на одни и те же вопросы.')),
      const SizedBox(height: 20),
      if (!app.loggedIn)
        LoginCard(context.tr('Барои иштирок дар олимпиада ворид шавед.', 'Войдите, чтобы участвовать в олимпиаде.'))
      else
        Remote<List<Json>>(
          key: ValueKey('$_n${app.user!['id']}'),
          load: () async => ((await app.api.get('/api/olympiads')) as List).cast<Json>(),
          builder: (context, list, reload) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            if (list.isEmpty)
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(color: p.soft, borderRadius: BorderRadius.circular(18)),
                child: Text(context.tr('Ҳоло олимпиада нест.', 'Сейчас олимпиад нет.'), textAlign: TextAlign.center, style: sans(16, p.mut)),
              ),
            for (final o in list) Padding(padding: const EdgeInsets.only(bottom: 12), child: _OlyCard(o, reload)),
            if (app.isStaff) ...[
              const SizedBox(height: 4),
              Btn(context.tr('Олимпиада эълон кардан (дар сайт)', 'Объявить олимпиаду (на сайте)'), outline: true, small: true, icon: Icons.open_in_new_rounded,
                  onTap: () => openSite(context, '/olympiad')),
            ],
          ]),
        ),
      const SizedBox(height: 32),
      Head(context.tr('Машқ', 'Тренировка'), context.tr('Олимпиадаи санҷишӣ', 'Пробная олимпиада'), size: 29,
          lead: context.tr('Саволҳои тасодуфӣ бо таймер: барои ҳар савол як дақиқа. Бе интернет ҳам кор мекунад.', 'Случайные вопросы с таймером: одна минута на вопрос. Работает и без интернета.')),
      const SizedBox(height: 16),
      PaperCard(
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text(context.tr('Шумораи саволҳо', 'Число вопросов'), style: sans(15, p.mut, w: 600)),
          const SizedBox(height: 8),
          Seg(value: count, onChanged: (v) => setState(() => count = v), items: const {10: '10', 20: '20', 30: '30'}),
          const SizedBox(height: 18),
          Text(context.tr('Модул', 'Модуль'), style: sans(15, p.mut, w: 600)),
          const SizedBox(height: 8),
          Seg(value: module, onChanged: (v) => setState(() => module = v), items: {0: '1–5', for (var i = 1; i <= 5; i++) i: '$i'}),
          if (module > 0) Padding(padding: const EdgeInsets.only(top: 8), child: Text(context.pick(sub.modules[module - 1], 'title'), style: sans(14.5, p.mut))),
          const SizedBox(height: 22),
          Btn(context.tr('Оғоз · $count дақиқа', 'Начать · $count мин'), icon: Icons.timer_outlined, onTap: () {
            final bank = [for (final d in sub.days) if (module == 0 || d.module == module) ...d.questions]..shuffle(Random());
            open(context, QuizScreen(
                title: context.tr('Олимпиадаи санҷишӣ', 'Пробная олимпиада'), subject: app.subject,
                questions: bank.take(count).toList(), limit: Duration(minutes: count)));
          }),
        ]),
      ),
    ]);
  }
}

class _OlyCard extends StatelessWidget {
  const _OlyCard(this.o, this.reload);
  final Json o;
  final Future<void> Function() reload;

  Future<void> _start(BuildContext context) async {
    final app = context.appRead, mine = o['mine'] as Json?;
    if (o['proctor'] == true) {
      // Назорат (рӯй, таб, нусхабардорӣ) дар саҳифаи сайт иҷро мешавад
      final yes = await _sheet(context, [
        context.tr('Ин олимпиада бо назорати камера мегузарад.', 'Эта олимпиада проходит с контролем через камеру.'),
        context.tr('Он дар браузер кушода мешавад. Дар он ҷо бо ҳамин логин ворид шавед ва ба камера иҷозат диҳед.', 'Она откроется в браузере. Войдите там с тем же логином и разрешите камеру.'),
      ], context.tr('Дар браузер кушодан', 'Открыть в браузере'));
      if (yes && context.mounted) await openSite(context, '/olympiad/${o['id']}');
      return;
    }
    if (mine == null) {
      final yes = await _sheet(context, [
        context.tr('${o['count']} савол, ${o['minutes']} дақиқа. Таймер пас аз «Оғоз» сар мешавад.', 'Вопросов: ${o['count']}, минут: ${o['minutes']}. Таймер начнётся после «Начать».'),
        context.tr('Танҳо як кӯшиш. Ҷавобҳо худкор нигоҳ дошта мешаванд.', 'Только одна попытка. Ответы сохраняются автоматически.'),
        if ((o['open'] as int) > 0) context.tr('${o['open']} савол кушода аст: онро пас аз фиристодан AI месанҷад.', 'Открытых вопросов: ${o['open']}. После отправки их проверит AI.'),
        context.tr('Ҷавобҳои дуруст пас аз анҷоми олимпиада нишон дода мешаванд.', 'Верные ответы покажут после окончания олимпиады.'),
      ], context.tr('Оғоз', 'Начать'));
      if (!yes || !context.mounted) return;
    }
    try {
      final s = await app.api.post('/api/olympiads/${o['id']}/start') as Json;
      if (!context.mounted) return;
      await open(context, OlyPlayScreen(o: o, start: s));
    } catch (e) {
      if (context.mounted) toast(context, errText(context, e));
    }
    await reload();
  }

  Future<bool> _sheet(BuildContext context, List<String> rules, String go) async {
    final p = context.p;
    return await showModalBottomSheet<bool>(
          context: context,
          isScrollControlled: true,
          backgroundColor: p.card,
          builder: (c) => SafeArea(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(22, 22, 22, 18),
              child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Text('${o['title']}', style: serif(25, p.ink)),
                const SizedBox(height: 14),
                for (final r in rules)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Icon(Icons.check_circle_outline_rounded, size: 21, color: p.acc),
                      const SizedBox(width: 10),
                      Expanded(child: Text(r, style: sans(16, p.ink))),
                    ]),
                  ),
                const SizedBox(height: 10),
                Btn(go, onTap: () => Navigator.pop(c, true)),
              ]),
            ),
          ),
        ) ??
        false;
  }

  @override
  Widget build(BuildContext context) {
    final p = context.p, mine = o['mine'] as Json?, st = o['status'], done = mine?['submitted'] == true;
    final staff = context.app.isStaff;
    final results = done || staff || st == 'ended';
    return PaperCard(
      border: st == 'live' && !done ? p.acc : null,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(children: [
          Tag(
              switch (st) {
                'live' => context.tr('Ҳозир меравад', 'Идёт сейчас'),
                'soon' => context.tr('Ба зудӣ', 'Скоро'),
                _ => context.tr('Тамом шуд', 'Завершена'),
              },
              bg: st == 'live' ? p.okBg : null, fg: st == 'live' ? p.ok : p.mut),
          const SizedBox(width: 8),
          Tag(o['subject'] == 'phys' ? context.tr('Физика', 'Физика') : context.tr('Химия', 'Химия'), bg: p.tints[0], fg: p.tintInks[0]),
          const Spacer(),
          if (o['proctor'] == true) Icon(Icons.videocam_outlined, color: p.mut, semanticLabel: context.tr('бо камера', 'с камерой')),
        ]),
        const SizedBox(height: 10),
        Text('${o['title']}', style: serif(22, p.ink)),
        const SizedBox(height: 6),
        Text(
            '${context.tr('${o['count']} савол · ${o['minutes']} дақиқа', 'Вопросов: ${o['count']} · ${o['minutes']} мин')}\n'
            '${when(o['starts_at'] as int)} — ${when(o['ends_at'] as int)}\n'
            '${context.tr('Муаллим', 'Учитель')}: ${o['author']} · ${context.tr('Иштирокчиён', 'Участников')}: ${o['participants']}',
            style: sans(14.5, p.mut, height: 1.6)),
        if (done) ...[
          const SizedBox(height: 8),
          Text('${context.tr('Натиҷаи шумо', 'Ваш результат')}: ${num1(mine!['score'])} / ${num1(o['total'])}', style: sans(16, p.ok, w: 800)),
        ],
        if (st == 'live' && !done) ...[
          const SizedBox(height: 14),
          Btn(mine != null ? context.tr('Идома додан', 'Продолжить') : context.tr('Иштирок кардан', 'Участвовать'), small: true, onTap: () => _start(context)),
        ],
        if (results) ...[
          const SizedBox(height: 10),
          Btn(context.tr('Натиҷаҳо', 'Результаты'), outline: true, small: true, onTap: () => open(context, OlyResultScreen(id: o['id'] as int, title: '${o['title']}'))),
        ],
      ]),
    );
  }
}

/// Иштирок: ҷавобҳо дар роҳ нигоҳ дошта мешаванд, ҷавоби дуруст то анҷом пинҳон аст.
class OlyPlayScreen extends StatefulWidget {
  const OlyPlayScreen({super.key, required this.o, required this.start});
  final Json o, start;
  @override
  State<OlyPlayScreen> createState() => _OlyPlayScreenState();
}

class _OlyPlayScreenState extends State<OlyPlayScreen> {
  late final qs = (widget.start['questions'] as List).cast<Json>();
  late final List<dynamic> ans;
  late final DateTime end;
  final text = TextEditingController(), sc = ScrollController();
  Timer? tick, saver;
  int k = 0;
  bool sending = false, unsaved = false, saveFailed = false;

  String get _url => '/api/olympiads/${widget.o['id']}';
  Duration get left {
    final d = end.difference(DateTime.now());
    return d.isNegative ? Duration.zero : d;
  }

  @override
  void initState() {
    super.initState();
    final saved = widget.start['saved'] as List?;
    ans = List<dynamic>.filled(qs.length, null);
    for (var i = 0; i < ans.length && i < (saved?.length ?? 0); i++) {
      ans[i] = saved![i];
    }
    // Соати телефон метавонад нодуруст бошад: вақти боқимонда аз рӯи соати сервер
    end = DateTime.now().add(Duration(milliseconds: (widget.start['deadline'] as int) - (widget.start['now'] as int)));
    _show(0);
    tick = Timer.periodic(const Duration(seconds: 1), (_) {
      if (left == Duration.zero) {
        if (!sending) _submit(auto: true);
      } else {
        setState(() {});
      }
    });
  }

  @override
  void dispose() {
    tick?.cancel();
    saver?.cancel();
    text.dispose();
    sc.dispose();
    super.dispose();
  }

  void _show(int i) {
    k = i;
    final v = ans[qs[i]['i'] as int];
    text.text = v is String ? v : '';
    if (sc.hasClients) sc.jumpTo(0);
  }

  void _set(dynamic v) {
    ans[qs[k]['i'] as int] = v;
    unsaved = true;
    saver?.cancel();
    saver = Timer(const Duration(milliseconds: 900), _save);
  }

  Future<void> _save() async {
    if (!unsaved || sending) return;
    unsaved = false;
    final api = context.appRead.api;
    try {
      await api.post('$_url/save', {'answers': ans});
      if (mounted && saveFailed) setState(() => saveFailed = false);
    } on ApiError catch (e) {
      if (!mounted) return;
      if (e.offline) {
        unsaved = true;
        setState(() => saveFailed = true);
        saver = Timer(const Duration(seconds: 5), _save);
      }
    }
  }

  Future<void> _submit({bool auto = false}) async {
    if (sending) return;
    if (!auto) {
      final open = ans.where((a) => a == null || a == '').length;
      final p = context.p;
      final yes = await showDialog<bool>(
        context: context,
        builder: (d) => AlertDialog(
          backgroundColor: p.card,
          title: Text(context.tr('Ҷавобҳоро мефиристед?', 'Отправить ответы?'), style: serif(22, p.ink)),
          content: Text(
              open > 0
                  ? context.tr('Ба $open савол ҷавоб надодаед. Баъд тағйир додан мумкин нест.', 'Без ответа вопросов: $open. Потом изменить нельзя.')
                  : context.tr('Баъд тағйир додан мумкин нест.', 'Потом изменить нельзя.'),
              style: sans(16, p.mut)),
          actions: [
            TextButton(onPressed: () => Navigator.pop(d, false), child: Text(context.tr('Идома додан', 'Продолжить'))),
            TextButton(onPressed: () => Navigator.pop(d, true), child: Text(context.tr('Фиристодан', 'Отправить'))),
          ],
        ),
      );
      if (yes != true || !mounted || sending) return;
    }
    saver?.cancel();
    setState(() => sending = true);
    final api = context.appRead.api;
    try {
      await api.post('$_url/submit', {'answers': ans});
    } on ApiError catch (e) {
      if (!mounted) return;
      if (e.offline) {
        // Ҷавобҳо дар экран мемонанд; пас аз вақт худкор боз кӯшиш мекунем
        setState(() => saveFailed = true);
        toast(context, errText(context, e));
        await Future<void>.delayed(const Duration(seconds: 4));
        if (mounted) setState(() => sending = false);
        return;
      }
      // 409: аллакай фиристода шудааст ё вақт тамом — ба натиҷа мегузарем
    }
    if (!mounted) return;
    tick?.cancel();
    Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => OlyResultScreen(id: widget.o['id'] as int, title: '${widget.o['title']}')));
  }

  @override
  Widget build(BuildContext context) {
    final p = context.p, q = qs[k], i = q['i'] as int, last = k == qs.length - 1, hurry = left.inSeconds < 60;
    return PopScope(
      onPopInvokedWithResult: (_, _) => _save(),
      child: SubPage(
        title: '${widget.o['title']}',
        trailing: Tag(clock(left), bg: hurry ? p.badBg : p.tints[0], fg: hurry ? p.bad : p.tintInks[0]),
        bottom: SafeArea(
          top: false,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
            child: Row(children: [
              Expanded(child: Btn(context.tr('Қаблӣ', 'Назад'), outline: true, small: true, onTap: k == 0 ? null : () => setState(() => _show(k - 1)))),
              const SizedBox(width: 10),
              Expanded(
                flex: 2,
                child: last
                    ? Btn(sending ? context.tr('Фиристода мешавад…', 'Отправляется…') : context.tr('Фиристодан', 'Отправить'), small: true, onTap: sending ? null : _submit)
                    : Btn(context.tr('Навбатӣ', 'Далее'), small: true, onTap: () => setState(() => _show(k + 1))),
              ),
            ]),
          ),
        ),
        child: PageList(shell: false, controller: sc, children: [
          Wrap(spacing: 4, runSpacing: 4, children: [
            for (final (n, x) in qs.indexed)
              Semantics(
                button: true, label: context.tr('Саволи ${n + 1}', 'Вопрос ${n + 1}'), excludeSemantics: true,
                child: GestureDetector(
                  onTap: () => setState(() => _show(n)),
                  child: Container(
                    width: 38, height: 38, margin: const EdgeInsets.all(1), alignment: Alignment.center,
                    decoration: BoxDecoration(
                        shape: BoxShape.circle, color: (ans[x['i'] as int] ?? '') == '' ? p.card : p.tints[0],
                        border: Border.all(color: n == k ? p.ink : p.line, width: n == k ? 2 : 1)),
                    child: Text('${n + 1}', style: sans(13.5, p.ink, w: 600, height: 1)),
                  ),
                ),
              ),
          ]),
          if (saveFailed)
            Padding(
                padding: const EdgeInsets.only(top: 10),
                child: Text(context.tr('Сервер дастрас нест — ҷавобҳо ҳанӯз нигоҳ дошта нашудаанд. Барномаро напӯшед.', 'Сервер недоступен — ответы ещё не сохранены. Не закрывайте приложение.'), style: sans(14.5, p.bad, w: 600))),
          const SizedBox(height: 14),
          PaperCard(
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Text(context.tr('Саволи ${k + 1} / ${qs.length}', 'Вопрос ${k + 1} / ${qs.length}'), style: script(26, p.script)),
              Text(context.tr('${num1(q['points'])} хол', 'Баллов: ${num1(q['points'])}'), style: sans(13.5, p.mut)),
              const SizedBox(height: 10),
              Text(context.pick(q, 'text'), style: sans(19, p.ink, w: 600, height: 1.5)),
              const SizedBox(height: 18),
              if (q['kind'] == 'open')
                TextField(
                  key: ValueKey(i), controller: text, minLines: 4, maxLines: 10, maxLength: 2000, style: sans(17, p.ink),
                  onChanged: (s) {
                    _set(s);
                    setState(() {});
                  },
                  decoration: InputDecoration(
                      hintText: context.tr('Ҷавоби худро нависед…', 'Напишите свой ответ…'), filled: true, fillColor: p.soft,
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: p.line))),
                )
              else
                for (final (n, s) in ((q['options_${context.app.lang}'] ?? q['options_tj']) as List).indexed)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Material(
                      color: ans[i] == n ? p.tints[0] : p.card,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15), side: BorderSide(color: ans[i] == n ? p.acc : p.line, width: ans[i] == n ? 2 : 1.5)),
                      clipBehavior: Clip.antiAlias,
                      child: InkWell(
                        onTap: () {
                          HapticFeedback.selectionClick();
                          setState(() => _set(n));
                        },
                        child: Padding(
                          padding: const EdgeInsets.all(15),
                          child: Row(children: [
                            Text('ABCD'[n], style: sans(16, ans[i] == n ? p.acc : p.mut, w: 800)),
                            const SizedBox(width: 14),
                            Expanded(child: Text('$s', style: sans(17, p.ink, w: 600, height: 1.4))),
                          ]),
                        ),
                      ),
                    ),
                  ),
            ]),
          ),
        ]),
      ),
    );
  }
}

/// Натиҷа: санҷиши AI, ҷадвали ғолибон ва таҳлили ҷавобҳо.
class OlyResultScreen extends StatefulWidget {
  const OlyResultScreen({super.key, required this.id, required this.title});
  final int id;
  final String title;
  @override
  State<OlyResultScreen> createState() => _OlyResultScreenState();
}

class _OlyResultScreenState extends State<OlyResultScreen> {
  bool grading = false;

  /// Ҷавобҳои кушодаро AI як-як месанҷад.
  Future<void> _grade(Future<void> Function() reload) async {
    if (grading) return;
    grading = true;
    final api = context.appRead.api;
    var tries = 0;
    while (mounted && tries < 5) {
      try {
        final g = await api.post('/api/olympiads/${widget.id}/grade-next', null, const Duration(seconds: 60)) as Json;
        tries = 0;
        if (mounted) await reload();
        if (g['done'] == true) break;
      } on ApiError {
        tries++; // банд аст ё шабака — каме интизор
        await Future<void>.delayed(const Duration(seconds: 2));
      }
    }
    grading = false;
  }

  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app;
    return SubPage(
      title: widget.title,
      child: PageList(shell: false, children: [
        Remote<Json>(
          load: () async => await app.api.get('/api/olympiads/${widget.id}/results') as Json,
          builder: (context, d, reload) {
            final my = d['my'] as Json?, o = d['olympiad'] as Json;
            final board = (d['board'] as List?)?.cast<Json>(), review = (d['review'] as List?)?.cast<Json>(), opens = (d['open'] as List).cast<Json>();
            final pending = (my?['pending'] ?? 0) as int;
            if (pending > 0) WidgetsBinding.instance.addPostFrameCallback((_) => _grade(reload));
            return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              if (my != null)
                Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(gradient: Pal.grad, borderRadius: BorderRadius.circular(24)),
                  child: Column(children: [
                    Text(context.tr('Натиҷаи шумо', 'Ваш результат'), style: script(27, Colors.white)),
                    Text('${num1(my['score'])} / ${num1(d['total'])}', style: serif(50, Colors.white)),
                    Text('${context.tr('Вақт', 'Время')}: ${clock(Duration(seconds: my['seconds'] as int))}', style: sans(15.5, Colors.white)),
                    if (pending > 0)
                      Padding(
                        padding: const EdgeInsets.only(top: 12),
                        child: Text(context.tr('AI ҷавобҳои кушодаро месанҷад… боқӣ: $pending', 'AI проверяет открытые ответы… осталось: $pending'), textAlign: TextAlign.center, style: sans(15.5, Colors.white, w: 600)),
                      ),
                    if (my['verdict'] == 'rejected')
                      Text(context.tr('Натиҷа аз ҷониби муаллим бекор карда шуд.', 'Результат отклонён учителем.'), style: sans(15.5, Colors.white, w: 800)),
                  ]),
                ),
              for (final g in opens)
                if (review == null && g['grade'] != null && '${(g['grade'] as Json)['feedback'] ?? ''}'.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.only(top: 10),
                    child: PaperCard(
                      child: Text('${context.tr('Саволи', 'Вопрос')} ${g['n']}: ${num1((g['grade'] as Json)['score'])} / ${num1((g['grade'] as Json)['max'])}\n${(g['grade'] as Json)['feedback']}', style: sans(15.5, p.ink)),
                    ),
                  ),
              const SizedBox(height: 22),
              Text(context.tr('Ҷадвали ғолибон', 'Таблица победителей'), style: serif(25, p.ink)),
              const SizedBox(height: 10),
              if (board == null)
                Text(context.tr('Ҷадвал пас аз анҷоми олимпиада (${when(o['ends_at'] as int)}) нишон дода мешавад.', 'Таблица появится после окончания олимпиады (${when(o['ends_at'] as int)}).'), style: sans(16, p.mut))
              else if (board.isEmpty)
                Text(context.tr('Ҳанӯз касе ҷавоб надодааст.', 'Пока никто не ответил.'), style: sans(16, p.mut))
              else
                PaperCard(
                  pad: 0,
                  child: Column(children: [
                    for (final x in board)
                      Container(
                        color: x['me'] == true ? p.tints[0] : null,
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
                        child: Row(children: [
                          SizedBox(width: 34, child: Text('${x['place']}', style: sans(16, p.acc, w: 800))),
                          Expanded(child: Text('${x['name']}', style: sans(16, p.ink, w: 600))),
                          Text(clock(Duration(seconds: x['seconds'] as int)), style: sans(14, p.mut)),
                          const SizedBox(width: 14),
                          Text(num1(x['score']), style: sans(17, p.ink, w: 800)),
                        ]),
                      ),
                  ]),
                ),
              if (review != null) ...[
                const SizedBox(height: 26),
                Text(context.tr('Таҳлили ҷавобҳо', 'Разбор ответов'), style: serif(25, p.ink)),
                const SizedBox(height: 10),
                for (final (n, q) in review.indexed) Padding(padding: const EdgeInsets.only(bottom: 10), child: _Review(n + 1, q)),
              ],
            ]);
          },
        ),
      ]),
    );
  }
}

class _Review extends StatelessWidget {
  const _Review(this.n, this.q);
  final int n;
  final Json q;
  @override
  Widget build(BuildContext context) {
    final p = context.p, isOpen = q['kind'] == 'open', mine = q['mine'], g = q['grade'] as Json?;
    final opts = (q['options_${context.app.lang}'] ?? q['options_tj']) as List?;
    final ok = isOpen ? (g != null && (g['score'] as num) >= (q['points'] as num)) : mine == q['correct'];
    final none = context.tr('ҷавоб нест', 'нет ответа');
    final yours = isOpen ? '${mine ?? none}' : (mine == null ? none : '${opts![mine as int]}');
    final right = isOpen ? '${q['reference']}' : '${opts![q['correct'] as int]}';
    final expl = context.pick(q, 'explanation');
    return PaperCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(ok ? Icons.check_circle_rounded : Icons.cancel_rounded, color: ok ? p.ok : p.bad),
          const SizedBox(width: 10),
          Expanded(child: Text('$n. ${context.pick(q, 'text')}', style: sans(16.5, p.ink, w: 600))),
        ]),
        const SizedBox(height: 8),
        Text('${context.tr('Ҷавоби шумо', 'Ваш ответ')}: $yours', style: sans(15.5, ok ? p.ok : p.bad)),
        if (!ok || isOpen) Text('${context.tr('Ҷавоби дуруст', 'Правильный ответ')}: $right', style: sans(15.5, p.ink, w: 600)),
        if (g != null) Text('${context.tr('Хол', 'Баллы')}: ${num1(g['score'])} / ${num1(g['max'])}. ${g['feedback'] ?? ''}', style: sans(15, p.mut)),
        if (expl.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 6), child: Text(expl, style: sans(15, p.mut))),
      ]),
    );
  }
}
