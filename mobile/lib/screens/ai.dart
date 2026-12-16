import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../recorder.dart';
import '../state.dart';
import '../theme.dart';
import '../voice.dart';
import '../widgets.dart';
import 'login.dart';

class _Msg {
  _Msg(this.me, this.text);
  final bool me;
  String text;
}

/// Муаллими AI: ҷавоб бо ҷараён (/api/ai/chat), овоз, саволи овозӣ.
class AiScreen extends StatefulWidget {
  const AiScreen({super.key});
  @override
  State<AiScreen> createState() => _AiScreenState();
}

// Суҳбат то пӯшидани барнома мемонад
final _history = <_Msg>[];

class _AiScreenState extends State<AiScreen> {
  final input = TextEditingController(), sc = ScrollController();
  late final TeacherVoice voice = TeacherVoice(context.appRead.api)..addListener(_redraw);
  final rec = VoiceRecorder();
  StreamSubscription<String>? sub;
  Json? status;
  Object? error;
  bool busy = false, recording = false, hearing = false;
  Timer? recLimit;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _status());
  }

  void _redraw() {
    if (mounted) setState(() {});
  }

  Future<void> _status() async {
    try {
      final s = await context.appRead.api.get('/api/ai/status') as Json;
      if (mounted) {
        setState(() {
          status = s;
          error = null;
        });
      }
    } catch (e) {
      if (mounted) setState(() => error = e);
    }
  }

  @override
  void dispose() {
    sub?.cancel();
    recLimit?.cancel();
    voice.removeListener(_redraw);
    voice.dispose();
    rec.dispose();
    input.dispose();
    sc.dispose();
    super.dispose();
  }

  void _down() => WidgetsBinding.instance.addPostFrameCallback((_) {
        if (sc.hasClients) sc.jumpTo(sc.position.maxScrollExtent);
      });

  void _send(String raw, {bool aloud = false}) {
    final q = raw.trim();
    if (q.isEmpty || busy) return;
    final app = context.appRead;
    voice.stop();
    input.clear();
    final a = _Msg(false, '');
    setState(() {
      error = null;
      busy = true;
      _history.add(_Msg(true, q.length > 2000 ? q.substring(0, 2000) : q));
    });
    _down();
    final body = {
      'messages': [for (final m in _history.skip(_history.length > 15 ? _history.length - 15 : 0)) {'role': m.me ? 'user' : 'assistant', 'content': m.text}],
      'subject': app.subject,
      'lang': app.lang,
      'context': 'Барномаи мобилӣ',
    };
    void end(Object? e) {
      if (!mounted) return;
      setState(() {
        busy = false;
        if (a.text.trim().isEmpty) {
          // Савол дар майдон мемонад, то аз нав фиристодан осон бошад
          _history.remove(a);
          _history.removeLast();
          input.text = q;
          error = e ?? ApiError(0, 'empty');
        }
      });
      if (a.text.trim().isNotEmpty && aloud && app.lang == 'tj') voice.speak(a, a.text);
    }

    sub = app.api.chat(body).listen((s) {
      if (a.text.isEmpty) _history.add(a);
      setState(() => a.text += s);
      // Агар хонанда боло рафта бошад, намекашем
      if (sc.hasClients && sc.position.maxScrollExtent - sc.offset < 160) _down();
    }, onError: end, onDone: () => end(null), cancelOnError: true);
  }

  Future<void> _mic() async {
    if (recording) return _micStop();
    await voice.stop();
    HapticFeedback.mediumImpact();
    var ok = false;
    try {
      ok = await rec.start();
    } catch (e) {
      debugPrint('mic: $e');
    }
    if (!mounted) return;
    if (!ok) return toast(context, context.tr('Ба микрофон иҷозат диҳед.', 'Разрешите доступ к микрофону.'));
    setState(() => recording = true);
    recLimit = Timer(const Duration(seconds: 45), _micStop);
  }

  Future<void> _micStop() async {
    recLimit?.cancel();
    if (!recording) return;
    final app = context.appRead;
    setState(() {
      recording = false;
      hearing = true;
    });
    String text = '';
    Object? err;
    try {
      final a = await rec.stop();
      if (a != null) text = await app.api.voice(a.$1, a.$2, app.lang);
    } catch (e) {
      err = e;
    }
    if (!mounted) return;
    setState(() => hearing = false);
    if (text.trim().isEmpty) {
      return toast(context, err is ApiError && err.offline ? errText(context, err) : context.tr('Овоз фаҳмо нашуд. Боз гӯед.', 'Не расслышал. Повторите.'));
    }
    _send(text, aloud: true);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app, phys = app.isPhys;
    final tips = phys
        ? [context.tr('Чаро ҷисмҳо якхела меафтанд?', 'Почему тела падают одинаково?'), context.tr('Қонуни Омро шарҳ деҳ', 'Объясни закон Ома')]
        : [context.tr('Чаро метан тетраэдр аст?', 'Почему метан — тетраэдр?'), context.tr('Мол чист?', 'Что такое моль?')];
    final on = status?['enabled'] == true, canHear = status?['voice'] == true, canSpeak = status?['tts'] == true && app.lang == 'tj';
    final label = error != null && status == null
        ? context.tr('Офлайн', 'Офлайн')
        : status == null ? '…' : on ? context.tr('Онлайн', 'Онлайн') : context.tr('Хомӯш', 'Выключен');
    return SubPage(
      title: context.tr('Муаллими AI', 'AI-учитель'),
      trailing: Row(mainAxisSize: MainAxisSize.min, children: [
        Tag(label, bg: on ? p.okBg : null, fg: on ? p.ok : null),
        if (_history.isNotEmpty && !busy)
          IconButton(
              tooltip: context.tr('Суҳбати нав', 'Новый разговор'),
              onPressed: () {
                voice.stop();
                setState(_history.clear);
              },
              icon: Icon(Icons.delete_outline_rounded, color: p.mut)),
      ]),
      bottom: SafeArea(
        top: false,
        child: Center(
          heightFactor: 1,
          child: Container(
            constraints: const BoxConstraints(maxWidth: 660),
            padding: const EdgeInsets.fromLTRB(14, 6, 14, 12),
            child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
              Expanded(
                child: TextField(
                  controller: input, minLines: 1, maxLines: 4, textInputAction: TextInputAction.send, onSubmitted: _send, style: sans(16.5, p.ink),
                  enabled: !recording && !hearing,
                  decoration: InputDecoration(
                    hintText: recording
                        ? context.tr('Гӯш мекунам…', 'Слушаю…')
                        : hearing ? context.tr('Мефаҳмам…', 'Распознаю…') : context.tr('Саволи худро нависед…', 'Напишите вопрос…'),
                    hintStyle: sans(16.5, recording ? p.bad : p.mut),
                    filled: true, fillColor: p.card, contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 15),
                    disabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(18), borderSide: BorderSide(color: recording ? p.bad : p.line)),
                    enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(18), borderSide: BorderSide(color: p.line)),
                    focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(18), borderSide: BorderSide(color: p.acc, width: 2)),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              if (canHear)
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: IconButton.filled(
                      tooltip: recording ? context.tr('Тамом', 'Готово') : context.tr('Саволро гӯед', 'Спросить голосом'),
                      onPressed: busy || hearing ? null : _mic,
                      style: IconButton.styleFrom(backgroundColor: recording ? p.bad : p.tints[0], foregroundColor: recording ? p.card : p.tintInks[0], fixedSize: const Size(52, 52)),
                      icon: Icon(recording ? Icons.stop_rounded : Icons.mic_rounded)),
                ),
              IconButton.filled(
                  tooltip: context.tr('Фиристодан', 'Отправить'), onPressed: busy || recording || hearing ? null : () => _send(input.text),
                  style: IconButton.styleFrom(backgroundColor: p.acc, foregroundColor: p.onAcc, fixedSize: const Size(52, 52)), icon: const Icon(Icons.arrow_upward_rounded)),
            ]),
          ),
        ),
      ),
      child: PageList(shell: false, controller: sc, children: [
        Row(children: [
          AnimatedContainer(
              duration: const Duration(milliseconds: 300),
              padding: EdgeInsets.all(voice.speaking != null ? 1 : 3), // андоза ҳамон мемонад
              decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: voice.speaking != null ? p.ok : p.acc, width: voice.speaking != null ? 4 : 2)),
              child: const CircleAvatar(radius: 34, backgroundImage: AssetImage('assets/img/teacher.jpg'))),
          const SizedBox(width: 16),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(context.tr('Муаллими AI', 'AI-учитель'), style: serif(27, p.ink)),
              Text(context.tr('Устоди шахсии химия ва физика', 'Личный учитель химии и физики'), style: sans(15, p.mut)),
            ]),
          ),
        ]),
        const SizedBox(height: 20),
        _bubble(context, Text(context.tr('Салом! Ман саволҳои химия ва физикаро қадам ба қадам шарҳ медиҳам.', 'Здравствуйте! Я объясняю вопросы по химии и физике шаг за шагом.'), style: sans(16.5, p.ink, height: 1.5))),
        if (_history.isEmpty)
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final s in tips)
              ActionChip(
                  label: Text(s, style: sans(15, p.ink, w: 600)), onPressed: () => _send(s), backgroundColor: p.tints[0],
                  side: BorderSide.none, padding: const EdgeInsets.all(10), shape: const StadiumBorder()),
          ]),
        for (final m in _history)
          if (m.me)
            _bubble(context, Text(m.text, style: sans(16.5, Colors.white, height: 1.5)), me: true)
          else
            _bubble(
                context,
                Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  AiText(m.text),
                  if (canSpeak && !(busy && m == _history.last))
                    TextButton.icon(
                      onPressed: () => voice.speaking == m ? voice.stop() : voice.speak(m, m.text),
                      style: TextButton.styleFrom(foregroundColor: p.acc, padding: const EdgeInsets.symmetric(horizontal: 6)),
                      icon: Icon(voice.speaking == m ? Icons.stop_rounded : Icons.volume_up_rounded, size: 21),
                      label: Text(voice.speaking == m ? context.tr('Бас', 'Стоп') : context.tr('Гӯш кардан', 'Слушать'), style: sans(14.5, p.acc, w: 600)),
                    ),
                ])),
        if (busy && _history.last.me) _bubble(context, Text(context.tr('Фикр мекунам…', 'Думаю…'), style: sans(16.5, p.mut))),
        if (error != null)
          _bubble(context, Text(errText(context, error!), style: sans(16, p.bad, w: 600))),
        const SizedBox(height: 8),
      ]),
    );
  }

  Widget _bubble(BuildContext context, Widget child, {bool me = false}) {
    final p = context.p;
    return Align(
      alignment: me ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).width.clamp(0, 680) * .86),
        margin: const EdgeInsets.only(bottom: 10),
        padding: const EdgeInsets.all(15),
        decoration: BoxDecoration(
            gradient: me ? Pal.grad : null, color: me ? null : p.card, border: me ? null : Border.all(color: p.line),
            borderRadius: BorderRadius.circular(18).copyWith(bottomRight: me ? const Radius.circular(5) : null, bottomLeft: me ? null : const Radius.circular(5))),
        child: child,
      ),
    );
  }
}

