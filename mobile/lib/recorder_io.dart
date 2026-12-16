import 'dart:io';
import 'dart:typed_data';

/// Сабти овоз пас аз хондан дар телефон намемонад.
Future<Uint8List> readAndDelete(String path) async {
  final f = File(path), b = await f.readAsBytes();
  await f.delete();
  return b;
}
