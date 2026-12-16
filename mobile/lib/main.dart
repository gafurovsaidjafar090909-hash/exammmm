import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'shell.dart';
import 'site.dart';
import 'state.dart';
import 'theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  LicenseRegistry.addLicense(() async* {
    for (final f in const ['Inter', 'SourceSerif4', 'Caveat']) {
      yield LicenseEntryWithLineBreaks([f], await rootBundle.loadString('assets/fonts/OFL-$f.txt'));
    }
  });
  final state = await AppState.load();
  unawaited(state.sync());
  // Аз пасзамина баргашт — ҷавобҳои офлайнро мефиристем
  AppLifecycleListener(onResume: state.sync);
  runApp(AppScope(state: state, child: const IlmuAmalApp(home: SiteScreen())));
}

class IlmuAmalApp extends StatelessWidget {
  const IlmuAmalApp({super.key, this.home = const Shell()});
  final Widget home;
  @override
  Widget build(BuildContext context) {
    final d = context.app.dark;
    return MaterialApp(
      title: 'IlmuAmal.tj',
      debugShowCheckedModeBanner: false,
      theme: themeOf(false),
      darkTheme: themeOf(true),
      themeMode: d == null ? ThemeMode.system : (d ? ThemeMode.dark : ThemeMode.light),
      builder: (context, child) => AnnotatedRegion<SystemUiOverlayStyle>(
        value: (context.isDark ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark)
            .copyWith(statusBarColor: Colors.transparent, systemNavigationBarColor: context.p.bg, systemNavigationBarIconBrightness: context.isDark ? Brightness.light : Brightness.dark),
        child: child!,
      ),
      home: home,
    );
  }
}