/// Markdown-и соддаи муаллим: ### сарлавҳа, **ғафс**, `формула`, рӯйхат, «Ҷавоб: …».
class AiText extends StatelessWidget {
  const AiText(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) {
    final p = context.p;
    final st = sans(16.5, p.ink, height: 1.55);
    List<InlineSpan> inline(String s) {
      final out = <InlineSpan>[];
      var at = 0;
      for (final m in RegExp(r'\*\*(.+?)\*\*|`([^`]+)`').allMatches(s)) {
        out.add(TextSpan(text: s.substring(at, m.start)));
        out.add(m[1] != null
            ? TextSpan(text: m[1], style: const TextStyle(fontWeight: FontWeight.w800))
            : TextSpan(text: m[2], style: TextStyle(fontWeight: FontWeight.w600, color: p.acc)));
        at = m.end;
      }
      out.add(TextSpan(text: s.substring(at).replaceAll('**', '').replaceAll('`', '')));
      return out;
    }

    final rows = <Widget>[];
    for (final raw in text.split('\n')) {
      final l = raw.trim();
      if (l.isEmpty) continue;
      final h = RegExp(r'^#{1,6}\s*(.+)$').firstMatch(l), f = RegExp(r'^`([^`]+)`$').firstMatch(l);
      final li = RegExp(r'^[•\-*]\s+(.+)$').firstMatch(l), ans = RegExp(r'^\**(Ҷавоб|Ответ)\**\s*:').hasMatch(l);
      Widget box(Widget c, Color bg) => Container(
          width: double.infinity, padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 10),
          decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(11)), child: c);
      rows.add(Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: h != null
            ? Text(h[1]!.replaceAll('**', ''), style: sans(15, p.script, w: 800))
            : f != null
                ? box(Text(f[1]!, style: sans(16.5, p.ink, w: 600, height: 1.4)), p.soft)
                : ans
                    ? box(Text.rich(TextSpan(style: st.copyWith(fontWeight: FontWeight.w600), children: inline(l))), p.okBg)
                    : li != null
                        ? Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Text('•  ', style: st.copyWith(color: p.acc)),
                            Expanded(child: Text.rich(TextSpan(style: st, children: inline(li[1]!)))),
                          ])
                        : Text.rich(TextSpan(style: st, children: inline(l))),
      ));
    }
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: rows);
  }
}
