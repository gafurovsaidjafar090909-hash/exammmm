import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../shell.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'ai.dart';
import 'day.dart';
import 'molecule.dart';

const _big = {
  'phys': ['F = ma', 'pV = νRT', 'I = U/R', 'λ = v/ν', 'E = mc²'],
  'chem': ['n = m/M', '1s²2s²2p⁶', 'pH = −lg[H⁺]', 'Fe + Cu²⁺', 'C₆H₆'],
};
const _desc = {
  'chem': [
    ('Мол, массаи молярӣ, қонунҳои газҳо ва ҳисобҳо', 'Моль, молярная масса, газовые законы и расчёты'),
    ('Қабатҳои электронӣ, ҷадвали даврӣ, пайвасти кимиёвӣ', 'Электронные оболочки, периодическая система, химическая связь'),
    ('Ғилзат, электролитҳо, pH ва гидролиз', 'Концентрация, электролиты, pH и гидролиз'),
    ('Металлҳо ва ғайриметаллҳо, пайвастагиҳои онҳо', 'Металлы и неметаллы, их соединения'),
    ('Карбогидрогенҳо, спиртҳо, кислотаҳо, сафедаҳо', 'Углеводороды, спирты, кислоты, белки'),
  ],
  'phys': [
    ('Кинематика, динамика, қонунҳои бақо', 'Кинематика, динамика, законы сохранения'),
    ('Газҳо, ҳарорат, қонунҳои термодинамика', 'Газы, температура, законы термодинамики'),
    ('Майдони электрӣ, ҷараён, магнетизм', 'Электрическое поле, ток, магнетизм'),
    ('Ларзишҳо, мавҷҳо, нур', 'Колебания, волны, свет'),
    ('Квантҳо, атом, реаксияҳои ядроӣ', 'Кванты, атом, ядерные реакции'),
  ],
};

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app, phys = app.isPhys;
    final sub = app.subj(), st = app.stats();
    final start = st.next ?? sub.days.first;
    final fresh = st.tests == 0 && st.lectures == 0;
    return PageList(children: [
      InkWell(
        onTap: () => open(context, const AiScreen()),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: p.soft, borderRadius: BorderRadius.circular(16)),
          child: Row(children: [
            Icon(Icons.auto_awesome, size: 20, color: p.tintInks[1]),
            const SizedBox(width: 12),
            Expanded(child: Text(context.tr('Муаллими AI: саволро гӯед ва ҷавобро шунавед', 'AI-учитель: спросите голосом или текстом'), style: sans(15, p.ink, w: 600))),
            Icon(Icons.chevron_right_rounded, color: p.mut),
          ]),
        ),
      ),
      const SizedBox(height: 26),
      Text(
          phys
              ? context.tr('Қонунро бин. Масъаларо ҳал кун. Ба ММТ тайёр шав.', 'Увидь закон. Реши задачу. Подготовься к НЦТ.')
              : context.tr('Реаксияро бин. Масъаларо ҳал кун. Ба ММТ тайёр шав.', 'Увидь реакцию. Реши задачу. Подготовься к НЦТ.'),
          style: serif(38, p.ink, height: 1.1)),
      const SizedBox(height: 14),
      Text(
          phys
              ? context.tr('Механика, электродинамика, оптика ва физикаи атом: лексия, масъалаҳо ва тест бо шарҳ барои ҳар қисм.',
                  'Механика, электродинамика, оптика и атомная физика: лекция, задачи и тест с разбором по каждой части.')
              : context.tr('Лексияҳо бо слайдҳо, реаксияҳо дар лаборатория ва санҷиши дониш — бе интернет, дар телефони шумо.',
                  'Лекции со слайдами, реакции в лаборатории и проверка знаний — без интернета, в вашем телефоне.'),
          style: sans(16.5, p.mut, height: 1.6)),
      const SizedBox(height: 22),
      Btn(
          fresh
              ? context.tr('Оғози дарс: Модули 1', 'Начать урок: Модуль 1')
              : context.tr('Идома: қисми ${sub.code(start)}', 'Продолжить: часть ${sub.code(start)}'),
          onTap: () => open(context, DayScreen(day: start, subject: app.subject))),
      const SizedBox(height: 6),
      Marked(phys ? context.tr('Курси физикаро дидан', 'Смотреть курс физики') : context.tr('Курси химияро дидан', 'Смотреть курс химии'),
          style: sans(15.5, p.ink, w: 600), onTap: () => Shell.of(context).go(1)),
      const SizedBox(height: 26),
      _Sample(key: ValueKey(app.subject)),
      const SizedBox(height: 20),
      Pair(
        Tile(tint: 0, label: context.tr('Қисмҳо', 'Части'), value: '${sub.days.length}', sub: context.tr('бо лексия ва тест', 'с лекцией и тестом')),
        Tile(tint: 1, label: context.tr('Саволҳо', 'Вопросы'), value: '${sub.questionCount}', sub: context.tr('бо шарҳи ҳар ҷавоб', 'с разбором ответа')),
      ),
      const SizedBox(height: 40),
      Head(context.tr('Фанҳо', 'Предметы'), context.tr('Сатҳи тайёрии шумо', 'Ваш уровень подготовки'), size: 29),
      const SizedBox(height: 16),
      for (final s in const ['chem', 'phys']) ...[_SubjectCard(s), const SizedBox(height: 12)],
      const SizedBox(height: 28),
      Head(context.tr('Модулҳо', 'Модули'),
          context.tr('Идомаи дарс аз ҷойе, ки қатъ шуда буд', 'Продолжайте с того места, где остановились'), size: 29),
      const SizedBox(height: 16),
      for (final m in sub.modules) ...[_ModuleCard(m['order'] as int), const SizedBox(height: 14)],
      const SizedBox(height: 26),
      Head(context.tr('Лаборатория', 'Лаборатория'), context.tr('Ламс кунед ва чарх занед', 'Касайтесь и вращайте'), size: 29),
      const SizedBox(height: 16),
      PaperCard(
        child: Column(children: [
          SizedBox(height: 240, child: MoleculeView(molecules.first)),
          const SizedBox(height: 12),
          Btn(context.tr('Кушодани лаборатория', 'Открыть лабораторию'), outline: true, small: true, onTap: () => Shell.of(context).go(2)),
        ]),
      ),
      const SizedBox(height: 44),
      Text(phys ? context.tr('Физикаро фаҳмед, на ёд кунед.', 'Понимайте физику, а не зубрите.') : context.tr('Химияро фаҳмед, на ёд кунед.', 'Понимайте химию, а не зубрите.'),
          textAlign: TextAlign.center, style: serif(29, p.ink)),
      const SizedBox(height: 6),
      Text(context.tr('Баъд ММТ осон мешавад.', 'Тогда НЦТ будет проще.'), textAlign: TextAlign.center, style: script(29, p.script)),
    ]);
  }
}

