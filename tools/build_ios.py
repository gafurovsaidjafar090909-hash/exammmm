"""Барои iPhone/iPad: профиле, ки нишонаи сайтро ба экрани асосӣ мегузорад (Web Clip).
  python3 tools/build_ios.py https://ilmuamal.unity.tj   → app/static/download/IlmuAmal.mobileconfig
Профил танҳо нишона илова мекунад ва корбар онро ҳар вақт нест карда метавонад. Имзо надорад — iOS «Не проверен» менависад.
"""
import plistlib
import sys
import uuid
from pathlib import Path

STATIC = Path(__file__).resolve().parent.parent / "app" / "static"
if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
    sys.exit("Истифода: python3 tools/build_ios.py https://суроғаи-сайт")
url = sys.argv[1].rstrip("/")


def uid(name: str) -> str:  # доимӣ: насби дубора профили пешинаро нав мекунад, на дуюмро месозад
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"{name}.ilmuamal.tj")).upper()


profile = {
    "PayloadType": "Configuration", "PayloadVersion": 1, "PayloadIdentifier": "tj.ilmuamal.webclip", "PayloadUUID": uid("profile"),
    "PayloadDisplayName": "IlmuAmal", "PayloadOrganization": "IlmuAmal.tj", "PayloadRemovalDisallowed": False,
    "PayloadDescription": "Нишонаи IlmuAmal-ро ба экрани асосӣ илова мекунад. / Добавляет значок IlmuAmal на экран «Домой».",
    "PayloadContent": [{
        "PayloadType": "com.apple.webClip.managed", "PayloadVersion": 1, "PayloadIdentifier": "tj.ilmuamal.webclip.icon", "PayloadUUID": uid("icon"),
        "PayloadDisplayName": "IlmuAmal", "Label": "IlmuAmal", "URL": url + "/", "Icon": (STATIC / "img" / "app-192.png").read_bytes(),
        "FullScreen": True, "IgnoreManifestScope": True, "IsRemovable": True, "Precomposed": True,
    }],
}
out = STATIC / "download" / "IlmuAmal.mobileconfig"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_bytes(plistlib.dumps(profile))
print("✔", out, out.stat().st_size, "байт")
