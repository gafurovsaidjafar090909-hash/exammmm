import 'package:flutter/material.dart';

import 'state.dart';

/// Рангҳои сайт (app/static/css/paper.css ва lesson.css).
class Pal {
  const Pal({
    required this.bg, required this.card, required this.line, required this.ink, required this.mut,
    required this.soft, required this.acc, required this.onAcc, required this.script, required this.mark,
    required this.dot, required this.tints, required this.tintInks, required this.ok, required this.okBg,
    required this.bad, required this.badBg, required this.lBg, required this.lCard, required this.lInk, required this.lSoft,
    required this.shadow,
  });
  final Color bg, card, line, ink, mut, soft, acc, onAcc, script, mark, dot, ok, okBg, bad, badBg;
  final Color lBg, lCard, lInk, lSoft, shadow;
  final List<Color> tints, tintInks;

  static const light = Pal(
    bg: Color(0xFFF0EADD), card: Color(0xFFFFFDF9), line: Color(0xFFE6DFCF), ink: Color(0xFF211F1B),
    mut: Color(0xFF6F6A5F), soft: Color(0xFFEAE3D3), acc: Color(0xFF4338CA), onAcc: Colors.white,
    script: Color(0xFFC2255C), mark: Color(0x8CFACC15), dot: Color(0x334338CA),
    tints: [Color(0xFFE4E6FB), Color(0xFFF3D99A), Color(0xFFDFE6F2), Color(0xFFCFDBF2), Color(0xFFE9E2D2)],
    tintInks: [Color(0xFF3730A3), Color(0xFF8A6400), Color(0xFF1F4F8F), Color(0xFF3A4FA3), Color(0xFF6D5A35)],
    ok: Color(0xFF15803D), okBg: Color(0xFFE3F6E9), bad: Color(0xFFB42318), badBg: Color(0xFFFCE8E4),
    lBg: Color(0xFFF4F5FB), lCard: Colors.white, lInk: Color(0xFF14162B), lSoft: Color(0xFFEEF0FF),
    shadow: Color(0x1A3C2D14),
  );
  static const darkPal = Pal(
    bg: Color(0xFF15140F), card: Color(0xFF1D1B16), line: Color(0xFF302B22), ink: Color(0xFFEFE9DC),
    mut: Color(0xFFA49E90), soft: Color(0xFF262219), acc: Color(0xFFA5B4FC), onAcc: Color(0xFF12132B),
    script: Color(0xFFF06595), mark: Color(0x4DFACC15), dot: Color(0x1FA5B4FC),
    tints: [Color(0xFF22254A), Color(0xFF3D3418), Color(0xFF222D38), Color(0xFF26304A), Color(0xFF2C281F)],
    tintInks: [Color(0xFFC7CDFB), Color(0xFFF0CD6E), Color(0xFF9FC0F0), Color(0xFFB3C2F5), Color(0xFFD9C79F)],
    ok: Color(0xFF4ADE80), okBg: Color(0xFF12291B), bad: Color(0xFFFF8A7A), badBg: Color(0xFF331714),
    lBg: Color(0xFF0C0E1A), lCard: Color(0xFF151829), lInk: Color(0xFFECEEFE), lSoft: Color(0xFF1D2140),
    shadow: Color(0x59000000),
  );

  static const grad = LinearGradient(
      begin: Alignment.topLeft, end: Alignment.bottomRight,
      colors: [Color(0xFF6366F1), Color(0xFF7C3AED), Color(0xFFA855F7)], stops: [0, .6, 1]);
}

extension PalContext on BuildContext {
  Pal get p => isDark ? Pal.darkPal : Pal.light;
}

TextStyle serif(double size, Color c, {double height = 1.15}) =>
    TextStyle(fontFamily: 'Serif', fontWeight: FontWeight.w600, fontSize: size, color: c, height: height, letterSpacing: -.3);
TextStyle script(double size, Color c) =>
    TextStyle(fontFamily: 'Caveat', fontWeight: FontWeight.w700, fontSize: size, color: c, height: 1.1);
TextStyle sans(double size, Color c, {int w = 400, double height = 1.45}) =>
    TextStyle(fontFamily: 'Inter', fontWeight: FontWeight.values[w ~/ 100 - 1], fontSize: size, color: c, height: height);

ThemeData themeOf(bool dark) {
  final p = dark ? Pal.darkPal : Pal.light;
  return ThemeData(
    brightness: dark ? Brightness.dark : Brightness.light,
    fontFamily: 'Inter',
    scaffoldBackgroundColor: p.bg,
    colorScheme: ColorScheme.fromSeed(
        seedColor: const Color(0xFF4338CA), brightness: dark ? Brightness.dark : Brightness.light,
        primary: p.acc, onPrimary: p.onAcc, surface: p.card, onSurface: p.ink),
    sliderTheme: SliderThemeData(activeTrackColor: p.acc, thumbColor: p.acc, inactiveTrackColor: p.soft, trackHeight: 6),
    snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating, backgroundColor: p.ink, contentTextStyle: sans(14, p.bg, w: 600)),
  );
}