/// Масъалаи намунавӣ: ҷавобро интихоб кунед → шарҳ.
class _Sample extends StatefulWidget {
  const _Sample({super.key});
  @override
  State<_Sample> createState() => _SampleState();
}

class _SampleState extends State<_Sample> {
  int? pick;
  @override
  Widget build(BuildContext context) {
    final p = context.p, phys = context.app.isPhys;
    final opts = phys
        ? [context.tr('1,7 м', '1,7 м'), context.tr('600 нм', '600 нм'), context.tr('60 нм', '60 нм')]
        : [context.tr('49 г/мол', '49 г/моль'), context.tr('98 г/мол', '98 г/моль'), context.tr('96 г/мол', '96 г/моль')];
    final ok = pick == 1;
    return PaperCard(
      pad: 0,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(18, 14, 18, 12),
          child: Row(children: [
            Expanded(child: Text(context.tr('Масъалаи намунавӣ', 'Пример задачи'), style: script(24, p.acc))),
            Tag(phys ? context.tr('Оптика', 'Оптика') : context.tr('Мафҳумҳо', 'Понятия'), bg: p.tints[2], fg: p.tintInks[2]),
          ]),
        ),
        Divider(height: 1, color: p.line),
        Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text(
                phys
                    ? context.tr('Басомади мавҷ 5·10¹⁴ Гс аст. Дарозии мавҷи он дар вакуум чанд аст?', 'Частота волны 5·10¹⁴ Гц. Какова длина этой волны в вакууме?')
                    : context.tr('Массаи молярии кислотаи сулфат H₂SO₄ чанд аст?', 'Какова молярная масса серной кислоты H₂SO₄?'),
                style: serif(21, p.ink, height: 1.35)),
            const SizedBox(height: 8),
            Text(phys ? 'λ = c / ν,  c = 3·10⁸ м/с' : 'M = 2·Ar(H) + Ar(S) + 4·Ar(O)', style: sans(14.5, p.mut)),
            const SizedBox(height: 16),
            for (final (i, o) in opts.indexed)
              Padding(
                padding: const EdgeInsets.only(bottom: 9),
                child: Material(
                  color: pick != i ? p.card : (ok ? p.okBg : p.badBg),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(13), side: BorderSide(color: pick != i ? p.line : (ok ? p.ok : p.bad), width: 1.5)),
                  clipBehavior: Clip.antiAlias,
                  child: InkWell(
                    onTap: () {
                      HapticFeedback.lightImpact();
                      setState(() => pick = i);
                    },
                    child: Padding(padding: const EdgeInsets.all(14), child: Text(o, textAlign: TextAlign.center, style: sans(16, p.ink, w: 600))),
                  ),
                ),
              ),
            const SizedBox(height: 4),
            if (pick == null)
              Text(context.tr('Ҷавобро интихоб кунед', 'Выберите ответ'), style: script(22, p.script))
            else
              Text(
                  ok
                      ? '${context.tr('Дуруст!', 'Верно!')} ${phys ? 'λ = 3·10⁸ / 5·10¹⁴ = 6·10⁻⁷ м = 600 нм' : 'M = 2·1 + 32 + 4·16 = 98'}'
                      : context.tr('Не, дубора кӯшиш кунед', 'Нет, попробуйте ещё'),
                  style: sans(15, ok ? p.ok : p.bad, w: 600)),
          ]),
        ),
      ]),
    );
  }
}

