import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ilmuamal/main.dart';
import 'package:ilmuamal/screens/lab.dart';
import 'package:ilmuamal/screens/lecture.dart';
import 'package:ilmuamal/screens/quiz.dart';
import 'package:ilmuamal/state.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUp(() => SharedPreferences.setMockInitialValues({}));

  test('мундариҷа: 2 × 48 қисм, 967 савол, рамзи қисм мисли сайт', () async {
    final s = await AppState.load();
    for (final k in ['chem', 'phys']) {
      expect(s.subj(k).days.length, 48);
      expect(s.subj(k).questionCount, 967);
    }
    expect(s.subj('chem').code(s.subj('chem').days[6]), '1.7');
    expect(s.subj('phys').code(s.subj('phys').days[12]), '2.1');
    expect(s.reactions.length, 15);
  });

  test('ҳамаи саволҳо шакли дуруст доранд', () async {
    final s = await AppState.load();
    for (final k in ['chem', 'phys']) {
      for (final q in s.subj(k).days.expand((d) => d.questions)) {
        switch (q['kind']) {
          case 'single':
            expect((q['options_tj'] as List).length, 4);
            expect(q['correct'], inInclusiveRange(0, 3));
          case 'open':
            expect(checkOpen(q['correct'] as Json, ((q['correct'] as Json)['value'] as num).toDouble()), isTrue);
          case 'matching':
            expect((q['correct'] as List).length, ((q['options_tj'] as Json)['left'] as List).length);
          default:
            fail('навъи номаълум ${q['kind']}');
        }
      }
    }
  });

  test('тугмаҳои рақамӣ', () {
    String type(String keys) => keys.split('').fold('', typeKey);
    expect(type('0,05'), '0,05');
    expect(type(',5'), '0,5');
    expect(type('12±'), '-12');
    expect(type('±,5'), '-0,5');
    expect(type('1,2,3'), '1,23');
    expect(parseNum('-'), isNull);
    expect(parseNum('-0,5'), -0.5);
  });

  test('натиҷаи беҳтарин нигоҳ дошта мешавад ва пас аз бозкушоӣ мемонад', () async {
    var s = await AppState.load();
    s.saveTest('chem', 1, 15, 20);
    s.saveTest('chem', 1, 9, 20);
    s.markLecture('chem', 1);
    s.logAnswer('chem', 1, true);
    s = await AppState.load();
    expect(s.dayProgress(1, 'chem')['score'], 15);
    expect(s.lectureDone(1, 'chem'), isTrue);
    expect(s.streak, 1);
    expect(s.stats('phys').tests, 0);
  });

  for (final (w, h, scale) in [(360.0, 640.0, 1.3), (390.0, 844.0, 1.0), (820.0, 1180.0, 1.0)]) {
    testWidgets('ҳамаи саҳифаҳо бе overflow: $w×$h, ҳарф $scale', (t) async {
      t.view.physicalSize = Size(w, h);
      t.view.devicePixelRatio = 1;
      t.platformDispatcher.textScaleFactorTestValue = scale;
      addTearDown(t.view.reset);
      addTearDown(t.platformDispatcher.clearAllTestValues);
      final s = (await t.runAsync(AppState.load))!;
      for (final subject in ['chem', 'phys']) {
        for (final lang in ['tj', 'ru']) {
          s.setSubject(subject);
          s.setLang(lang);
          await t.pumpWidget(AppScope(key: UniqueKey(), state: s, child: const IlmuAmalApp()));
          for (final icon in [Icons.menu_book_outlined, Icons.view_in_ar_outlined, Icons.emoji_events_outlined, Icons.bar_chart_rounded, Icons.home_outlined]) {
            await t.tap(find.byIcon(icon).last);
            await t.pump(const Duration(milliseconds: 400));
            await t.drag(find.byType(ListView).hitTestable().first, const Offset(0, -3000));
            await t.pump(const Duration(milliseconds: 400));
            expect(t.takeException(), isNull);
          }
        }
      }
      await t.pumpWidget(const SizedBox());
    });
  }

  Future<AppState> boot(WidgetTester t, Widget Function(AppState) page) async {
    t.view.physicalSize = const Size(360, 1600);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final s = (await t.runAsync(AppState.load))!;
    await t.pumpWidget(AppScope(state: s, child: MaterialApp(home: page(s))));
    return s;
  }

  testWidgets('ҳар 15 таҷриба то охир мегузарад ва шарҳ нишон медиҳад', (t) async {
    final s = await boot(t, (_) => const SizedBox());
    for (final r in s.reactions) {
      await t.pumpWidget(AppScope(state: s, child: MaterialApp(home: ReactionScreen(r, key: UniqueKey()))));
      if (r['key'] != 'indicators') {
        expect(find.text(r['description_tj'] as String), findsNothing);
        await t.tap(find.text('Гузаронидани таҷриба'));
        for (var i = 0; i < 12; i++) {
          await t.pump(const Duration(milliseconds: 500));
        }
      }
      expect(find.text(r['description_tj'] as String), findsOneWidget);
      expect(t.takeException(), isNull);
    }
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('тест: се навъи савол → натиҷа сабт мешавад', (t) async {
    late List<Json> qs;
    int? saved;
    await boot(t, (s) {
      final all = s.subj('chem').days.expand((d) => d.questions);
      qs = [for (final k in ['single', 'open', 'matching']) all.firstWhere((q) => q['kind'] == k && (k != 'open' || (q['correct'] as Json)['value'] == 9))];
      return QuizScreen(title: 'T', subject: 'chem', questions: qs, onDone: (v) => saved = v);
    });
    Future<void> tap(Finder f) async {
      await t.tap(f);
      await t.pump(const Duration(milliseconds: 600));
    }

    await tap(find.text((qs[0]['options_tj'] as List)[qs[0]['correct'] as int] as String));
    expect(find.text('Дуруст!'), findsOneWidget);
    await tap(find.text('Навбатӣ'));
    await tap(find.text('9').last);
    await tap(find.text('Санҷидан'));
    expect(find.text('Дуруст!'), findsOneWidget);
    await tap(find.text('Навбатӣ'));
    final o = qs[2]['options_tj'] as Json, c = (qs[2]['correct'] as List).cast<int>();
    // ду ҷуфти аввалро қасдан иваз мекунем — ҷавоб нодуруст
    final wrong = [c[1], c[0], c[2], c[3]];
    for (var l = 0; l < 4; l++) {
      await tap(find.text((o['left'] as List)[l] as String));
      await tap(find.text((o['right'] as List)[wrong[l]] as String));
    }
    await tap(find.text('Санҷидан'));
    expect(find.text('Нодуруст'), findsOneWidget);
    expect(saved, 2);
    await tap(find.text('Натиҷа'));
    expect(find.text('2 / 3'), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  testWidgets('олимпиада: вақт тамом шавад — натиҷа мебарояд', (t) async {
    await boot(t, (s) => QuizScreen(title: 'T', subject: 'chem', questions: s.subj().days.first.questions, limit: Duration.zero));
    await t.pump(const Duration(seconds: 1));
    expect(find.text('0 / 20'), findsOneWidget);
  });

  testWidgets('лексия то слайди охир — «хонда шуд»', (t) async {
    final s = await boot(t, (s) => LectureScreen(day: s.subj('chem').days.first, subject: 'chem', onTest: (_) {}));
    final n = s.subj('chem').days.first.slides.length;
    for (var i = 1; i < n; i++) {
      expect(s.lectureDone(1, 'chem'), isFalse);
      await t.tap(find.text('Навбатӣ'));
      for (var k = 0; k < 6; k++) {
        await t.pump(const Duration(milliseconds: 100));
      }
    }
    expect(s.lectureDone(1, 'chem'), isTrue);
    expect(t.takeException(), isNull);
    await t.pumpWidget(const SizedBox());
  });
}
