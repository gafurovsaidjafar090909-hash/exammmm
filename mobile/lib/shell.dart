import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'screens/ai.dart';
import 'screens/course.dart';
import 'screens/home.dart';
import 'screens/lab.dart';
import 'screens/olympiad.dart';
import 'screens/profile.dart';
import 'screens/rating.dart';
import 'state.dart';
import 'theme.dart';
import 'widgets.dart';

class Shell extends StatefulWidget {
  const Shell({super.key});
  static ShellState of(BuildContext c) => c.findAncestorStateOfType<ShellState>()!;
  @override
  State<Shell> createState() => ShellState();
}

class ShellState extends State<Shell> {
  int tab = 0;
  final _seen = {0}; // саҳифаҳо танҳо ҳангоми кушодан сохта мешаванд
  void go(int i) => setState(() {
        tab = i;
        _seen.add(i);
      });

  @override
  Widget build(BuildContext context) {
    const pages = [HomeScreen(), CourseScreen(), LabScreen(), OlympiadScreen(), RatingScreen()];
    return PopScope(
      canPop: tab == 0, // аз саҳифаи асосӣ — бозгашт ба сайт
      onPopInvokedWithResult: (did, _) {
        if (!did) go(0);
      },
      child: Scaffold(
        body: Paper(
          child: Stack(children: [
            IndexedStack(index: tab, sizing: StackFit.expand, children: [
              for (var i = 0; i < pages.length; i++)
                TickerMode(enabled: i == tab, child: _seen.contains(i) ? pages[i] : const SizedBox()),
            ]),
            const Align(alignment: Alignment.topCenter, child: _TopBar()),
            Align(
              alignment: Alignment.bottomCenter,
              child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.end, children: [
                // Дар лаборатория тугма лағжандаҳоро мепӯшонад
                if (tab != 2) const Padding(padding: EdgeInsets.only(right: 16, bottom: 12), child: _AiFab()),
                _BottomBar(tab: tab, onTap: go),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

BoxDecoration _bar(Pal p) => BoxDecoration(
    color: p.card, borderRadius: BorderRadius.circular(20), border: Border.all(color: p.line),
    boxShadow: [BoxShadow(color: p.shadow, blurRadius: 20, offset: const Offset(0, 6))]);

class _TopBar extends StatelessWidget {
  const _TopBar();
  @override
  Widget build(BuildContext context) {
    final p = context.p, app = context.app;
    Widget circle({required Widget child, required VoidCallback onTap, required String label, Color? color, Color? border}) =>
        Semantics(
          button: true, label: label, excludeSemantics: true,
          child: Material(
            color: color ?? p.card,
            shape: CircleBorder(side: BorderSide(color: border ?? p.line)),
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: () {
                HapticFeedback.selectionClick();
                onTap();
              },
              child: SizedBox(width: 44, height: 44, child: Center(child: child)),
            ),
          ),
        );
    Widget sub(String s, IconData icon, String label) {
      final on = app.subject == s;
      return Semantics(
        button: true, selected: on, label: label, excludeSemantics: true,
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: () {
            HapticFeedback.selectionClick();
            app.setSubject(s);
          },
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 180),
            width: 42, height: 42,
            decoration: BoxDecoration(shape: BoxShape.circle, color: on ? p.acc : Colors.transparent),
            child: Icon(icon, size: 22, color: on ? p.onAcc : p.mut),
          ),
        ),
      );
    }

    return SafeArea(
      bottom: false,
      child: Container(
        constraints: const BoxConstraints(maxWidth: 660),
        margin: const EdgeInsets.fromLTRB(10, 8, 10, 0),
        padding: const EdgeInsets.fromLTRB(12, 8, 8, 8),
        decoration: _bar(p),
        child: Row(children: [
          Image.asset('assets/img/logo.png', width: 38, height: 38, semanticLabel: 'IlmuAmal.tj'),
          const Spacer(),
          Container(
            padding: const EdgeInsets.all(1),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(99), border: Border.all(color: p.line)),
            child: Row(children: [
              sub('chem', Icons.science_outlined, context.tr('Химия', 'Химия')),
              sub('phys', Icons.bolt_rounded, context.tr('Физика', 'Физика')),
            ]),
          ),
          const SizedBox(width: 6),
          circle(
              label: context.tr('Забон: тоҷикӣ', 'Язык: русский'),
              onTap: () => app.setLang(app.lang == 'tj' ? 'ru' : 'tj'),
              child: Text(app.lang == 'tj' ? 'ТҶ' : 'РУ', style: sans(14, p.ink, w: 800))),
          const SizedBox(width: 6),
          circle(
              label: context.tr('Равшан / Торик', 'Светлая / Тёмная тема'),
              color: p.tints[1], border: p.tints[1],
              onTap: () => app.setDark(!context.isDark),
              child: Icon(context.isDark ? Icons.dark_mode_rounded : Icons.light_mode_rounded, size: 21, color: p.tintInks[1])),
          const SizedBox(width: 6),
          circle(
              label: context.tr('Профил', 'Профиль'),
              color: p.acc, border: p.tints[0],
              onTap: () => open(context, const ProfileScreen()),
              child: app.name.isEmpty
                  ? Icon(Icons.person_rounded, size: 22, color: p.onAcc)
                  : Text(app.name.characters.first.toUpperCase(), style: sans(18, p.onAcc, w: 800))),
        ]),
      ),
    );
  }
}

class _BottomBar extends StatelessWidget {
  const _BottomBar({required this.tab, required this.onTap});
  final int tab;
  final ValueChanged<int> onTap;
  @override
  Widget build(BuildContext context) {
    final p = context.p;
    final items = [
      (Icons.home_outlined, context.tr('Асосӣ', 'Главная')),
      (Icons.menu_book_outlined, context.tr('Курс', 'Курс')),
      (Icons.view_in_ar_outlined, context.tr('Лаб 3D', 'Лаб 3D')),
      (Icons.emoji_events_outlined, context.tr('Олимп', 'Олимп')),
      (Icons.bar_chart_rounded, context.tr('Рейтинг', 'Рейтинг')),
    ];
    return SafeArea(
      top: false,
      child: Center(
        heightFactor: 1,
        child: Container(
          constraints: const BoxConstraints(maxWidth: 660),
          margin: const EdgeInsets.fromLTRB(10, 0, 10, 8),
          padding: const EdgeInsets.all(6),
          decoration: _bar(p),
          child: Row(children: [
            for (final (i, (icon, label)) in items.indexed)
              Expanded(
                child: Semantics(
                  button: true, selected: i == tab,
                  child: GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    onTap: () {
                      HapticFeedback.selectionClick();
                      onTap(i);
                    },
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      decoration: BoxDecoration(
                          color: i == tab ? p.tints[0] : Colors.transparent, borderRadius: BorderRadius.circular(15)),
                      child: Column(mainAxisSize: MainAxisSize.min, children: [
                        Icon(icon, size: 24, color: i == tab ? p.acc : p.mut),
                        const SizedBox(height: 3),
                        Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: sans(12, i == tab ? p.acc : p.mut, w: 600, height: 1.2)),
                      ]),
                    ),
                  ),
                ),
              ),
          ]),
        ),
      ),
    );
  }
}

class _AiFab extends StatelessWidget {
  const _AiFab();
  @override
  Widget build(BuildContext context) => Semantics(
        button: true, label: context.tr('Муаллими AI', 'AI-учитель'), excludeSemantics: true,
        child: GestureDetector(
          onTap: () => open(context, const AiScreen()),
          child: Container(
            width: 56, height: 56, alignment: Alignment.center,
            decoration: const BoxDecoration(shape: BoxShape.circle, gradient: Pal.grad,
                boxShadow: [BoxShadow(color: Color(0x596D4AEE), blurRadius: 18, offset: Offset(0, 7))]),
            child: Text('AI', style: sans(18, Colors.white, w: 800)),
          ),
        ),
      );
}
