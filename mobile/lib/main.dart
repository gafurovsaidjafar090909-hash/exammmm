import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'site.dart';

/// Суроғаи сайт ҳангоми сохтан: --dart-define=API_URL=https://…
const siteUrl = String.fromEnvironment('API_URL', defaultValue: 'https://ilmuamal.unity.tj');

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(statusBarColor: Colors.transparent));
  runApp(const IlmuAmalApp());
}

class IlmuAmalApp extends StatelessWidget {
  const IlmuAmalApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'IlmuAmal',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(colorSchemeSeed: const Color(0xFF4338CA), scaffoldBackgroundColor: const Color(0xFFF3EEE3)),
        home: const SiteScreen(url: siteUrl),
      );
}
