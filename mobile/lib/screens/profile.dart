import 'package:flutter/material.dart';

import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'login.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  Future<void> _logout(BuildContext context) async {
    final app = context.appRead, p = context.p;
    final yes = await showDialog<bool>(
      context: context,
      builder: (d) => AlertDialog(
        backgroundColor: p.card,
        title: Text(context.tr('Аз ҳисоб мебароед?', 'Выйти из аккаунта?'), style: serif(22, p.ink)),
        content: Text(context.tr('Пешрафти шумо дар сервер мемонад.', 'Ваш прогресс останется на сервере.'), style: sans(16, p.mut)),
        actions: [
          TextButton(onPressed: () => Navigator.pop(d, false), child: Text(context.tr('Бекор', 'Отмена'))),
          TextButton(onPressed: () => Navigator.pop(d, true), child: Text(context.tr('Баромадан', 'Выйти'))),
        ],
      ),
    );
    if (yes == true) await app.logout();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app;
    final (n, ok) = app.totals;
    final today = app.activity(DateTime.now()).$1;
    final named = app.name.isNotEmpty;
    return SubPage(
      title: context.tr('Профил', 'Профиль'),
      child: PageList(shell: false, children: [
        const SizedBox(height: 8),
        Row(children: [
          Container(
              width: 70, height: 70, alignment: Alignment.center,
              decoration: BoxDecoration(color: p.acc, shape: BoxShape.circle, border: Border.all(color: p.tints[0], width: 4)),
              child: named ? Text(app.name.characters.first.toUpperCase(), style: serif(30, p.onAcc)) : Icon(Icons.person_rounded, color: p.onAcc, size: 34)),
          const SizedBox(width: 16),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(context.tr('Профили ман', 'Мой профиль'), style: script(23, p.script)),
              Text(named ? app.name : context.tr('Меҳмон', 'Гость'), style: serif(28, p.ink)),
              if (named)
                Text(
                    '@${app.user!['login']} · ${switch (app.user!['role']) {
                      'admin' => context.tr('Админ', 'Админ'),
                      'teacher' => context.tr('Муаллим', 'Учитель'),
                      _ => context.tr('Хонанда', 'Ученик'),
                    }}',
                    style: sans(14.5, p.mut)),
            ]),
          ),
          if (named) IconButton(onPressed: () => _logout(context), tooltip: context.tr('Баромадан', 'Выйти'), icon: Icon(Icons.logout_rounded, color: p.acc)),
        ]),
        if (!named) ...[
          const SizedBox(height: 18),
          LoginCard(context.tr('Ворид шавед, то пешрафт дар сервер нигоҳ дошта шавад ва дар сайт ҳам бошад.', 'Войдите, чтобы прогресс сохранялся на сервере и был виден на сайте.')),
        ],
        const SizedBox(height: 22),
        Pair(
          Tile(tint: 0, label: context.tr('Имрӯз', 'Сегодня'), value: '$today', sub: context.tr('масъала ҳал шуд', 'задач решено')),
          Tile(tint: 1, label: context.tr('Силсила', 'Серия'), value: '${app.streak}', sub: context.tr('рӯз пай дар пай', 'дней подряд')),
        ),
        const SizedBox(height: 12),
        Pair(
          Tile(tint: 2, label: context.tr('Ҳамагӣ', 'Всего'), value: '$n', sub: context.tr('масъала ҳал шуд', 'задач решено')),
          Tile(tint: 4, label: context.tr('Дурустӣ', 'Точность'), value: n == 0 ? '—' : '${(100 * ok / n).round()}%', sub: context.tr('$ok аз $n дуруст', '$ok из $n верно')),
        ),
        const SizedBox(height: 18),
        PaperCard(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(context.tr('Фаъолият', 'Активность'), style: serif(22, p.ink)),
            Text(context.tr('Ҳар катак — як рӯз: ҳар қадар масъала зиёдтар, ҳамон қадар ториктар', 'Каждая клетка — день: чем больше задач, тем темнее'), style: sans(14, p.mut)),
            const SizedBox(height: 14),
            const _Heat(),
          ]),
        ),
        const SizedBox(height: 14),
        for (final s in const ['chem', 'phys'])
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Builder(builder: (context) {
              final st = app.stats(s);
              return PaperCard(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Expanded(child: Text(s == 'chem' ? context.tr('Химия', 'Химия') : context.tr('Физика', 'Физика'), style: serif(21, p.ink))),
                    Text('${st.ready}%', style: sans(16, p.acc, w: 800)),
                  ]),
                  const SizedBox(height: 10),
                  Bar(st.ready / 100),
                  const SizedBox(height: 10),
                  Text(
                      '${context.tr('Тестҳо', 'Тесты')}: ${st.tests} / ${st.total}  ·  ${context.tr('Холи миёна', 'Средний балл')}: ${st.avg == null ? '—' : '${st.avg}%'}',
                      style: sans(14.5, p.mut)),
                ]),
              );
            }),
          ),
        const SizedBox(height: 6),
        Text(
            named
                ? (app.online == false
                    ? context.tr('Офлайн. Ҷавобҳо пас аз пайвастшавӣ ба сервер мераванд.', 'Офлайн. Ответы отправятся после подключения.')
                    : context.tr('Пешрафт дар ҳисоби шумо нигоҳ дошта мешавад.', 'Прогресс сохраняется в вашем аккаунте.'))
                : context.tr('Ҳоло пешрафт танҳо дар ҳамин телефон аст.', 'Сейчас прогресс хранится только на этом телефоне.'),
            textAlign: TextAlign.center, style: sans(14, p.mut)),
        const ServerTile(),
        TextButton(onPressed: () => showLicensePage(context: context, applicationName: 'IlmuAmal.tj'), child: Text(context.tr('Иҷозатномаҳо', 'Лицензии'))),
      ]),
    );
  }
}

/// Харитаи фаъолият: ҳафтаҳо — сутунҳо, Душанбе дар боло.
class _Heat extends StatelessWidget {
  const _Heat();
  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, c) {
        final p = context.p, app = context.app, weeks = (c.maxWidth / 19).floor().clamp(8, 53);
        final now = DateTime.now();
        return Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
          for (var w = weeks - 1; w >= 0; w--)
            Column(children: [
              for (var d = 1; d <= 7; d++)
                () {
                  final day = DateTime(now.year, now.month, now.day - (now.weekday - d) - w * 7);
                  final future = day.isAfter(now);
                  final (n, _) = app.activity(day);
                  final lvl = n == 0 ? 0.0 : (n < 5 ? .3 : (n < 15 ? .5 : (n < 30 ? .75 : 1.0)));
                  return Tooltip(
                    message: '${day.day}.${day.month.toString().padLeft(2, '0')} — $n',
                    child: Container(
                        width: 15, height: 15, margin: const EdgeInsets.only(bottom: 4),
                        decoration: BoxDecoration(
                            color: future ? Colors.transparent : (n == 0 ? p.soft : p.acc.withValues(alpha: lvl)), borderRadius: BorderRadius.circular(4))),
                  );
                }(),
            ]),
        ]);
      });
}