class _SubjectCard extends StatelessWidget {
  const _SubjectCard(this.s);
  final String s;
  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app, st = app.stats(s), cur = app.subject == s;
    return PaperCard(
      border: cur ? p.acc : null,
      onTap: cur ? null : () => app.setSubject(s),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: Text(s == 'phys' ? context.tr('Физикаи ММТ', 'Физика НЦТ') : context.tr('Химияи ММТ', 'Химия НЦТ'), style: serif(22, p.ink))),
          Tag(cur ? context.tr('Фанни ҷорӣ', 'Текущий') : context.tr('Интихоб кунед', 'Выбрать'),
              bg: cur ? p.tints[0] : null, fg: cur ? p.tintInks[0] : null),
        ]),
        const SizedBox(height: 14),
        Row(children: [Expanded(child: Bar(st.ready / 100)), const SizedBox(width: 12), Text('${st.ready}%', style: sans(15, p.ink, w: 800))]),
        const SizedBox(height: 10),
        Text('${context.tr('Тестҳо', 'Тесты')}: ${st.tests} / ${st.total}  ·  ${context.tr('Лексияҳо', 'Лекции')}: ${st.lectures} / ${st.total}',
            style: sans(14, p.mut)),
      ]),
    );
  }
}

class _ModuleCard extends StatelessWidget {
  const _ModuleCard(this.m);
  final int m;
  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app, days = app.subj().ofModule(m);
    final done = days.where((d) => app.testDone(d.number)).length;
    final next = days.where((d) => !app.testDone(d.number)).firstOrNull ?? days.first;
    final mod = app.subj().modules[m - 1], dsc = _desc[app.subject]![m - 1];
    return PaperCard(
      pad: 0,
      onTap: () => open(context, DayScreen(day: next, subject: app.subject)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Container(
          color: p.tints[m - 1],
          padding: const EdgeInsets.fromLTRB(18, 14, 18, 18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(context.tr('Модули $m · ${days.length} қисм', 'Модуль $m · ${days.length} ч.'), style: sans(13, p.tintInks[m - 1], w: 600)),
            const SizedBox(height: 8),
            Text(_big[app.subject]![m - 1], style: sans(27, p.tintInks[m - 1], w: 800, height: 1.2)),
          ]),
        ),
        Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(context.pick(mod, 'title'), style: serif(22, p.ink)),
            const SizedBox(height: 6),
            Text(context.tr(dsc.$1, dsc.$2), style: sans(15, p.mut)),
            const SizedBox(height: 14),
            Row(children: [Expanded(child: Bar(done / days.length)), const SizedBox(width: 12), Text('$done / ${days.length}', style: sans(14, p.ink, w: 800))]),
          ]),
        ),
      ]),
    );
  }
}
