import 'package:flutter/material.dart';

import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'login.dart';

String num1(dynamic v) => '${v ?? 0}'.replaceAll('.', ',');

const _ava = [Color(0xFF4338CA), Color(0xFF2F7A55), Color(0xFFB4532A), Color(0xFFA5731B), Color(0xFF3A5FC4), Color(0xFF7A3F9A), Color(0xFF2F8A8A), Color(0xFFB03A5B)];

class RatingScreen extends StatefulWidget {
  const RatingScreen({super.key});
  @override
  State<RatingScreen> createState() => _RatingScreenState();
}

class _RatingScreenState extends State<RatingScreen> {
  String period = 'all', subject = 'all';
  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app;
    return PageList(onRefresh: () async => setState(() => _n++), children: [
      Head(context.tr('Мусобиқаи доимӣ', 'Постоянное соревнование'), context.tr('Рейтинг', 'Рейтинг'), size: 38,
          lead: context.tr('Хол аз натиҷаҳои беҳтарини тестҳо ва олимпиадаҳо ҷамъ мешавад.', 'Баллы складываются из лучших результатов тестов и олимпиад.')),
      const SizedBox(height: 20),
      if (!app.loggedIn)
        LoginCard(context.tr('Ворид шавед, то ҷои худро дар байни ҳамаи хонандагон бинед. Холҳои ҷамъкардаатон гум намешаванд.',
            'Войдите, чтобы увидеть своё место среди всех учеников. Набранные баллы не пропадут.'))
      else ...[
        Seg(value: period, onChanged: (v) => setState(() => period = v), items: {'all': context.tr('Ҳамаи вақт', 'Всё время'), 'week': context.tr('Ин ҳафта', 'Неделя')}),
        const SizedBox(height: 10),
        Seg(value: subject, onChanged: (v) => setState(() => subject = v), items: {
          'all': context.tr('Ҳарду', 'Оба'), 'chem': context.tr('Химия', 'Химия'), 'phys': context.tr('Физика', 'Физика'),
        }),
        const SizedBox(height: 18),
        Remote<Json>(
          key: ValueKey('$period$subject$_n${app.user!['id']}'),
          load: () async {
            await app.sync(); // холҳои нав аввал ба сервер
            return await app.api.get('/api/rating?period=$period&subject=$subject') as Json;
          },
          builder: (context, d, _) {
            final me = d['me'] as Json?, top = (d['top'] as List).cast<Json>();
            return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Container(
                padding: const EdgeInsets.all(22),
                decoration: BoxDecoration(gradient: Pal.grad, borderRadius: BorderRadius.circular(24)),
                child: me == null
                    ? Text(
                        app.isStaff
                            ? context.tr('Муаллимон ва админҳо дар рейтинг иштирок намекунанд.', 'Учителя и админы в рейтинге не участвуют.')
                            : context.tr('Шумо ҳанӯз дар рейтинг нестед. Тестеро ҳал кунед, то хол гиред.', 'Вас пока нет в рейтинге. Решите тест, чтобы получить баллы.'),
                        style: sans(16.5, Colors.white, w: 600))
                    : Row(children: [
                        Expanded(
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Text(context.tr('Ҷои шумо', 'Ваше место'), style: script(25, Colors.white)),
                            Text('${me['place']}', style: serif(54, Colors.white)),
                            Text(context.tr('аз ${d['count']}', 'из ${d['count']}'), style: sans(15, Colors.white)),
                          ]),
                        ),
                        Column(children: [Text(num1(me['points']), style: serif(34, Colors.white)), Text(context.tr('хол', 'баллов'), style: sans(15, Colors.white))]),
                      ]),
              ),
              const SizedBox(height: 16),
              if (top.isEmpty)
                Padding(padding: const EdgeInsets.all(24), child: Text(context.tr('Ҳанӯз касе хол нагирифтааст.', 'Пока никто не набрал баллов.'), textAlign: TextAlign.center, style: sans(16, p.mut)))
              else
                PaperCard(
                  pad: 0,
                  child: Column(children: [
                    for (final x in top)
                      Container(
                        color: x['me'] == true ? p.tints[0] : null,
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                        child: Row(children: [
                          SizedBox(
                              width: 36,
                              child: (x['place'] as int) <= 3
                                  ? Icon(Icons.emoji_events_rounded, color: const [Color(0xFFE0A526), Color(0xFF97A1B0), Color(0xFFB87333)][(x['place'] as int) - 1], semanticLabel: '${x['place']}')
                                  : Text('${x['place']}', style: sans(16, p.mut, w: 800))),
                          CircleAvatar(radius: 18, backgroundColor: _ava[(x['uid'] as int) % _ava.length],
                              child: Text('${x['name']}'.characters.first.toUpperCase(), style: sans(15, Colors.white, w: 800, height: 1))),
                          const SizedBox(width: 12),
                          Expanded(child: Text(x['me'] == true ? '${x['name']} (${context.tr('шумо', 'вы')})' : '${x['name']}', style: sans(16, p.ink, w: 600, height: 1.3))),
                          const SizedBox(width: 8),
                          Text(num1(x['points']), style: sans(16.5, p.ink, w: 800)),
                        ]),
                      ),
                  ]),
                ),
            ]);
          },
        ),
      ],
      const SizedBox(height: 16),
      PaperCard(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(context.tr('Хол чӣ тавр ҳисоб мешавад?', 'Как считаются баллы?'), style: sans(17, p.ink, w: 800)),
          const SizedBox(height: 6),
          Text(
              period == 'week'
                  ? context.tr('Ҷавобҳои дуруст дар 7 рӯзи охир + 5 × холҳои олимпиадаҳои ҳамин рӯзҳо.', 'Верные ответы за последние 7 дней + 5 × баллы олимпиад за эти дни.')
                  : context.tr('Натиҷаи беҳтарини ҳар тест + 5 × холҳои олимпиадаҳо.', 'Лучший результат каждого теста + 5 × баллы олимпиад.'),
              style: sans(15.5, p.mut, height: 1.55)),
        ]),
      ),
    ]);
  }

  int _n = 0;
}
